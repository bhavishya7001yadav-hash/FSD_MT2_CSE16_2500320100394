const express = require('express');
const router = express.Router();
const {
  addToCart,
  getAllCartItems,
  getCartByUser,
  updateCartItem,
  removeCartItem,
} = require('../controllers/cartController');

router.post('/', addToCart);
router.get('/', getAllCartItems);
router.get('/:userName', getCartByUser);
router.put('/:id', updateCartItem);
router.delete('/:id', removeCartItem);

module.exports = router;