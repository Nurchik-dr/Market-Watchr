import mongoose from "mongoose";

const MarketplaceSchema = new mongoose.Schema({
  name: String,
  price: Number,
  orders: Number,
});

const PriceHistorySchema = new mongoose.Schema(
  {
    oldPrice: Number,
    newPrice: Number,
    changedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const ProductSchema = new mongoose.Schema({
  name: String,
  category: String,
  marketplaces: [MarketplaceSchema],
  myPrice: Number, // цена магазина Nuryer
  updatedAt: Date,
  priceHistory: [PriceHistorySchema],
});

export const Product = mongoose.model("Product", ProductSchema);
