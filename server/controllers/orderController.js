const mongoose = require('mongoose');
const crypto = require('crypto');
const Order = require('../models/Order');
const Product = require('../models/Product');
const { evaluateCouponDiscount, reserveCouponUsage, releaseCouponUsage } = require('./couponController');
const notificationService = require('../services/notificationService');
const shippingService = require('../services/shippingService');
const { parseOrderQuantity, reserveOrderStock, restoreOrderStock } = require('../services/orderInventory');

// @desc    Create new order
// @route   POST /api/orders
// @access  Private
const createOrder = async (req, res, next) => {
  try {
    if (process.env.NODE_ENV === 'production') {
      return res.status(403).json({
        success: false,
        message: 'Direct demo checkout is unavailable in production. Complete payment through the payment gateway.'
      });
    }

    const {
      items,
      shippingAddress,
      shippingMethod = 'standard',
      promoCode,
      notes
    } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Order must contain at least one item'
      });
    }

    // Validate and calculate order totals
    let subtotal = 0;
    const validatedItems = [];

    for (const item of items) {
      if (!item || typeof item !== 'object') {
        return res.status(400).json({
          success: false,
          message: 'Each order item must be an object'
        });
      }

      const quantity = parseOrderQuantity(item.quantity);
      if (!quantity) {
        return res.status(400).json({
          success: false,
          message: 'Each order item must have a positive integer quantity'
        });
      }

      let product = null;
      const productId = item.product || item._id || item.id;
      
      if (mongoose.Types.ObjectId.isValid(productId)) {
        product = await Product.findById(productId);
      }

      if (!product) {
        product = await Product.findOne({ 
          $or: [
            { slug: productId }, 
            { _id: productId }
          ] 
        });
      }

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

    // Calculate discount via server-side Coupon validation engine
    let discount = 0;
    let couponSnapshot = undefined;
    let validCouponCode = undefined;
    let couponMaxDiscount;

    if (promoCode && typeof promoCode === 'string' && promoCode.trim().length > 0) {
      const couponResult = await evaluateCouponDiscount({
        code: promoCode,
        cartItems: items,
        userId: req.user.id || req.user._id
      });

      if (!couponResult.valid) {
        return res.status(400).json({
          success: false,
          message: couponResult.message || 'Invalid or inapplicable coupon code'
        });
      }

      discount = couponResult.discountAmount;
      validCouponCode = couponResult.code;
      couponMaxDiscount = couponResult.maxDiscount;
      couponSnapshot = {
        code: couponResult.code,
        discountType: couponResult.discountType,
        discountValue: couponResult.discountValue,
        discountAmount: couponResult.discountAmount
      };
    }

    // Calculate shipping using central shipping rate engine
    const shippingCalc = shippingService.calculateShipping({
      subtotal,
      method: shippingMethod,
      address: shippingAddress
    });

    if (!shippingCalc.valid) {
      return res.status(400).json({
        success: false,
        message: shippingCalc.message || 'Invalid delivery destination address or restricted pincode'
      });
    }

    const shipping = shippingCalc.charge;

    const userId = req.user._id || req.user.id;
    const checkoutReference = `checkout:${userId}:${crypto.randomBytes(8).toString('hex')}`;
    const reservations = await reserveOrderStock({
      items: validatedItems,
      changedBy: userId,
      reason: 'Customer Order',
      referenceId: checkoutReference
    });

    let order;
    let couponCounted = false;
    try {
      order = await Order.create({
        user: userId,
        items: validatedItems,
        subtotal,
        discount,
        shipping,
        shippingMethod: shippingCalc.method,
        shippingMethodName: shippingCalc.methodName,
        shippingZone: shippingCalc.zone,
        estimatedDeliveryRange: shippingCalc.deliveryRange,
        estimatedDeliveryDate: shippingCalc.estimatedDeliveryDate,
        shippingAddress,
        promoCode: validCouponCode,
        coupon: couponSnapshot,
        notes,
        status: 'confirmed',
        statusHistory: [{
          status: 'confirmed',
          note: 'Order created',
          changedBy: userId,
          changedAt: new Date()
        }]
      });

      if (validCouponCode) {
        const countedCoupon = await reserveCouponUsage({
          code: validCouponCode,
          discountType: couponSnapshot.discountType,
          discountValue: couponSnapshot.discountValue,
          maxDiscount: couponMaxDiscount
        });
        if (!countedCoupon) {
          const error = new Error('Coupon is no longer available. Please try again.');
          error.statusCode = 409;
          throw error;
        }
        couponCounted = true;
      }
    } catch (error) {
      const rollbackErrors = [];
      if (order) {
        try {
          await Order.deleteOne({ _id: order._id });
        } catch (rollbackError) {
          rollbackErrors.push(rollbackError.message);
        }
      }
      if (couponCounted) {
        try {
          await releaseCouponUsage(validCouponCode);
        } catch (rollbackError) {
          rollbackErrors.push(rollbackError.message);
        }
      }
      try {
        await restoreOrderStock({
          reservations,
          changedBy: userId,
          reason: 'Order creation rollback',
          referenceId: `${checkoutReference}:rollback`
        });
      } catch (rollbackError) {
        rollbackErrors.push(rollbackError.message);
      }
      if (rollbackErrors.length > 0) {
        error.message = `${error.message}; checkout rollback failed: ${rollbackErrors.join('; ')}`;
        error.statusCode = 500;
      }
      throw error;
    }

    // Populate product details
    const populatedOrder = await Order.findById(order._id)
      .populate('user', 'name email')
      .populate('items.product', 'name category')
      .populate('statusHistory.changedBy', 'name email');

    // Notification Integration: ORDER_CONFIRMED (Customer) & NEW_ORDER (Admin)
    try {
      const orderShortId = order._id.toString().slice(-8).toUpperCase();
      await notificationService.createCustomerNotification({
        recipient: userId,
        type: 'ORDER_CONFIRMED',
        title: 'Order Confirmed',
        message: `Your order #${orderShortId} has been successfully placed.`,
        relatedResourceType: 'ORDER',
        relatedResourceId: String(order._id),
        metadata: { orderId: order._id, total: order.subtotal - order.discount + order.shipping },
        referenceId: `ORDER_CONFIRMED_${order._id}`
      });

      await notificationService.createAdminNotification({
        type: 'NEW_ORDER',
        title: 'New Order Received',
        message: `New order #${orderShortId} placed by ${req.user.name || 'Customer'}.`,
        relatedResourceType: 'ORDER',
        relatedResourceId: String(order._id),
        metadata: { orderId: order._id, total: order.subtotal - order.discount + order.shipping },
        referenceId: `NEW_ORDER_${order._id}`
      });

      // Stock Alerts Check
      for (const item of validatedItems) {
        const p = await Product.findById(item.product);
        if (p) {
          if (p.stock === 0) {
            await notificationService.createAdminNotification({
              type: 'OUT_OF_STOCK',
              title: 'Out of Stock Alert',
              message: `Product "${p.name}" is now out of stock.`,
              relatedResourceType: 'PRODUCT',
              relatedResourceId: String(p._id),
              referenceId: `OUT_OF_STOCK_${p._id}_0`
            });
          } else if (p.stock <= 5) {
            await notificationService.createAdminNotification({
              type: 'LOW_STOCK',
              title: 'Low Stock Alert',
              message: `Product "${p.name}" is low in stock (${p.stock} remaining).`,
              relatedResourceType: 'PRODUCT',
              relatedResourceId: String(p._id),
              referenceId: `LOW_STOCK_${p._id}_${p.stock}`
            });
          }
        }
      }
    } catch (notifErr) {
      console.warn('Order notification trigger notice:', notifErr.message);
    }

    res.status(201).json({
      success: true,
      message: 'Order created successfully',
      data: populatedOrder
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user orders
// @route   GET /api/orders
// @access  Private
const getOrders = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 10,
      status
    } = req.query;

    // Build query
    const userId = req.user._id || req.user.id;
    const query = { user: userId };

    if (status) {
      query.status = status;
    }

    // Execute query with .lean() for document hydration efficiency
    const orders = await Order.find(query)
      .populate('user', 'name email')
      .populate('items.product', 'name category')
      .populate('statusHistory.changedBy', 'name email')
      .sort({ createdAt: -1 })
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit))
      .lean();

    // Get total count
    const totalOrders = await Order.countDocuments(query);

    res.json({
      success: true,
      count: orders.length,
      total: totalOrders,
      page: Number(page),
      totalPages: Math.ceil(totalOrders / Number(limit)),
      data: orders
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all orders (Admin)
// @route   GET /api/orders/admin/all
// @access  Private/Admin
const getAllOrders = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 10,
      status,
      userId
    } = req.query;

    // Build query
    const query = {};

    if (status) {
      query.status = status;
    }

    if (userId) {
      query.user = userId;
    }

    // Execute query
    const orders = await Order.find(query)
      .populate('user', 'name email')
      .populate('items.product', 'name category')
      .populate('statusHistory.changedBy', 'name email')
      .sort({ createdAt: -1 })
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit));

    // Get total count
    const totalOrders = await Order.countDocuments(query);

    res.json({
      success: true,
      count: orders.length,
      total: totalOrders,
      page: Number(page),
      totalPages: Math.ceil(totalOrders / Number(limit)),
      data: orders
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single order
// @route   GET /api/orders/:id
// @access  Private
const getOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('user', 'name email')
      .populate('items.product', 'name category')
      .populate('statusHistory.changedBy', 'name email');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Check if user is authorized to view this order
    const userIdStr = (req.user._id || req.user.id).toString();
    const orderUserIdStr = (order.user._id || order.user).toString();

    if (req.user.role !== 'ADMIN' && orderUserIdStr !== userIdStr) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this order'
      });
    }

    res.json({
      success: true,
      data: order
    });
  } catch (error) {
    next(error);
  }
};

// Valid statuses & allowed transitions
const VALID_STATUSES = ['confirmed', 'processing', 'shipped', 'out_for_delivery', 'delivered', 'cancelled'];
const ALLOWED_TRANSITIONS = {
  confirmed: ['processing', 'cancelled'],
  processing: ['shipped', 'cancelled'],
  shipped: ['out_for_delivery', 'delivered'],
  out_for_delivery: ['delivered', 'cancelled'],
  delivered: [],
  cancelled: []
};

// @desc    Update order status
// @route   PUT /api/orders/:id/status
// @access  Private/Admin
const updateOrderStatus = async (req, res, next) => {
  try {
    const { status, note, trackingNumber, carrier, estimatedDeliveryDate } = req.body;

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    if (!status || typeof status !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Order status is required'
      });
    }

    const targetStatus = status.toLowerCase();

    if (!VALID_STATUSES.includes(targetStatus)) {
      return res.status(400).json({
        success: false,
        message: `Invalid order status: ${status}`
      });
    }

    const currentStatus = order.status || 'confirmed';
    const statusChanged = currentStatus !== targetStatus;

    if (statusChanged) {
      const allowed = ALLOWED_TRANSITIONS[currentStatus] || [];
      if (!allowed.includes(targetStatus)) {
        return res.status(400).json({
          success: false,
          message: `Cannot transition status from ${currentStatus} to ${targetStatus}`
        });
      }
    }

    if (statusChanged && targetStatus === 'cancelled' && order.payment?.status === 'PAID') {
      return res.status(409).json({
        success: false,
        message: 'Paid orders cannot be cancelled through this action. Process a refund before changing the order status.'
      });
    }

    const updates = {};
    if (trackingNumber !== undefined) {
      updates.trackingNumber = trackingNumber;
    }
    if (carrier !== undefined) {
      updates.carrier = carrier;
    }
    if (estimatedDeliveryDate !== undefined) {
      updates.estimatedDeliveryDate = estimatedDeliveryDate ? new Date(estimatedDeliveryDate) : undefined;
    }
    if (targetStatus === 'shipped' && !order.shippedAt) {
      updates.shippedAt = new Date();
    }
    if (statusChanged) updates.status = targetStatus;

    // Append status history entry with authenticated admin identity
    const adminId = req.user._id || req.user.id;
    const historyEntry = {
      status: targetStatus,
      note: note || `Status updated to ${targetStatus}`,
      changedBy: adminId,
      changedAt: new Date()
    };

    const statusCondition = order.status
      ? { status: order.status }
      : { $or: [{ status: 'confirmed' }, { status: { $exists: false } }] };
    const updatedOrder = await Order.findOneAndUpdate(
      { _id: order._id, ...statusCondition },
      { $set: updates, $push: { statusHistory: historyEntry } },
      { new: true, runValidators: true }
    );
    if (!updatedOrder) {
      return res.status(409).json({
        success: false,
        message: 'This order was updated by another request. Refresh and try again.'
      });
    }

    if (statusChanged && targetStatus === 'cancelled') {
      await restoreOrderStock({
        reservations: order.items,
        changedBy: adminId,
        reason: 'Stock restored after order cancellation',
        referenceId: `order-cancellation:${order._id}`
      });
      if (order.promoCode) {
        await releaseCouponUsage(order.promoCode);
      }
    }

    const populatedOrder = await Order.findById(updatedOrder._id)
      .populate('user', 'name email')
      .populate('items.product', 'name category')
      .populate('statusHistory.changedBy', 'name email');

    // Notification Integration for Order Status Updates
    try {
      const STATUS_NOTIF_MAP = {
        processing: { type: 'ORDER_PROCESSING', title: 'Order Processing', msg: 'is now being processed.' },
        shipped: { type: 'ORDER_SHIPPED', title: 'Order Shipped', msg: 'has been shipped!' },
        out_for_delivery: { type: 'ORDER_OUT_FOR_DELIVERY', title: 'Out for Delivery', msg: 'is out for delivery.' },
        delivered: { type: 'ORDER_DELIVERED', title: 'Order Delivered', msg: 'has been delivered.' },
        cancelled: { type: 'ORDER_CANCELLED', title: 'Order Cancelled', msg: 'has been cancelled.' }
      };

      const notifInfo = STATUS_NOTIF_MAP[targetStatus];
      if (notifInfo && order.user) {
        const orderShortId = order._id.toString().slice(-8).toUpperCase();
        await notificationService.createCustomerNotification({
          recipient: order.user._id || order.user,
          type: notifInfo.type,
          title: notifInfo.title,
          message: `Your order #${orderShortId} ${notifInfo.msg}`,
          relatedResourceType: 'ORDER',
          relatedResourceId: String(order._id),
          metadata: { status: targetStatus, trackingNumber, carrier },
          referenceId: `ORDER_${targetStatus.toUpperCase()}_${order._id}`
        });
      }
    } catch (notifErr) {
      console.warn('Status notification trigger notice:', notifErr.message);
    }

    res.json({
      success: true,
      message: 'Order status updated successfully',
      data: populatedOrder
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete order
// @route   DELETE /api/orders/:id
// @access  Private/Admin
const deleteOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    await Order.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Order deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createOrder,
  getOrders,
  getAllOrders,
  getOrder,
  updateOrderStatus,
  deleteOrder
};