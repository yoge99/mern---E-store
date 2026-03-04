const Product=require("../models/Product")
const { param } = require("../routes/authRoutes")

//get all products

exports.getProducts=async(req,res)=>{
    try{
     const products=await Product.find()
     res.json(products)
    }
    catch(err){
     res.status(500).json({message:err.message})

    }
}

//get single product

exports.getProductById=async(req,res)=>{
    try{
        const product=await Product.findById(req.params.id)
        if(!product) return res.status(404).json({message:"Product not found"})
            res.json(product)
    }
    catch(err){
         res.status(500).json({message:err.message})

    }
}

//crerte product admin only
exports.createProduct = async (req, res) => {
  const { name, description, price, category, image, stock } = req.body;
  try {
    const product = await Product.create({ name, description, price, category, image, stock });
    res.status(201).json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

//update product admin only
exports.updateProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

//delete product admin only
exports.deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json({ message: "Product deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};