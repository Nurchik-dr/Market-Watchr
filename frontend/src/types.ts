export interface Marketplace {
  name: string;
  price: number;
  orders: number;
}

export type ProductStatus = "OK" | "PRICE_LOSS" | "SALES_LOSS" | "PRICE_UP_POTENTIAL";

export interface Product {
  _id: string;
  name: string;
  category?: string;
  marketplaces: Marketplace[];
  myPrice?: number;
  priceHistory?: { oldPrice: number; newPrice: number; changedAt: string }[];
  updatedAt?: string;
}
