const mongoose = require('mongoose');

// Defines how an Order is saved in MongoDB
const orderSchema = new mongoose.Schema({
  items: [{ type: String }],
  status: {
    type: String,
    enum: ['Order Placed', 'Preparing', 'Out for Delivery', 'Delivered'],
    default: 'Order Placed'
  }
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);