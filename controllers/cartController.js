const Cart = require('../models/cart');
const Product = require('../models/Product');

// Add item to cart
exports.addToCart = async (req, res) => {
  try {
    const { userName, productId, quantity } = req.body;

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    if (product.stock < quantity) {
      return res.status(400).json({ message: 'Insufficient product stock' });
    }

    // If product is already in this user's cart, increase quantity
    let cartItem = await Cart.findOne({ userName, productId });
    if (cartItem) {
      cartItem.quantity += quantity;
      await cartItem.save();
      return res.status(200).json(cartItem);
    }

    cartItem = await Cart.create({ userName, productId, quantity });
    res.status(201).json(cartItem);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Get all cart items (or filter by ?userName=...)
exports.getAllCartItems = async (req, res) => {
  try {
    const filter = req.query.userName ? { userName: req.query.userName } : {};
    const items = await Cart.find(filter).populate('productId');
    res.status(200).json(items);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get cart items for a specific user
exports.getCartByUser = async (req, res) => {
  try {
    const items = await Cart.find({ userName: req.params.userName }).populate('productId');
    res.status(200).json(items);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update cart item quantity
exports.updateCartItem = async (req, res) => {
  try {
    const cartItem = await Cart.findByIdAndUpdate(
      req.params.id,
      { quantity: req.body.quantity },
      { new: true, runValidators: true }
    );
    if (!cartItem) {
      return res.status(404).json({ message: 'Cart item not found' });
    }
    res.status(200).json(cartItem);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Remove item from cart
exports.removeCartItem = async (req, res) => {
  try {
    const cartItem = await Cart.findByIdAndDelete(req.params.id);
    if (!cartItem) {
      return res.status(404).json({ message: 'Cart item not found' });
    }
    res.status(200).json({ message: 'Item removed from cart' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};