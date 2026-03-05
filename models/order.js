const mongoose = require("mongoose")

const orderSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  carName: String,
  price: Number,
  image: String,
  description: String,
}, { timestamps: true })

module.exports = mongoose.model("Order", orderSchema)