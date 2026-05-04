# Backend Guide

This backend is organized so each discussion point maps to one folder:

- `server.js`: Express app setup, CORS, JSON parsing, routes, and middleware registration.
- `routes/`: URL definitions only. Each feature has a small route file, and `index.js` joins them together.
- `controllers/`: Request/response layer. Controllers read `req`, call services, and return JSON.
- `services/`: Business logic. Inventory CRUD, statistics, seed data, replica status, and direct node verification live here.
- `services/mongoMirror.js`: Optional local copy to `localhost:27017` for MongoDB Compass viewing.
- `models/`: Mongoose schemas and model-level rules, including automatic stock status calculation.
- `middleware/`: Shared request handling, including DB connection checks, 404 handling, and error responses.
- `config/`: MongoDB connection, replica-set URI helpers, and write concern settings.
- `scripts/`: Demo commands for initializing, checking, and switching the replica-set primary.
- `seed/`: Sample inventory data used by the Load Sample Data button.
- `.mongo-uri.example`: Optional local MongoDB connection string example. The app also has a default URI in `config/replica.js`.
- `BACKEND_EXPLAINED.md`: Arabic walkthrough for understanding and discussing the backend.
- `REPLICATION_CODE.md`: One-file reference that collects the replication code for discussion.

## Main API Endpoints

- `GET /products`: List inventory products.
- `GET /products/:id`: Get one product.
- `POST /products`: Create a product.
- `PUT /products/:id`: Update a product.
- `DELETE /products/:id`: Delete a product.
- `GET /stats`: Dashboard analytics.
- `GET /db-status`: Live MongoDB replica-set health and primary/secondary roles.
- `GET /replica-product-check?productName=...`: Directly query every replica node for one product.
- `POST /seed`: Insert sample data when the database is empty.
- `npm run mirror:sync`: Copy current replica-set products to the local Compass mirror.

## Discussion Flow

1. Start with `BACKEND_EXPLAINED.md` for the full discussion path.
2. Open `server.js` to explain how the API starts and connects to MongoDB.
3. Open `routes/index.js` to show how all route files are connected.
4. Open `controllers/productController.js` to show clean request handling.
5. Open `services/inventoryService.js` to explain CRUD and write concern.
6. Open `services/databaseService.js` to explain replica status and the Mongo Check dashboard section.
7. Open `models/Product.js` to explain validation and automatic stock status.
