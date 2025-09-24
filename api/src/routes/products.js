const express = require('express');
const router = express.Router();
const controller = require('../controllers/productsController');


router.get('/', controller.listProducts);
router.post('/order', controller.placeOrder);


module.exports = router;