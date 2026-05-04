# Backend Explained

الملف ده معمول عشان أي حد في التيم يفتح الباك إند ويفهمه بسرعة قبل المناقشة أو التعديل.

## الفكرة العامة

الباك إند عبارة عن Express API بيخدم dashboard لإدارة المخزون.

الداتا بتتخزن في MongoDB Replica Set مكون من 3 nodes:

```txt
Node 1: 127.0.0.1:27117
Node 2: 127.0.0.1:27118
Node 3: 127.0.0.1:27119
```

أي add أو update أو delete بيتكتب على الـ replica set. MongoDB بيختار Primary، وبعدها بينسخ الداتا للـ Secondary nodes. الكود كمان بيستخدم write concern عشان يستنى تأكيد الكتابة من كل الـ nodes المتظبطة.

## تبدأ منين؟

امشي على الملفات بالترتيب ده:

```txt
server.js
routes/index.js
routes/productRoutes.js
controllers/productController.js
services/inventoryService.js
models/Product.js
config/database.js
config/replica.js
services/databaseService.js
```

## دور كل Folder

| Folder | دوره |
| --- | --- |
| `config` | إعداد MongoDB، connection string، replica hosts، و write concern |
| `routes` | تعريف URLs فقط وتقسيمها حسب feature |
| `controllers` | يستقبل request، ينادي service، ويرجع response |
| `services` | المنطق الأساسي: CRUD، stats، seed، replica checks |
| `models` | شكل product في MongoDB والـ validation |
| `middleware` | checks مشتركة زي DB connected و error handling |
| `scripts` | أوامر demo لتجهيز وفحص الـ replica set |
| `seed` | sample products |
| `utils` | helper functions صغيرة |

## Request Flow

مثال add product:

```txt
Frontend
  -> POST /products
  -> routes/index.js
  -> routes/productRoutes.js
  -> controllers/productController.js
  -> services/inventoryService.js
  -> models/Product.js
  -> MongoDB Replica Set
```

مثال dashboard stats:

```txt
Frontend
  -> GET /stats
  -> routes/statsRoutes.js
  -> controllers/statsController.js
  -> services/inventoryService.js
  -> MongoDB products collection
```

مثال Mongo Check:

```txt
Frontend
  -> GET /replica-product-check?productName=...
  -> routes/databaseRoutes.js
  -> controllers/databaseController.js
  -> services/databaseService.js
  -> direct read from Node 1, Node 2, Node 3
```

## أهم Endpoints

| Method | Endpoint | بيعمل إيه |
| --- | --- | --- |
| `GET` | `/products` | يرجع كل المنتجات |
| `GET` | `/products/:id` | يرجع منتج واحد |
| `POST` | `/products` | يضيف منتج جديد |
| `PUT` | `/products/:id` | يعدل منتج |
| `DELETE` | `/products/:id` | يمسح منتج |
| `GET` | `/stats` | يحسب أرقام الداشبورد |
| `GET` | `/db-status` | يعرض primary/secondary لكل node |
| `GET` | `/replica-product-check` | يدور على منتج معين في كل node |
| `POST` | `/seed` | يضيف sample data لو الداتابيز فاضية |

## أهم ملفات CRUD

### `routes/productRoutes.js`

ده ملف URLs الخاصة بالمنتجات فقط:

```txt
GET /
GET /:id
POST /
PUT /:id
DELETE /:id
```

لأن الملف معمول mount على `/products`، فالنتيجة النهائية بتبقى `/products` و `/products/:id`.

### `controllers/productController.js`

ده layer خفيف. وظيفته:

```txt
read req
call inventoryService
send JSON response
```

### `services/inventoryService.js`

ده أهم ملف في CRUD. فيه:

```txt
getProducts()
getProductById()
createProduct()
updateProduct()
deleteProduct()
getInventoryStats()
seedProducts()
```

كل write operation بتستخدم:

```js
writeConcern: getReplicaWriteConcern()
```

ده معناه إن MongoDB يستنى acknowledgement من الـ replica nodes.

## أهم ملفات Replication

### `config/replica.js`

بيحدد:

```txt
replica set name
database name
node hosts
MongoDB URI
direct URI لكل node
```

لو مفيش `MONGO_URI` أو `backend/.mongo-uri`، الكود بيستخدم default URI:

```txt
mongodb://127.0.0.1:27117,127.0.0.1:27118,127.0.0.1:27119/inventoryDB?replicaSet=myReplicaSet
```

### `config/database.js`

بيعمل connect على الـ replica set ويعيد المحاولة لو MongoDB لسه مش جاهز.

### `config/writeConcern.js`

بيحدد إن الكتابة تستنى كل nodes:

```js
{
  w: getReplicaHosts().length,
  wtimeoutMS: 5000
}
```

### `services/databaseService.js`

بيعمل حاجتين:

```txt
1. يجيب حالة الـ replica set: مين Primary ومين Secondary
2. يقرأ منتج direct من كل node عشان يثبت إن replication حصل
```

## Commands مهمة

من فولدر `backend`:

```powershell
npm install
npm run dev
npm run db:init
npm run db:status
npm run db:replicas
npm run primary -- 1
npm run primary -- 2
npm run primary -- 3
```

## شرح سريع للمناقشة

```txt
The backend is split into routes, controllers, services, models, config, middleware, scripts, seed, and utils.
Routes define the URLs. Controllers handle request and response.
Services contain the business logic and database operations.
MongoDB runs as a 3-node replica set.
Write concern waits for all configured replica nodes.
The dashboard can show replica status and directly verify a product on every node.
```

## لو اتسألت: الداتا بتتكرر إزاي؟

الإجابة:

```txt
The backend writes to the MongoDB replica set connection string.
MongoDB automatically replicates writes from the primary node to the secondary nodes.
The backend uses write concern so write operations wait for acknowledgement from all configured nodes.
Then the dashboard can verify this by reading directly from each node.
```

## لو اتسألت: أفتح الداتا في Compass منين؟

الإجابة:

```txt
Use the replica set connection string:
mongodb://127.0.0.1:27117,127.0.0.1:27118,127.0.0.1:27119/inventoryDB?replicaSet=myReplicaSet

The real distributed database is on ports 27117, 27118, and 27119.
localhost:27017 is only a mirror copy so the data is easy to view in Compass.
```
