import { Product } from "./types";

export async function fetchProducts(): Promise<Product[]> {
  const res = await fetch("http://localhost:4000/api/products");
  return res.json();
}

export async function fetchProduct(id: string): Promise<Product> {
  const res = await fetch(`http://localhost:4000/api/products/${id}`);
  return res.json();
}

export async function updateMyPrice(id: string, myPrice: number) {
  const res = await fetch(`http://localhost:4000/api/products/${id}/my-price`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ myPrice }),
  });
  return res.json();
}
