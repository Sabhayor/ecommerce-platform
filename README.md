# ecommerce-platform

This document contains a complete starter project for an **e-commerce platform** with two components: `api` (Node/Express backend) and `webapp` (React frontend), plus CI/CD via GitHub Actions, Docker integration, and deployment to AWS ECR + ECS (Fargate).

> The repository structure and *all* important files are included below. Copy them into a Git repository named `ecommerce-platform` and push to GitHub to get started.

---

## Repository file tree (top-level)

```
.ecommerce-platform/                    # root (create a repo named `ecommerce-platform`)
├─ api/
│  ├─ package.json
│  ├─ server.js
│  ├─ src/
│  │  ├─ routes/
│  │  │  └─ products.js
│  │  └─ controllers/
│  │     └─ productsController.js
│  ├─ tests/
│  │  └─ products.test.js
│  └─ Dockerfile
├─ webapp/
│  ├─ package.json
│  ├─ src/
│  │  ├─ index.js
│  │  ├─ App.js
│  │  ├─ components/
│  │  │  ├─ ProductList.js
│  │  │  └─ Login.js
│  │  └─ api.js
│  └─ Dockerfile
├─ docker-compose.yml
├─ .github/
│  └─ workflows/
│     └─ ci-cd.yml
└─ README.md   (this file)
```

---

## What I included

1. A minimal **Express** backend that exposes product listing and order endpoints, with unit tests using `jest` + `supertest`.
2. A minimal **React** frontend that lists products, supports a simple login form (mocked), and places an order by posting to the backend.
3. `Dockerfile` for both services and `docker-compose.yml` for local integration.
4. A **single GitHub Actions workflow** (`.github/workflows/ci-cd.yml`) that:
   - Runs CI for backend and frontend (install, test, build).
   - Caches `node_modules` for faster runs.
   - Builds Docker images for both services.
   - Logs into AWS ECR and pushes images.
   - Updates ECS services (Fargate) to deploy new images when pushing to `main`.
5. Guidance on required GitHub Secrets and local development instructions.

---

## Important: Secrets (set these in your GitHub repo → Settings → Secrets)

The workflow uses these secrets (names are examples; you can pick your own names but update the workflow accordingly):

- `AWS_ACCESS_KEY_ID`
- `AWS_SECRET_ACCESS_KEY`
- `AWS_REGION` (e.g. `us-east-1`)
- `ECR_REGISTRY` (typically `${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com`)
- `ECR_REPO_API` (e.g. `ecommerce-api`)
- `ECR_REPO_WEBAPP` (e.g. `ecommerce-webapp`)
- `ECS_CLUSTER` (ECS cluster name)
- `ECS_SERVICE_API` (ECS service name for API)
- `ECS_SERVICE_WEBAPP` (ECS service name for Webapp)
- `TASK_FAMILY_API` (task definition family for API)
- `TASK_FAMILY_WEBAPP` (task definition family for Webapp)

---

## File contents (copy each into your repo)

> Note: the full source files are provided below as code blocks. Copy them directly into the corresponding paths.

### `api/package.json`
```json
{
  "name": "ecommerce-api",
  "version": "1.0.0",
  "main": "server.js",
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js",
    "test": "jest --runInBand"
  },
  "dependencies": {
    "express": "^4.18.2",
    "body-parser": "^1.20.1"
  },
  "devDependencies": {
    "jest": "^29.5.0",
    "supertest": "^6.3.3",
    "nodemon": "^2.0.22"
  }
}
```

---

### `api/server.js`
```js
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
```

---

### `api/src/routes/products.js`
```js
const express = require('express');
const router = express.Router();
const controller = require('../controllers/productsController');

router.get('/', controller.listProducts);
router.post('/order', controller.placeOrder);

module.exports = router;
```

---

### `api/src/controllers/productsController.js`
```js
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
```

---

### `api/tests/products.test.js`
```js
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
```

---

### `api/Dockerfile`
```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 4000
CMD ["node","server.js"]
```

---

### `webapp/package.json`
```json
{
  "name": "ecommerce-webapp",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build",
    "test": "react-scripts test --env=jsdom --watchAll=false"
  },
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-scripts": "5.0.1"
  }
}
```

---

### `webapp/src/index.js`
```js
import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';

createRoot(document.getElementById('root')).render(<App />);
```

---

### `webapp/src/App.js`
```js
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
```

---

### `webapp/src/api.js`
```js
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
```

---

### `webapp/src/components/ProductList.js`
```js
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
```

---

### `webapp/src/components/Login.js`
```js
import React, {useState} from 'react';

export default function Login(){
  const [email,setEmail] = useState('');
  const [logged,setLogged] = useState(false);
  const login = (e)=>{ e.preventDefault(); setLogged(true); alert('Logged in (mock) as '+email); };

  if (logged) return <div>✅ Logged in</div>;
  return (
    <form onSubmit={login}>
      <input placeholder="you@example.com" value={email} onChange={e=>setEmail(e.target.value)} />
      <button type="submit">Login</button>
    </form>
  );
}
```

---

### `webapp/Dockerfile`
```dockerfile
FROM node:20-alpine as build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:stable-alpine
COPY --from=build /app/build /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

---

### `docker-compose.yml` (local integration)
```yaml
version: '3.8'
services:
  api:
    build: ./api
    ports:
      - '4000:4000'
  web:
    build: ./webapp
    ports:
      - '3000:80'
    environment:
      - REACT_APP_API_URL=http://localhost:4000/api
```

---

### `.github/workflows/ci-cd.yml`
```yaml
name: CI/CD - API + Webapp

on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]

env:
  API_IMAGE: ${{ secrets.ECR_REPO_API }}
  WEB_IMAGE: ${{ secrets.ECR_REPO_WEBAPP }}

jobs:
  api-ci:
    name: API CI
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Use Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'

      - name: Cache API node modules
        uses: actions/cache@v4
        with:
          path: api/node_modules
          key: ${{ runner.os }}-api-${{ hashFiles('api/package-lock.json','api/package.json') }}
          restore-keys: |
            ${{ runner.os }}-api-

      - name: Install API deps
        run: cd api && npm ci

      - name: Run API tests
        run: cd api && npm test

  web-ci:
    name: Webapp CI
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Use Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'

      - name: Cache Web node modules
        uses: actions/cache@v4
        with:
          path: webapp/node_modules
          key: ${{ runner.os }}-web-${{ hashFiles('webapp/package-lock.json','webapp/package.json') }}
          restore-keys: |
            ${{ runner.os }}-web-

      - name: Install Web deps
        run: cd webapp && npm ci

      - name: Run Web tests
        run: cd webapp && npm test

  build-and-deploy:
    name: Build & Deploy to ECR/ECS
    needs: [api-ci, web-ci]
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Configure AWS credentials
        uses: aws-actions/configure-aws-credentials@v2
        with:
          aws-access-key-id: ${{ secrets.AWS_ACCESS_KEY_ID }}
          aws-secret-access-key: ${{ secrets.AWS_SECRET_ACCESS_KEY }}
          aws-region: ${{ secrets.AWS_REGION }}

      - name: Login to ECR
        id: login-ecr
        uses: aws-actions/amazon-ecr-login@v1

      - name: Build, tag, and push API image
        run: |
          IMAGE_API=${{ secrets.ECR_REGISTRY }}/${{ secrets.ECR_REPO_API }}:${{ github.sha }}
          cd api
          docker build -t $IMAGE_API .
          docker push $IMAGE_API

      - name: Build, tag, and push Webapp image
        run: |
          IMAGE_WEB=${{ secrets.ECR_REGISTRY }}/${{ secrets.ECR_REPO_WEBAPP }}:${{ github.sha }}
          cd webapp
          docker build -t $IMAGE_WEB .
          docker push $IMAGE_WEB

      - name: Deploy API to ECS (update service)
        run: |
          # Register a new task definition revision for API (basic example)
          # This uses AWS CLI to force new deployment by updating the service with the new image
          IMAGE_API=${{ secrets.ECR_REGISTRY }}/${{ secrets.ECR_REPO_API }}:${{ github.sha }}
          aws ecs update-service --cluster ${{ secrets.ECS_CLUSTER }} --service ${{ secrets.ECS_SERVICE_API }} --force-new-deployment

      - name: Deploy Webapp to ECS (update service)
        run: |
          IMAGE_WEB=${{ secrets.ECR_REGISTRY }}/${{ secrets.ECR_REPO_WEBAPP }}:${{ github.sha }}
          aws ecs update-service --cluster ${{ secrets.ECS_CLUSTER }} --service ${{ secrets.ECS_SERVICE_WEBAPP }} --force-new-deployment
```

> Notes: The `update-service --force-new-deployment` call assumes your ECS Task Definitions already reference images using the ECR repository name and the service will pick up the new image tag or use imageDigest. For a more robust approach you can programmatically register a new task definition revision that injects the new image and then update the service — I've left the `update-service` approach to keep the workflow concise and portable as a starter.

---

## Local development

1. Initialize the git repository and push to GitHub:

```bash
git init
git add .
git commit -m "chore: initial e-commerce platform scaffold"
# create repository on GitHub named ecommerce-platform and add remote
git remote add origin git@github.com:YOUR_USER/ecommerce-platform.git
git branch -M main
git push -u origin main
```

2. Run locally with Docker Compose:

```bash
docker-compose up --build
# API: http://localhost:4000/api/products
# Web: http://localhost:3000
```

3. Run tests locally:

```bash
cd api && npm ci && npm test
cd webapp && npm ci && npm test
```

---

## Performance & Security recommendations

- **Caching**: The workflow above caches `node_modules` per service to reduce install time. For Docker image builds, consider using a build cache registry or GitHub's `actions/cache` on intermediate layers where possible.
- **Secrets**: Never commit credentials. Keep them in GitHub Secrets. Rotate AWS keys regularly and prefer an IAM user scoped only to ECR/ECS operations.
- **Scan images**: Add a container scanning step (e.g., `trivy`) to catch vulnerabilities before push.
- **Rate limiting & CORS**: When integrating the webapp with a remote API, ensure CORS policy and rate limit protections are in place.
- **HTTPS**: Serve the webapp via HTTPS in production. If using CloudFront + S3 for static site (instead of ECS), use ACM for TLS.

---

## Next steps / optional improvements

- Replace `alert()` and mocks in the frontend with a real authentication flow (JWT + refresh tokens).
- Implement a database (RDS, DynamoDB) for persistence and update the API accordingly.
- Use GitHub Environments and protection rules to gate production deploys.
- Add an automated smoke-test step after deployment to hit `/health` endpoints.
- Add integration tests that run against a test/staging environment.

---

If you'd like, I can:
- Generate a ZIP file of the project files for you to download.
- Produce separate focused GitHub Actions per service instead of a single workflow.
- Convert the ECS deploy step to a full register-task-definition flow (I can output a parameterized task definition JSON and a workflow that registers it).


---

*End of scaffold README.*

