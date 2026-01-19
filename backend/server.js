import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import { Product } from "./models/Product.js";

const app = express();
app.use(cors());
app.use(express.json());

// ⚡ подключаемся к Mongo
mongoose
  .connect("mongodb://localhost:27017/marketwatchr")
  .then(() => console.log("MongoDB connected"))
  .catch((e) => console.error("Mongo error", e));

// GET /api/products
app.get("/api/products", async (req, res) => {
  const products = await Product.find().lean();
  res.json(products);
});

// GET /api/products/:id
app.get("/api/products/:id", async (req, res) => {
  const product = await Product.findById(req.params.id).lean();
  if (!product) return res.status(404).json({ error: "Not found" });
  res.json(product);
});

// PATCH /api/products/:id/my-price
app.patch("/api/products/:id/my-price", async (req, res) => {
  const { myPrice } = req.body;
  if (typeof myPrice !== "number" || Number.isNaN(myPrice)) {
    return res.status(400).json({ error: "myPrice must be number" });
  }

  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ error: "Not found" });

  const oldPrice = product.myPrice ?? null;
  product.myPrice = myPrice;
  product.updatedAt = new Date();

  if (oldPrice !== null && oldPrice !== myPrice) {
    product.priceHistory.unshift({ oldPrice, newPrice: myPrice });
  }

  await product.save();

  res.json({
    success: true,
    myPrice: product.myPrice,
  });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Backend listening on http://localhost:${PORT}`);
});
