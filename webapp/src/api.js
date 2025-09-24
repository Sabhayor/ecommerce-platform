const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:4000/api';

export async function fetchProducts(){
  const res = await fetch(`${API_BASE}/products`);
  return res.json();
}

export async function placeOrder(order){
  const res = await fetch(`${API_BASE}/products/order`, {
    method: 'POST',
    headers: {'Content-Type':'application/json'},
    body: JSON.stringify(order)
  });
  return res.json();
}