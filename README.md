# Distributed Inventory Management Dashboard

Full-stack dashboard for a Distributed Databases project.

The app demonstrates inventory CRUD operations on a MongoDB replica set, live dashboard statistics, replica status, sample data seeding, and a local MongoDB Compass mirror.

## Tech Stack

- React + Vite
- Tailwind CSS
- Recharts
- Lucide React
- Node.js + Express
- MongoDB Replica Set
- Mongoose

## Project Structure

```txt
distributed-inventory-dashboard/
  backend/
    config/
    controllers/
    middleware/
    models/
    routes/
    scripts/
    seed/
    services/
    utils/
    .mongo-uri.example
    BACKEND_EXPLAINED.md
    README.md
    package.json
    server.js
  frontend/
    src/
    package.json
    vite.config.js
  reports/
    automation/
    build_report.py
    Distributed_Inventory_Management_Dashboard_Report_Final.docx
    Distributed_Inventory_Management_Dashboard_Report_Final.pdf
  README.md
```

## Current Local URLs

```txt
Frontend: http://127.0.0.1:5173
Backend:  http://127.0.0.1:5000
```

## Database Setup

The project is configured to use a 3-node MongoDB replica set on these ports:

```txt
Node 1: 127.0.0.1:27117
Node 2: 127.0.0.1:27118
Node 3: 127.0.0.1:27119
```

The app database is:

```txt
inventoryDB
```

The products collection is:

```txt
products
```

The backend uses this default replica set URI:

```txt
mongodb://127.0.0.1:27117,127.0.0.1:27118,127.0.0.1:27119/inventoryDB?replicaSet=myReplicaSet
```

If you need a custom local URI, copy this example file:

```txt
backend/.mongo-uri.example -> backend/.mongo-uri
```

## Write Behavior

When a user adds, edits, or deletes a product:

1. The backend writes to the MongoDB replica set.
2. The write waits for all configured replica nodes using write concern.
3. The same change is mirrored to `localhost:27017` for easy viewing in MongoDB Compass.

This means data appears in:

```txt
127.0.0.1:27117
127.0.0.1:27118
127.0.0.1:27119
localhost:27017
```

The real distributed database used by the application is the replica set on ports `27117`, `27118`, and `27119`. The `localhost:27017` database is only a local mirror for Compass visibility.

## Requirements

Install these first:

- Node.js
- npm
- MongoDB Server
- MongoDB Compass, optional

The commands below assume MongoDB is installed here:

```txt
C:\Program Files\MongoDB\Server\8.2\bin\mongod.exe
```

If your MongoDB version is different, change `8.2` in the commands.

## Install Packages

Open PowerShell in the project folder.

Backend:

```powershell
cd backend
npm install
```

Frontend:

```powershell
cd ..\frontend
npm install
```

## Start MongoDB Replica Set

Create the replica data folders once:

```powershell
New-Item -ItemType Directory -Force C:\data\inventory-rs27117
New-Item -ItemType Directory -Force C:\data\inventory-rs27118
New-Item -ItemType Directory -Force C:\data\inventory-rs27119
```

Open 3 separate PowerShell windows.

Node 1:

```powershell
& "C:\Program Files\MongoDB\Server\8.2\bin\mongod.exe" --port 27117 --dbpath C:\data\inventory-rs27117 --replSet myReplicaSet --bind_ip localhost
```

Node 2:

```powershell
& "C:\Program Files\MongoDB\Server\8.2\bin\mongod.exe" --port 27118 --dbpath C:\data\inventory-rs27118 --replSet myReplicaSet --bind_ip localhost
```

Node 3:

```powershell
& "C:\Program Files\MongoDB\Server\8.2\bin\mongod.exe" --port 27119 --dbpath C:\data\inventory-rs27119 --replSet myReplicaSet --bind_ip localhost
```

## Initialize Replica Set

In the backend folder:

```powershell
cd backend
npm run db:init
```

Check node health:

```powershell
npm run db:status
```

Expected result:

```txt
127.0.0.1:27117    PRIMARY or SECONDARY    Healthy
127.0.0.1:27118    PRIMARY or SECONDARY    Healthy
127.0.0.1:27119    PRIMARY or SECONDARY    Healthy
```

## Start Backend

In the backend folder:

```powershell
npm run dev
```

Backend URL:

```txt
http://127.0.0.1:5000
```

## Start Frontend

Open another PowerShell window.

```powershell
cd frontend
npm run dev
```

Frontend URL:

```txt
http://127.0.0.1:5173
```

## Start With Cloudflare Link

From the project root, run:

```powershell
npm run dev
```

This command starts the backend, starts the frontend on `127.0.0.1:5173`, then opens a Cloudflare tunnel to the frontend.

Target public link:

```txt
https://parenting-newest-partnership-grammar.trycloudflare.com/
```

Important: `trycloudflare.com` links are Quick Tunnel links. They stay available only while the matching `cloudflared` tunnel process is running. If the tunnel is closed and started again, Cloudflare may generate a different random public URL. For a truly fixed public URL every time, use a named Cloudflare Tunnel with a domain in Cloudflare Zero Trust.

## Load Sample Data

From the dashboard, click:

```txt
Load Sample Data
```

Or call the API:

```powershell
Invoke-WebRequest -Method Post http://127.0.0.1:5000/seed
```

The seed endpoint will not duplicate data if products already exist.

## MongoDB Compass

To see the real replica set data, create a Compass connection with:

```txt
mongodb://127.0.0.1:27117,127.0.0.1:27118,127.0.0.1:27119/inventoryDB?replicaSet=myReplicaSet
```

Then open:

```txt
inventoryDB -> products
```

To see the local Compass mirror, open:

```txt
localhost:27017 -> inventoryDB -> products
```

## Change the Primary Node

Use this when you need to move the primary node during the demo.

Go to the backend folder:

```powershell
cd backend
```

Make Node 1 primary:

```powershell
npm run primary -- 1
```

Make Node 2 primary:

```powershell
npm run primary -- 2
```

Make Node 3 primary:

```powershell
npm run primary -- 3
```

Check the result:

```powershell
npm run db:status
```

Node mapping:

```txt
Node 1 = 127.0.0.1:27117
Node 2 = 127.0.0.1:27118
Node 3 = 127.0.0.1:27119
```

## Open on Mobile in the Same Wi-Fi

Start the frontend on the network:

```powershell
cd frontend
npm run dev -- --host 0.0.0.0 --port 5174
```

Find your PC Wi-Fi IP:

```powershell
ipconfig
```

Open this on the phone:

```txt
http://YOUR_PC_IP:5174
```

The phone and PC must be on the same Wi-Fi.

## Optional Environment Variables

| Variable | Default | Description |
| --- | --- | --- |
| `PORT` | `5000` | Backend API port |
| `MONGO_URI` | default replica-set URI | Main MongoDB replica set URI |
| `MONGO_DATABASE` | `inventoryDB` | App database name |
| `REPLICA_SET_NAME` | `myReplicaSet` | Replica set name |
| `MONGO_MIRROR_ENABLED` | `true` | Set to `false` to disable local Compass mirroring |
| `MONGO_MIRROR_URI` | `mongodb://127.0.0.1:27017/inventoryDB` | Standalone MongoDB mirror URI |
| `CLIENT_URL` | all origins allowed | Optional CORS allow-list |
| `BASIC_AUTH` | disabled | Set to `true` to protect the Vite dev server |
| `BASIC_AUTH_USER` | `user` | Frontend basic auth username |
| `BASIC_AUTH_PASSWORD` | `user` | Frontend basic auth password |

## Report Files

The final report is in:

```txt
reports/Distributed_Inventory_Management_Dashboard_Report_Final.docx
reports/Distributed_Inventory_Management_Dashboard_Report_Final.pdf
```

Generated screenshots and presentation assets are not kept in the clean team folder. To regenerate screenshots later:

```powershell
npm install --prefix reports\automation --no-audit --no-fund
node reports\automation\capture-report-screenshots.mjs
```

## API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/` | API health message |
| `GET` | `/products` | Get all products |
| `GET` | `/products/:id` | Get one product |
| `POST` | `/products` | Create product |
| `PUT` | `/products/:id` | Update product |
| `DELETE` | `/products/:id` | Delete product |
| `GET` | `/stats` | Dashboard analytics |
| `GET` | `/db-status` | Replica set status |
| `GET` | `/replica-product-check?productName=...` | Direct node verification for one product |
| `POST` | `/seed` | Insert sample products |

## Useful Commands

Backend:

```powershell
npm run dev
npm run db:init
npm run db:status
npm run db:replicas
npm run mirror:sync
npm run primary -- 1
```

Frontend:

```powershell
npm run dev
npm run build
npm run preview
```

## Troubleshooting

If data does not appear in Compass, make sure you are looking at the correct connection.

Real app data:

```txt
mongodb://127.0.0.1:27117,127.0.0.1:27118,127.0.0.1:27119/inventoryDB?replicaSet=myReplicaSet
```

If the frontend opens but data does not load, make sure the backend is running:

```powershell
cd backend
npm run dev
```

If the backend says MongoDB is not connected, make sure all 3 replica set nodes are running on:

```txt
27117
27118
27119
```

If `npm run db:init` says the replica set is already initialized, that is normal.

If `mongosh` is not installed, use the npm scripts instead:

```powershell
npm run db:init
npm run db:status
npm run primary -- 1
```

If `localhost:27017` does not show the latest data, run:

```powershell
cd backend
npm run mirror:sync
```
