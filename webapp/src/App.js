import React from 'react';
import ProductList from './components/ProductList';
import Login from './components/Login';


export default function App() {
return (
<div style={{padding:20}}>
<h1>ecommerce - demo</h1>
<Login />
<hr />
<ProductList />
</div>
);
}