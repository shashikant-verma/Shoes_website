const Product = require('../models/Product');
const InventoryTransaction = require('../models/InventoryTransaction');

const parseOrderQuantity = (value) => {
  const quantity = Number(value);
  return Number.isSafeInteger(quantity) && quantity > 0 ? quantity : null;
};

const groupItemsByProduct = (items) => {
  const quantities = new Map();
  for (const item of items) {
    const productId = String(item.product);
    quantities.set(productId, (quantities.get(productId) || 0) + item.quantity);
  }
  return [...quantities.entries()].map(([productId, quantity]) => ({ productId, quantity }));
};

const restoreOrderStock = async ({ reservations, changedBy, reason, referenceId }) => {
  const groupedReservations = groupItemsByProduct(reservations.map((item) => ({
    product: item.productId || item.product,
    quantity: item.quantity
  })));

  for (const reservation of groupedReservations) {
    const product = await Product.findByIdAndUpdate(
      reservation.productId,
      { $inc: { stock: reservation.quantity } },
      { new: true }
    );

    if (!product) {
      throw new Error(`Could not restore stock for product ${reservation.productId}`);
    }

    await InventoryTransaction.create({
      product: product._id,
      sku: product.sku,
      type: 'CORRECTION',
      quantity: reservation.quantity,
      previousStock: product.stock - reservation.quantity,
      newStock: product.stock,
      reason,
      referenceType: 'ORDER',
      referenceId: `${referenceId}:${reservation.productId}`,
      changedBy
    });
  }
};

const reserveOrderStock = async ({ items, changedBy, reason, referenceId }) => {
  const reservations = [];

  try {
    for (const reservation of groupItemsByProduct(items)) {
      const product = await Product.findOneAndUpdate(
        {
          _id: reservation.productId,
          status: 'active',
          stock: { $gte: reservation.quantity }
        },
        { $inc: { stock: -reservation.quantity } },
        { new: true }
      );

      if (!product) {
        throw new Error(`Product ${reservation.productId} is inactive or has insufficient stock`);
      }

      reservations.push({
        productId: product._id,
        quantity: reservation.quantity
      });

      await InventoryTransaction.create({
        product: product._id,
        sku: product.sku,
        type: 'ORDER',
        quantity: -reservation.quantity,
        previousStock: product.stock + reservation.quantity,
        newStock: product.stock,
        reason,
        referenceType: 'ORDER',
        referenceId: `${referenceId}:${product._id}`,
        changedBy
      });
    }

    return reservations;
  } catch (error) {
    try {
      await restoreOrderStock({
        reservations,
        changedBy,
        reason: 'Stock reservation rollback',
        referenceId: `${referenceId}:rollback`
      });
    } catch (restoreError) {
      error.message = `${error.message}; stock rollback failed: ${restoreError.message}`;
      error.statusCode = 500;
    }
    throw error;
  }
};

module.exports = {
  parseOrderQuantity,
  reserveOrderStock,
  restoreOrderStock
};
