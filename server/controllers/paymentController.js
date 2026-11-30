const mongoose = require('mongoose');
const crypto = require('crypto');
const razorpayService = require('../services/razorpayService');
const Order = require('../models/Order');
const Product = require('../models/Product');
const Cart = require('../models/Cart');
const ReturnRequest = require('../models/ReturnRequest');
const PaymentTransaction = require('../models/PaymentTransaction');
const {
  evaluateCouponDiscount,
  reserveCouponUsage,
  releaseCouponUsage
} = require('./couponController');
const notificationService = require('../services/notificationService');
const shippingService = require('../services/shippingService');
const emailService = require('../services/emailService');
const { parseOrderQuantity, reserveOrderStock, restoreOrderStock } = require('../services/orderInventory');

// @desc    Create Razorpay Order (Backend calculates exact amount)
// @route   POST /api/payment/create-order
// @access  Private
const createPaymentOrder = async (req, res, next) => {
  try {
    const { items, promoCode, shippingAddress = {}, shippingMethod = 'standard', notes } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Order must contain at least one item'
      });
    }

    // 1. Fetch real Product prices from MongoDB and validate stock
    let subtotal = 0;
    const validatedItems = [];

    for (const item of items) {
      if (!item || typeof item !== 'object') {
        return res.status(400).json({
          success: false,
          message: 'Each order item must be an object'
        });
      }

      const productId = item.product || item._id || item.id;
      if (!productId || !mongoose.Types.ObjectId.isValid(productId)) {
        return res.status(400).json({
          success: false,
          message: `Invalid product ID: ${productId}`
        });
      }

      const product = await Product.findById(productId);
      if (!product) {
        return res.status(400).json({
          success: false,
          message: `Product not found: ${productId}`
        });
      }

      if (product.status !== 'active') {
        return res.status(400).json({
          success: false,
          message: `${product.name} is not available for purchase`
        });
      }

      const quantity = parseOrderQuantity(item.quantity);
      if (!quantity) {
        return res.status(400).json({
          success: false,
          message: 'Each order item must have a positive integer quantity'
        });
      }

      if (product.stock < quantity) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for ${product.name}. Available: ${product.stock}, Requested: ${quantity}`
        });
      }

      const itemTotal = product.price * quantity;
      subtotal += itemTotal;

      validatedItems.push({
        product: product._id,
        name: product.name,
        image: product.image,
        price: product.price,
        quantity,
        size: item.size
      });
    }

    // 2. Evaluate Coupon if provided
    let discountAmount = 0;
    let validCouponCode = undefined;
    let couponSnapshot = undefined;
    let couponMaxDiscount;

    if (promoCode && typeof promoCode === 'string' && promoCode.trim().length > 0) {
      const couponResult = await evaluateCouponDiscount({
        code: promoCode,
        cartItems: items,
        userId: req.user._id
      });

      if (!couponResult.valid) {
        return res.status(400).json({
          success: false,
          message: couponResult.message || 'Invalid or inapplicable coupon code'
        });
      }

      discountAmount = couponResult.discountAmount;
      validCouponCode = couponResult.code;
      couponMaxDiscount = couponResult.maxDiscount;
      couponSnapshot = {
        code: couponResult.code,
        discountType: couponResult.discountType,
        discountValue: couponResult.discountValue,
        discountAmount: couponResult.discountAmount
      };
    }

    // 3. Shipping calculation via central shipping service
    const shippingCalc = shippingService.calculateShipping({
      subtotal,
      method: shippingMethod,
      address: shippingAddress
    });

    if (!shippingCalc.valid) {
      return res.status(400).json({
        success: false,
        message: shippingCalc.message || 'Invalid delivery address or pincode restricted'
      });
    }

    const shipping = shippingCalc.charge;

    // 4. Calculate final payable amount in INR
    const finalTotal = Math.max(0, subtotal - discountAmount) + shipping;
    const totalInPaise = Math.round(finalTotal * 100);

    // 5. Create Razorpay order via Razorpay SDK
    let rzpOrder;
    const isProduction = process.env.NODE_ENV === 'production';
    const isPlaceholderKey = !process.env.RAZORPAY_KEY_ID || 
                             process.env.RAZORPAY_KEY_ID === 'rzp_test_placeholder_key_id' || 
                             process.env.RAZORPAY_KEY_ID.includes('placeholder');

    // Production security guard: fail closed if live credentials are not provisioned
    if (isProduction && isPlaceholderKey) {
      return res.status(500).json({
        success: false,
        message: 'Payment gateway configuration error. Production transactions require valid credentials.'
      });
    }

    if (isPlaceholderKey) {
      const mockRzpId = `mock_order_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      rzpOrder = {
        id: mockRzpId,
        amount: totalInPaise,
        currency: 'INR'
      };
    } else {
      try {
        rzpOrder = await razorpayService.createRazorpayOrder({
          amount: totalInPaise,
          currency: 'INR',
          receipt: `rcpt_${Date.now()}_${req.user._id.toString().slice(-4)}`
        });
      } catch (rzpErr) {
        console.warn('Razorpay API SDK notice:', rzpErr.message);
        if (isProduction) {
          return res.status(502).json({
            success: false,
            message: 'Payment service temporarily unavailable. Please try again later.'
          });
        }
        const mockRzpId = `mock_order_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
        rzpOrder = {
          id: mockRzpId,
          amount: totalInPaise,
          currency: 'INR'
        };
      }
    }

    // Keep the server-calculated checkout snapshot bound to the gateway order.
    await PaymentTransaction.create({
      user: req.user._id,
      razorpayOrderId: rzpOrder.id,
      amount: finalTotal,
      currency: 'INR',
      status: 'INITIATED',
      metadata: {
        items: validatedItems.map((item) => ({
          product: item.product.toString(),
          name: item.name,
          image: item.image,
          price: item.price,
          quantity: item.quantity,
          size: item.size
        })),
        subtotal,
        discount: discountAmount,
        shipping,
        totalInPaise,
        promoCode: validCouponCode,
        coupon: couponSnapshot,
        couponMaxDiscount,
        shippingAddress,
        shippingMethod: shippingCalc.method,
        shippingMethodName: shippingCalc.methodName,
        shippingZone: shippingCalc.zone,
        estimatedDeliveryRange: shippingCalc.deliveryRange,
        estimatedDeliveryDate: shippingCalc.estimatedDeliveryDate,
        notes
      }
    });

    res.json({
      success: true,
      razorpayOrderId: rzpOrder.id,
      amount: totalInPaise,
      currency: 'INR',
      keyId: process.env.RAZORPAY_KEY_ID || 'rzp_test_placeholder_key_id',
      summary: {
        subtotal,
        discount: discountAmount,
        shipping,
        total: finalTotal,
        promoCode: validCouponCode
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Verify Razorpay Payment Signature, atomic stock decrement, coupon increment & create paid order
// @route   POST /api/payment/verify
// @access  Private
const verifyPayment = async (req, res, next) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature
    } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({
        success: false,
        message: 'Payment verification parameters missing (razorpay_order_id, razorpay_payment_id, razorpay_signature required)'
      });
    }

    // Mandatory Check 1: Signature Verification
    const isSignatureValid = razorpayService.verifySignature({
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature
    });

    if (!isSignatureValid) {
      return res.status(400).json({
        success: false,
        message: 'Invalid payment signature. Verification failed.'
      });
    }

    // Mandatory Check 2: Idempotency Check
    const existingOrder = await Order.findOne({
      $or: [
        { 'payment.razorpayPaymentId': razorpay_payment_id },
        { 'payment.razorpayOrderId': razorpay_order_id }
      ]
    })
      .populate('user', 'name email')
      .populate('items.product', 'name category');

    if (existingOrder) {
      const orderUserId = existingOrder.user?._id || existingOrder.user;
      if (String(orderUserId) !== String(req.user._id || req.user.id)) {
        return res.status(403).json({
          success: false,
          message: 'This payment is already associated with another customer'
        });
      }
      return res.json({
        success: true,
        message: 'Payment verified (already processed)',
        data: existingOrder
      });
    }

    const userId = req.user._id || req.user.id;
    const paymentIntent = await PaymentTransaction.findOne({
      razorpayOrderId: razorpay_order_id,
      user: userId
    });

    if (!paymentIntent || !['INITIATED', 'CAPTURED'].includes(paymentIntent.status)) {
      return res.status(400).json({
        success: false,
        message: 'Payment intent was not found or is no longer valid'
      });
    }

    const paymentDetails = await razorpayService.fetchPayment(razorpay_payment_id);
    if (!paymentDetails) {
      return res.status(502).json({
        success: false,
        message: 'Could not verify the payment with the payment provider'
      });
    }

    if (paymentDetails.order_id !== razorpay_order_id) {
      return res.status(400).json({
        success: false,
        message: 'Payment order ID mismatch'
      });
    }
    if (paymentDetails.currency !== 'INR') {
      return res.status(400).json({
        success: false,
        message: 'Payment currency mismatch'
      });
    }
    if (paymentDetails.status !== 'captured') {
      return res.status(400).json({
        success: false,
        message: 'Payment has not been captured'
      });
    }

    const metadata = paymentIntent.metadata || {};
    const validatedItems = Array.isArray(metadata.items) ? metadata.items : [];
    if (validatedItems.length === 0 || !Number.isSafeInteger(metadata.totalInPaise)) {
      return res.status(400).json({
        success: false,
        message: 'The saved checkout details are incomplete'
      });
    }

    const expectedTotal = Number(metadata.subtotal) - Number(metadata.discount) + Number(metadata.shipping);
    if (!Number.isFinite(expectedTotal) ||
      Math.round(expectedTotal * 100) !== metadata.totalInPaise ||
      Math.round(Number(paymentIntent.amount) * 100) !== metadata.totalInPaise ||
      Number(paymentDetails.amount) !== metadata.totalInPaise) {
      return res.status(400).json({
        success: false,
        message: 'The payment amount does not match the saved checkout total'
      });
    }

    const itemsAreValid = validatedItems.every((item) =>
      mongoose.Types.ObjectId.isValid(item.product) &&
      parseOrderQuantity(item.quantity) !== null &&
      Number.isFinite(Number(item.price)) &&
      Number(item.price) >= 0
    );
    if (!itemsAreValid) {
      return res.status(400).json({
        success: false,
        message: 'The saved checkout items are invalid'
      });
    }

    const subtotal = Number(metadata.subtotal);
    const discountAmount = Number(metadata.discount);
    const shipping = Number(metadata.shipping);
    const finalTotal = expectedTotal;
    const validCouponCode = metadata.promoCode;
    const couponSnapshot = metadata.coupon;

    let couponReserved = false;
    if (validCouponCode) {
      const couponReservation = await reserveCouponUsage({
        code: validCouponCode,
        discountType: couponSnapshot?.discountType,
        discountValue: couponSnapshot?.discountValue,
        maxDiscount: metadata.couponMaxDiscount
      });

      if (!couponReservation) {
        return res.status(409).json({
          success: false,
          message: 'Payment was captured, but the coupon is no longer available. Contact support for a refund.'
        });
      }
      couponReserved = true;
    }

    let reservations;
    try {
      reservations = await reserveOrderStock({
        items: validatedItems,
        changedBy: userId,
        reason: 'Customer Order (Razorpay Verified)',
        referenceId: razorpay_order_id
      });
    } catch (stockError) {
      if (couponReserved) {
        try {
          await releaseCouponUsage(validCouponCode);
        } catch (releaseError) {
          console.error('Coupon reservation rollback failed:', releaseError);
        }
      }
      console.error('Captured payment could not reserve stock:', stockError);
      return res.status(stockError.statusCode || 409).json({
        success: false,
        message: stockError.statusCode === 500
          ? 'Payment was captured, but inventory could not be safely updated. Contact support.'
          : 'Payment was captured, but the saved items can no longer be fulfilled. Contact support for a refund.'
      });
    }

    let order;
    try {
      order = await Order.create({
        user: userId,
        items: validatedItems,
        subtotal,
        discount: discountAmount,
        shipping,
        shippingMethod: metadata.shippingMethod || 'standard',
        shippingMethodName: metadata.shippingMethodName || 'Standard Delivery',
        shippingZone: metadata.shippingZone || 'NATIONAL',
        estimatedDeliveryRange: metadata.estimatedDeliveryRange || '3-5 business days',
        estimatedDeliveryDate: metadata.estimatedDeliveryDate,
        shippingAddress: metadata.shippingAddress,
        promoCode: validCouponCode,
        coupon: couponSnapshot,
        notes: metadata.notes,
        status: 'confirmed',
        statusHistory: [{
          status: 'confirmed',
          note: 'Order confirmed after successful payment verification',
          changedBy: userId,
          changedAt: new Date()
        }],
        payment: {
          provider: 'RAZORPAY',
          razorpayOrderId: razorpay_order_id,
          razorpayPaymentId: razorpay_payment_id,
          status: 'PAID',
          amount: finalTotal,
          currency: 'INR',
          paidAt: new Date()
        }
      });
    } catch (orderError) {
      try {
        await restoreOrderStock({
          reservations,
          changedBy: userId,
          reason: 'Paid order creation rollback',
          referenceId: `${razorpay_order_id}:rollback`
        });
      } catch (rollbackError) {
        console.error('Paid order inventory rollback failed:', rollbackError);
      }
      if (couponReserved) {
        try {
          await releaseCouponUsage(validCouponCode);
        } catch (releaseError) {
          console.error('Coupon reservation rollback failed:', releaseError);
        }
      }
      return res.status(500).json({
        success: false,
        message: 'Payment was captured, but the order could not be saved. Contact support for a refund.'
      });
    }

    // 9. Record Success in PaymentTransaction
    try {
      await PaymentTransaction.findOneAndUpdate(
        { razorpayOrderId: razorpay_order_id, user: userId },
        {
          order: order._id,
          user: userId,
          razorpayPaymentId: razorpay_payment_id,
          razorpaySignature: razorpay_signature,
          amount: finalTotal,
          currency: 'INR',
          status: 'SUCCESS',
          paymentMethod: 'razorpay'
        },
        { upsert: true, returnDocument: 'after' }
      );
    } catch (txnErr) {
      console.warn('PaymentTransaction success log error:', txnErr.message);
    }

    // 10. Clear user's Cart in MongoDB
    await Cart.findOneAndUpdate(
      { user: req.user._id },
      { $set: { items: [] } }
    );

    const populatedOrder = await Order.findById(order._id)
      .populate('user', 'name email')
      .populate('items.product', 'name category');

    // 11. Transactional Email Dispatches
    const orderShortId = order._id.toString().slice(-8).toUpperCase();
    if (req.user.email) {
      emailService.sendPaymentSuccessEmail(req.user.email, orderShortId, razorpay_payment_id, finalTotal);
      emailService.sendOrderConfirmationEmail(req.user.email, orderShortId, finalTotal, validatedItems);
    }
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@zuxofit.com';
    emailService.sendAdminOrderNotificationEmail(adminEmail, orderShortId, req.user.name || 'Customer', finalTotal);

    // 12. Notification Center Integration
    try {
      await notificationService.createCustomerNotification({
        recipient: userId,
        type: 'PAYMENT_SUCCESS',
        title: 'Payment Successful',
        message: `Payment of ₹${finalTotal} for order #${orderShortId} was verified successfully.`,
        relatedResourceType: 'PAYMENT',
        relatedResourceId: String(razorpay_payment_id),
        metadata: { razorpayOrderId: razorpay_order_id, razorpayPaymentId: razorpay_payment_id, amount: finalTotal },
        referenceId: `PAYMENT_SUCCESS_${razorpay_payment_id}`
      });

      await notificationService.createCustomerNotification({
        recipient: userId,
        type: 'ORDER_CONFIRMED',
        title: 'Order Confirmed',
        message: `Your order #${orderShortId} has been confirmed.`,
        relatedResourceType: 'ORDER',
        relatedResourceId: String(order._id),
        metadata: { orderId: order._id, total: finalTotal },
        referenceId: `ORDER_CONFIRMED_${order._id}`
      });

      await notificationService.createAdminNotification({
        type: 'NEW_ORDER',
        title: 'New Paid Order',
        message: `New paid order #${orderShortId} placed by ${req.user.name || 'Customer'}.`,
        relatedResourceType: 'ORDER',
        relatedResourceId: String(order._id),
        metadata: { orderId: order._id, total: finalTotal },
        referenceId: `NEW_ORDER_${order._id}`
      });
    } catch (notifErr) {
      console.warn('Payment notification error notice:', notifErr.message);
    }

    res.json({
      success: true,
      message: 'Payment verified and order created successfully',
      data: populatedOrder
    });
  } catch (error) {
    if (error.code === 11000) {
      const existingOrder = await Order.findOne({
        'payment.razorpayPaymentId': req.body.razorpay_payment_id
      })
        .populate('user', 'name email')
        .populate('items.product', 'name category');

      if (existingOrder) {
        return res.json({
          success: true,
          message: 'Payment verified (already processed)',
          data: existingOrder
        });
      }
    }
    next(error);
  }
};

// @desc    Handle Razorpay Webhook Events (Idempotent signature validation)
// @route   POST /api/payment/webhook
// @access  Public (Signature-verified)
const handleRazorpayWebhook = async (req, res) => {
  try {
    const isProduction = process.env.NODE_ENV === 'production';
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;

    if (isProduction && (!webhookSecret || webhookSecret === 'solevibe_webhook_secret_dev_key')) {
      console.error('[Security] Production webhook rejected: missing or placeholder RAZORPAY_WEBHOOK_SECRET');
      return res.status(500).json({ status: 'error', message: 'Webhook configuration error' });
    }

    const activeWebhookSecret = webhookSecret || 'solevibe_webhook_secret_dev_key';
    const receivedSignature = req.headers['x-razorpay-signature'];
    const eventId = req.headers['x-razorpay-event-id'];

    if (!receivedSignature) {
      return res.status(400).json({ status: 'error', message: 'Missing webhook signature header' });
    }

    // Verify webhook HMAC SHA256 signature
    if (!Buffer.isBuffer(req.rawBody)) {
      return res.status(400).json({ status: 'error', message: 'Raw webhook body is required' });
    }

    const expectedSignature = crypto
      .createHmac('sha256', activeWebhookSecret)
      .update(req.rawBody)
      .digest('hex');

    const received = Buffer.from(receivedSignature, 'hex');
    const expected = Buffer.from(expectedSignature, 'hex');
    if (received.length !== expected.length || !crypto.timingSafeEqual(received, expected)) {
      console.warn('⚠️ Webhook signature mismatch rejected');
      return res.status(400).json({ status: 'error', message: 'Invalid webhook signature' });
    }

    // Idempotency check: prevent duplicate event processing
    if (eventId) {
      const existingTxn = await PaymentTransaction.findOne({ webhookEventId: eventId });
      if (existingTxn) {
        return res.status(200).json({ status: 'ok', message: 'Duplicate webhook event already processed' });
      }
      const existingRefundEvent = await ReturnRequest.findOne({
        'refund.webhookEventId': eventId
      }).select('_id');
      if (existingRefundEvent) {
        return res.status(200).json({ status: 'ok', message: 'Duplicate refund event already processed' });
      }
    }

    const event = req.body.event;
    const payload = req.body.payload;

    console.log(`⚡ [RAZORPAY WEBHOOK] Event: ${event} | ID: ${eventId || 'N/A'}`);

    if (event === 'payment.captured' && payload.payment) {
      const paymentEntity = payload.payment.entity;
      await PaymentTransaction.findOneAndUpdate(
        { razorpayOrderId: paymentEntity.order_id },
        {
          razorpayPaymentId: paymentEntity.id,
          amount: paymentEntity.amount / 100,
          currency: paymentEntity.currency,
          status: 'CAPTURED',
          paymentMethod: paymentEntity.method,
          webhookEvent: event,
          webhookEventId: eventId
        },
        { upsert: true }
      );
    } else if (event === 'payment.failed' && payload.payment) {
      const paymentEntity = payload.payment.entity;
      await PaymentTransaction.findOneAndUpdate(
        { razorpayOrderId: paymentEntity.order_id },
        {
          razorpayPaymentId: paymentEntity.id,
          amount: paymentEntity.amount / 100,
          status: 'FAILED',
          failureReason: paymentEntity.error_description || 'Payment failed',
          errorCode: paymentEntity.error_code,
          webhookEvent: event,
          webhookEventId: eventId
        },
        { upsert: true }
      );
    } else if (['refund.processed', 'refund.failed'].includes(event) && payload.refund?.entity) {
      const refundEntity = payload.refund.entity;
      const returnRequestId = refundEntity.notes?.returnRequestId;
      if (mongoose.Types.ObjectId.isValid(returnRequestId) && refundEntity.id) {
        const refundSucceeded = event === 'refund.processed';
        const refundEventFilter = {
          _id: returnRequestId,
          'refund.status': { $in: ['INITIATED', 'PENDING'] },
          $or: [
            { 'refund.razorpayRefundId': { $exists: false } },
            { 'refund.razorpayRefundId': refundEntity.id }
          ]
        };
        if (eventId) {
          refundEventFilter['refund.webhookEventId'] = { $ne: eventId };
        }

        const updatedReturn = await ReturnRequest.findOneAndUpdate(
          refundEventFilter,
          {
            $set: {
              'refund.status': refundSucceeded ? 'COMPLETED' : 'FAILED',
              'refund.razorpayRefundId': refundEntity.id,
              ...(refundSucceeded ? { 'refund.completedAt': new Date() } : {}),
              ...(refundSucceeded ? { status: 'REFUNDED' } : {}),
              ...(eventId ? { 'refund.webhookEventId': eventId } : {})
            },
            $push: {
              statusHistory: {
                status: refundSucceeded ? 'REFUNDED' : 'REFUND_PENDING',
                note: refundSucceeded
                  ? 'Razorpay confirmed the refund was processed'
                  : 'Razorpay reported that the refund failed',
                changedAt: new Date()
              }
            }
          },
          { new: true }
        );
        if (updatedReturn) {
          try {
            await notificationService.createCustomerNotification({
              recipient: updatedReturn.user,
              type: refundSucceeded ? 'REFUND_COMPLETED' : 'REFUND_FAILED',
              title: refundSucceeded ? 'Refund Completed' : 'Refund Failed',
              message: refundSucceeded
                ? `Your refund of ₹${updatedReturn.refund.amount} was completed successfully.`
                : 'Razorpay reported that your refund failed. Please contact support.',
              relatedResourceType: 'RETURN',
              relatedResourceId: String(updatedReturn._id),
              metadata: { razorpayRefundId: refundEntity.id, amount: updatedReturn.refund.amount },
              referenceId: `REFUND_WEBHOOK_${eventId || refundEntity.id}`
            });
          } catch (notificationError) {
            console.warn('Refund webhook notification notice:', notificationError.message);
          }
        }
      }
    }

    res.status(200).json({ status: 'ok', event });
  } catch (error) {
    console.error('Webhook handler error:', error.message);
    res.status(500).json({ status: 'error', message: error.message });
  }
};

module.exports = {
  createPaymentOrder,
  verifyPayment,
  handleRazorpayWebhook
};
