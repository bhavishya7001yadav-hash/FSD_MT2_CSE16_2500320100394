const Order = require('../models/Order');
const Cart = require('../models/cart');
const Product = require('../models/Product');

// Place an order from user's cart
exports.placeOrder = async (req, res) => {
  try {
    const { userName } = req.body;
    const cartItems = await Cart.find({ userName }).populate('productId');

    if (cartItems.length === 0) {
      return res.status(400).json({ message: 'Cart is empty' });
    }

    let totalAmount = 0;
    const orderProducts = [];

    for (const item of cartItems) {
      const product = item.productId;
      if (!product) {
        return res.status(404).json({ message: 'A product in the cart no longer exists' });
      }
      if (product.stock < item.quantity) {
        return res.status(400).json({ message: `Insufficient stock for ${product.productName}` });
      }

      totalAmount += product.price * item.quantity;
      orderProducts.push({
        productId: product._id,
        productName: product.productName,
        price: product.price,
        quantity: item.quantity,
      });

      // Reduce product stock
      product.stock -= item.quantity;
      await product.save();
    }

    const order = await Order.create({
      userName,
      products: orderProducts,
      totalAmount,
    });

    // Clear the user's cart after placing the order
    await Cart.deleteMany({ userName });

    res.status(201).json(order);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Get all orders (or filter by ?userName=...)
exports.getAllOrders = async (req, res) => {
  try {
    const filter = req.query.userName ? { userName: req.query.userName } : {};
    const orders = await Order.find(filter);
    res.status(200).json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get single order by ID
exports.getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    res.status(200).json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update order status
exports.updateOrderStatus = async (req, res) => {
  try {
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { orderStatus: req.body.orderStatus },
      { new: true, runValidators: true }
    );
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    res.status(200).json(order);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Delete an order
exports.deleteOrder = async (req, res) => {
  try {
    const order = await Order.findByIdAndDelete(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    res.status(200).json({ message: 'Order deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};