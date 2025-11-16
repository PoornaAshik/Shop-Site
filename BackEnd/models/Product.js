import mongoose from "mongoose";

const productSchema = new mongoose.Schema({
  name: String,
  cost: Number,
  brand: String,
  category: String,
  image: String,
});

export default mongoose.model("Product", productSchema);
