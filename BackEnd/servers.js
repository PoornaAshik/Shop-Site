// backend/server.js
import express from "express";
import cors from "cors";
import connectDB from "./db.js";
import CartItem from "./models/CartItem";
import Product from "./models/Product";
import path from "path";
import { fileURLToPath } from "url";


const app = express();
app.use(cors());
app.use(express.json());

connectDB();

const PORT = 3000;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
app.use(express.static(path.join(__dirname,"../frontend")));


// ===============================
//  ROUTES
// ===============================

// 🧩 Seed Products (run once via POST /api/seed)
app.post("/api/seed", async (req, res) => {
  const sampleProducts = [
    { name: "Apple", cost: 50, brand: "Apple", category: "Fruits", image: "images/apple.jpg" },
    { name: "Banana", cost: 20, brand: "Banana", category: "Fruits", image: "images/banana.jpg" },
    { name: "Mango", cost: 70, brand: "Mango", category: "Fruits", image: "images/mango.jpg" },
    { name: "iPhone", cost: 50000, brand: "Apple", category: "Electronics", image: "images/iphone.jpg" },
    { name: "Samsung TV", cost: 40000, brand: "Samsung", category: "Electronics", image: "images/tv.jpg" },
    { name: "T-Shirt", cost: 500, brand: "Nike", category: "Clothing", image: "images/tshirt.jpg" }
  ];

  await Product.deleteMany({});
  await Product.insertMany(sampleProducts);
  await CartItem.deleteMany({});
  res.json({ message: "✅ Product data seeded successfully, 🧹 Cart cleared successfully" });
});

// 🛍 Get All Products
app.get("/api/products" , async(req,res) =>{
  try {
    const products = await Product.find({});
    res.json(products);
  } catch (err) {
    res.status(500).json({error:"Failed to fetch products."});
  }
});

// 🛒 Get Cart Items
app.get("/api/cart" , async(req,res) => {
  try {
    const cartitems = await CartItem.find({});
    res.json(cartitems);
  } catch (err) {
    res.status(500).json({error:"Failed to fetch cart items."});
  }
});

// 🛒 Add or Update Cart Item
app.post("/api/cart/add" , async(req,res) => {
  try {
    const {name , price , image } = req.body;
    let existing = await CartItem.findOne({name});

    if(existing){
      existing.quantity += 1;
      existing.totalPrice = existing.price * existing.quantity;
      await existing.save();
      return res.json({item:existing});
    }

    const newProduct = new CartItem({
      name,
      price,
      image,
      quantity : 1,
      totalPrice : price
    });

    await newProduct.save();
    res.json({item:newProduct});
  } catch (err) {
    res.status(500).json({error:"Failed to Update cart."});
  }
});

// 🧾 Decrement Cart Item Quantity
app.post("/api/cart/decrement" , async(req,res) => {
  try {
    const {name} = req.body;
    let product = await CartItem.findOne({name});

    if(!product) res.status(500).json({error:"product not found"});

    if(product.quantity >1){
      existing.quantity -= 1;
      existing.totalPrice = existing.price * existing.quantity;
      await existing.save();
      return res.json({item:existing});
    }
    else{
      await CartItem.deleteOne({name});
    }

    const updatedList = await CartItem.find({});
    res.json(updatedList);
  } catch (err) {
    res.status(500).json({error:"Failed to Update cart."});
  }
});

// ===============================
//  START SERVER
// ===============================
app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));