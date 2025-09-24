const request = require('supertest');
const app = require('../server');

describe('Products API', () => {
  it('GET /api/products returns products', async () => {
    const res = await request(app).get('/api/products');
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('POST /api/products/order places order', async () => {
    const res = await request(app).post('/api/products/order').send({ productId: 1, qty: 2 });
    expect([200, 201].includes(res.statusCode)).toBe(true);
    expect(res.body.orderId).toBeDefined();
  });
});