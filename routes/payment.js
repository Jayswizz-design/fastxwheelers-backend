const router = require("express").Router()
const axios = require("axios")
const User = require("../models/user")
const Order = require("../models/order")

// Initialize Paystack payment
router.post("/pay", async (req,res)=>{
  try {
    const { carName, price, image, description, email } = req.body
    if(!email || !carName || !price) return res.status(400).json({ message: "Missing payment info" })

    const paystackRes = await axios.post("https://api.paystack.co/transaction/initialize", {
      email,
      amount: price * 100,
      currency: "NGN",
      callback_url: `${process.env.SERVER_URL}/api/payment/verify?carName=${encodeURIComponent(carName)}&price=${price}&image=${encodeURIComponent(image)}&description=${encodeURIComponent(description)}&email=${encodeURIComponent(email)}`
    },{
      headers: { Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`, "Content-Type": "application/json" }
    })

    res.json(paystackRes.data.data)

  } catch(err){
    console.error("Paystack Init Error:", err.response?.data || err.message)
    res.status(500).json({ message: "Payment initialization failed" })
  }
})

// Verify Paystack payment
router.get("/verify", async (req,res)=>{
  try {
    const { reference, carName, price, image, description, email } = req.query
    if(!reference || !email) return res.status(400).send("Invalid request")

    const verifyRes = await axios.get(`https://api.paystack.co/transaction/verify/${reference}`, {
      headers: { Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}` }
    })

    if(verifyRes.data.data.status === "success"){
      const user = await User.findOne({ email })
      if(!user) return res.status(400).send("User not found")

      await Order.create({ userId: user._id, carName, price, image, description })
      return res.redirect(`${process.env.CLIENT_URL}/orders`)
    }

    return res.status(400).send("Payment not successful")
  } catch(err){
    console.error("Paystack Verify Error:", err.response?.data || err.message)
    res.status(500).send("Payment verification failed")
  }
})

module.exports = router