const express=require("express")
const mongoose=require("mongoose")
const dotenv=require("dotenv")
const conncetDB=require("./config/db")
const cors=require("cors")
dotenv.config();
conncetDB()

const app=express()
app.use(cors())
app.use(express.json())

app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/products", require("./routes/productRoutes"));
app.use("/api/cart",require("./routes/cartRoutes"));
app.use("/api/orders", require("./routes/orderRoutes"));


app.get("/",(req,res)=>res.send("API Running"))

const PORT=process.env.PORT || 5000;
app.listen(PORT , ()=>console.log(`server running on port ${PORT} `))