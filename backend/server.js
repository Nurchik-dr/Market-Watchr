import express from "express";
import cors from "cors";
import { products } from "./products.js";

const app = express();
app.use(cors());
app.use(express.json());

// GET /api/products
app.get("/api/products", (req, res) => {
  const payload = products.map(p => ({
    ...p,
    updatedAt: new Date().toISOString()
  }));
  res.json(payload);
});

// GET /api/products/:id
app.get("/api/products/:id", (req, res) => {
  const product = products.find(p => p._id === req.params.id);
  if (!product) return res.status(404).json({ error: "Not found" });
  res.json(product);
});

// PATCH /api/products/:id/my-price
app.patch("/api/products/:id/my-price", (req, res) => {
  const { myPrice } = req.body;

  if (typeof myPrice !== "number" || Number.isNaN(myPrice)) {
    return res.status(400).json({ error: "myPrice must be number" });
  }

  const product = products.find(p => p._id === req.params.id);
  if (!product) return res.status(404).json({ error: "Not found" });

  const oldPrice = product.myPrice ?? null;
  product.myPrice = myPrice;
  product.updatedAt = new Date().toISOString();

  if (oldPrice !== null && oldPrice !== myPrice) {
    product.priceHistory.unshift({
      oldPrice,
      newPrice: myPrice,
      date: new Date().toISOString()
    });
  }

  res.json({ success: true, myPrice: product.myPrice });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Backend listening on http://localhost:${PORT}`);
});
