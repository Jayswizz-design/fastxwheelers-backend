const router = require("express").Router()
const Order = require("../models/order")
const jwt = require("jsonwebtoken")

// Middleware to protect routes
const auth = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1]
  if(!token) return res.status(401).json({ message: "Unauthorized" })

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    req.user = decoded
    next()
  } catch(err) {
    return res.status(401).json({ message: "Invalid token" })
  }
}

// Get orders for logged-in user
router.get("/", auth, async (req,res)=>{
  try {
    const userEmail = req.user.email
    const orders = await Order.find().populate("userId", "email name")
    const userOrders = orders.filter(order => order.userId.email === userEmail)
    res.json(userOrders)
  } catch(err){
    console.error("Fetch Orders Error:", err)
    res.status(500).json({ message: "Server error fetching orders" })
  }
})

module.exports = router