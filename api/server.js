const express = require('express');
const bodyParser = require('body-parser');
const productsRouter = require('./src/routes/products');


const app = express();
app.use(bodyParser.json());
app.use('/api/products', productsRouter);


// health
app.get('/health', (req, res) => res.json({status: 'ok'}));


const port = process.env.PORT || 4000;
if (require.main === module) {
app.listen(port, () => console.log(`API listening on port ${port}`));
}


module.exports = app;