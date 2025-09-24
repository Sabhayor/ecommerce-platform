const express = require('express');
const app = express();
app.use(express.json());

let products = [{ id: 1, name: "Laptop", price: 1000 }];

app.get('/products', (req, res) => res.json(products));
app.post('/orders', (req, res) => res.json({ message: "Order placed", order: req.body }));

const port = process.env.PORT || 3001;
app.listen(port, () => console.log(`API running on port ${port}`));

module.exports = app;
