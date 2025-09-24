import React, {useEffect, useState} from 'react';
import { fetchProducts, placeOrder } from '../api';

export default function ProductList(){
  const [products, setProducts] = useState([]);
  useEffect(()=>{ fetchProducts().then(setProducts).catch(()=>setProducts([])); }, []);

  async function buy(p){
    const res = await placeOrder({ productId: p.id, qty: 1 });
    alert('Order placed: ' + JSON.stringify(res));
  }

  return (
    <div>
      <h2>Products</h2>
      <ul>
        {products.map(p => (
          <li key={p.id}>{p.name} — ₦{(p.price/100).toFixed(2)} <button onClick={()=>buy(p)}>Buy</button></li>
        ))}
      </ul>
    </div>
  );
}