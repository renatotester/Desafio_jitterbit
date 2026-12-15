const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema(
  {
    productId: { type: mongoose.Schema.Types.Mixed, required: true },
    quantity: { type: Number, required: true, min: 1 },
    price: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderId: { type: String, required: true, unique: true },
    value: { type: Number, required: true, min: 0 },
    creationDate: { type: Date, required: true },
    items: { type: [itemSchema], default: [] },
  },
  { timestamps: true, versionKey: false }
);

module.exports = mongoose.models.Order || mongoose.model('Order', orderSchema);
