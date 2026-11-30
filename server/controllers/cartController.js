const Cart = require('../models/Cart');
const Product = require('../models/Product');
const { parseOrderQuantity } = require('../services/orderInventory');

// @desc    Get user cart
// @route   GET /api/cart
// @access  Private
const getCart = async (req, res, next) => {
  try {
    let cart = await Cart.findOne({ user: req.user._id }).populate('items.product', 'name price image stock status badge badgeColor originalPrice discount category');
    
    if (!cart) {
      cart = await Cart.create({ user: req.user._id, items: [] });
    }

    res.json({
      success: true,
      data: cart
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Add item to cart or merge guest cart
// @route   POST /api/cart
// @access  Private
const addToCart = async (req, res, next) => {
  try {
    const { items } = req.body; // Can accept single item or array of items (for merge)
    let cart = await Cart.findOne({ user: req.user._id });

    if (!cart) {
      cart = new Cart({ user: req.user._id, items: [] });
    }

    const itemsToAdd = Array.isArray(items) ? items : [req.body];

    for (const newItem of itemsToAdd) {
      if (!newItem || typeof newItem !== 'object') {
        return res.status(400).json({ success: false, message: 'Each cart item must be an object' });
      }

      const { product, quantity, size } = newItem;
      const parsedQuantity = parseOrderQuantity(quantity);
      if (!parsedQuantity) {
        return res.status(400).json({ success: false, message: 'Cart item quantity must be a positive integer' });
      }

      // Validate product
      const productExists = await Product.findById(product);
      if (!productExists) {
        return res.status(404).json({ success: false, message: 'Product no longer exists' });
      }
      if (productExists.status !== 'active') {
        return res.status(400).json({ success: false, message: `${productExists.name} is not available for purchase` });
      }

      if (productExists.stock < parsedQuantity) {
        return res.status(400).json({
          success: false,
          message: `Not enough stock for ${productExists.name}. Available: ${productExists.stock}`
        });
      }

      // Check if item already exists in cart
      const itemIndex = cart.items.findIndex(
        item => item.product.toString() === product.toString() && item.size === size
      );

      if (itemIndex > -1) {
        // Item exists, update quantity
        const newQty = cart.items[itemIndex].quantity + parsedQuantity;
        if (newQty > productExists.stock) {
          return res.status(400).json({
            success: false,
            message: `Not enough stock for ${productExists.name}. Available: ${productExists.stock}`
          });
        }
        cart.items[itemIndex].quantity = newQty;
      } else {
        // Add new item
        cart.items.push({ product, quantity: parsedQuantity, size });
      }
    }

    await cart.save();
    
    cart = await Cart.findById(cart._id).populate('items.product', 'name price image stock status badge badgeColor originalPrice discount category');

    res.json({
      success: true,
      message: 'Cart updated',
      data: cart
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update cart item quantity
// @route   PUT /api/cart/:itemId
// @access  Private
const updateCartItem = async (req, res, next) => {
  try {
    const { quantity } = req.body;
    const { itemId } = req.params; // _id of the cart item

    // FIX 4: Validate quantity
    const parsedQty = Number(quantity);
    if (quantity === undefined || quantity === null || isNaN(parsedQty)) {
      return res.status(400).json({ success: false, message: 'quantity must be a number' });
    }
    if (!Number.isInteger(parsedQty) || parsedQty <= 0) {
      return res.status(400).json({ success: false, message: 'quantity must be a positive integer (minimum 1)' });
    }

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      return res.status(404).json({ success: false, message: 'Cart not found' });
    }

    const item = cart.items.id(itemId);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Item not found in cart' });
    }

    const productExists = await Product.findById(item.product);
    if (!productExists) {
      return res.status(404).json({ success: false, message: 'Product no longer exists' });
    }
    if (productExists.status !== 'active') {
      return res.status(400).json({ success: false, message: 'This product is no longer available for purchase' });
    }
    if (parsedQty > productExists.stock) {
      return res.status(400).json({
        success: false,
        message: `Not enough stock. Available: ${productExists.stock}`
      });
    }

    item.quantity = parsedQty;
    await cart.save();
    
    await cart.populate('items.product', 'name price image stock status badge badgeColor originalPrice discount category');

    res.json({
      success: true,
      data: cart
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Remove item from cart
// @route   DELETE /api/cart/:itemId
// @access  Private
const removeCartItem = async (req, res, next) => {
  try {
    const { itemId } = req.params;

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      return res.status(404).json({ success: false, message: 'Cart not found' });
    }

    cart.items.pull(itemId);
    await cart.save();
    
    await cart.populate('items.product', 'name price image stock status badge badgeColor originalPrice discount category');

    res.json({
      success: true,
      data: cart
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Clear cart
// @route   DELETE /api/cart
// @access  Private
const clearCart = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      return res.status(404).json({ success: false, message: 'Cart not found' });
    }

    cart.items = [];
    await cart.save();

    res.json({
      success: true,
      message: 'Cart cleared',
      data: cart
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart
};
