const sampleProducts = [
{ id: 1, name: 'T-shirt', price: 1999 },
{ id: 2, name: 'Jeans', price: 4999 },
{ id: 3, name: 'Sneakers', price: 7999 }
];


exports.listProducts = (req, res) => {
res.json(sampleProducts);
};


exports.placeOrder = (req, res) => {
const { productId, qty, user } = req.body;
if (!productId || !qty) return res.status(400).json({error: 'invalid order'});
// In a real app you'd create an order record, charge user, etc.
return res.status(201).json({ orderId: Math.floor(Math.random()*100000), productId, qty, user });
};