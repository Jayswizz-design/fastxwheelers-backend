require("dotenv").config()
const express = require("express")
const mongoose = require("mongoose")
const cors = require("cors")
const paymentRoute = require("./routes/payment")

const app = express()

app.use(cors({
  origin: "https://fastxwheelers.vercel.app/",
  credentials: true
}))

app.use(express.json())

mongoose.connect(process.env.MONGO_URI)
.then(() => console.log("MongoDB Connected"))
.catch(err => console.log(err))

app.use("/api/auth", require("./routes/auth"))
app.use("/api/payment", require("./routes/payment"))
app.use("/api/orders", require("./routes/orders"))
app.use("/api/payment", paymentRoute)

app.get("/", (req, res) => {
  res.send("FastXWheelers API Running 🚗🔥")
})

app.listen(5000, () => console.log("Server running on port 5000"))