import { motion } from "framer-motion";
import {
  Edit3,
  Filter,
  Loader2,
  PackageOpen,
  Search,
  Trash2
} from "lucide-react";

const statusStyles = {
  Available: "border-emerald-300/25 bg-emerald-300/10 text-emerald-100",
  "Low Stock": "border-amber-300/25 bg-amber-300/10 text-amber-100",
  "Out of Stock": "border-rose-300/25 bg-rose-300/10 text-rose-100"
};

function formatCurrency(value) {
  return new Intl.NumberFormat("en-EG", {
    style: "currency",
    currency: "EGP",
    maximumFractionDigits: 0
  }).format(Number(value) || 0);
}

function formatDate(value) {
  if (!value) {
    return "Not updated";
  }

  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(value));
}

function ProductTable({
  products,
  isLoading,
  search,
  setSearch,
  categoryFilter,
  setCategoryFilter,
  warehouseFilter,
  setWarehouseFilter,
  statusFilter,
  setStatusFilter,
  categories,
  warehouses,
  onEdit,
  onDelete
}) {
  const hasProducts = products.length > 0;

  return (
    <section id="inventory" className="glass-card overflow-hidden">
      <div className="border-b border-white/10 p-5">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <p className="flex items-center gap-2 text-sm font-medium text-teal-200">
              <PackageOpen size={16} />
              Product Inventory
            </p>
            <h3 className="mt-2 text-xl font-semibold text-white">Warehouse Products</h3>
          </div>

          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-[minmax(220px,320px),180px,190px,160px]">
            <label className="relative block">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-white/38" size={17} />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search products"
                className="field-input pl-10"
              />
            </label>

            <label className="relative block">
              <Filter className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-white/38" size={16} />
              <select
                value={categoryFilter}
                onChange={(event) => setCategoryFilter(event.target.value)}
                className="field-input pl-10"
              >
                <option value="">All categories</option>
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </label>

            <select
              value={warehouseFilter}
              onChange={(event) => setWarehouseFilter(event.target.value)}
              className="field-input"
            >
              <option value="">All warehouses</option>
              {warehouses.map((warehouse) => (
                <option key={warehouse} value={warehouse}>
                  {warehouse}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="field-input"
            >
              <option value="">All status</option>
              <option value="Available">Available</option>
              <option value="Low Stock">Low Stock</option>
              <option value="Out of Stock">Out of Stock</option>
            </select>
          </div>
        </div>
      </div>

      <div className="relative">
        {isLoading && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/30 backdrop-blur-sm">
            <Loader2 className="animate-spin text-teal-200" size={34} />
          </div>
        )}

        {hasProducts ? (
          <div className="divide-y divide-white/10 lg:hidden">
            {products.map((product, index) => (
              <motion.article
                key={product._id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(index * 0.025, 0.25) }}
                className="px-4 py-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h4 className="break-words font-semibold text-white">{product.productName}</h4>
                    <p className="mt-1 break-words text-sm text-white/48">{product.category}</p>
                  </div>
                  <span className={`shrink-0 rounded-lg border px-2.5 py-1 text-xs font-medium ${statusStyles[product.status] || statusStyles.Available}`}>
                    {product.status}
                  </span>
                </div>

                <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <dt className="text-xs uppercase tracking-[0.14em] text-white/38">Quantity</dt>
                    <dd className="mt-1 text-white/78">{Number(product.quantity).toLocaleString()}</dd>
                  </div>
                  <div>
                    <dt className="text-xs uppercase tracking-[0.14em] text-white/38">Price</dt>
                    <dd className="mt-1 text-white/78">{formatCurrency(product.price)}</dd>
                  </div>
                  <div>
                    <dt className="text-xs uppercase tracking-[0.14em] text-white/38">Supplier</dt>
                    <dd className="mt-1 break-words text-white/78">{product.supplier || "Not specified"}</dd>
                  </div>
                  <div>
                    <dt className="text-xs uppercase tracking-[0.14em] text-white/38">Warehouse</dt>
                    <dd className="mt-1 break-words text-white/78">{product.warehouseLocation || "Unassigned"}</dd>
                  </div>
                </dl>

                <div className="mt-4 flex items-center justify-between gap-3">
                  <p className="min-w-0 text-xs text-white/42">{formatDate(product.lastUpdated)}</p>
                  <div className="flex shrink-0 justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => onEdit(product)}
                      className="icon-button text-cyan-100 hover:border-cyan-300/30 hover:bg-cyan-300/10"
                      title="Edit product"
                    >
                      <Edit3 size={16} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(product)}
                      className="icon-button text-rose-100 hover:border-rose-300/30 hover:bg-rose-300/10"
                      title="Delete product"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        ) : null}

        {hasProducts ? (
          <div className="hidden overflow-x-auto lg:block">
            <table className="min-w-[1100px] w-full text-left text-sm">
              <thead className="border-b border-white/10 bg-white/[0.035] text-xs uppercase text-white/45">
                <tr>
                  <th className="px-5 py-4 font-medium">Product Name</th>
                  <th className="px-5 py-4 font-medium">Category</th>
                  <th className="px-5 py-4 font-medium">Quantity</th>
                  <th className="px-5 py-4 font-medium">Price</th>
                  <th className="px-5 py-4 font-medium">Supplier</th>
                  <th className="px-5 py-4 font-medium">Warehouse Location</th>
                  <th className="px-5 py-4 font-medium">Status</th>
                  <th className="px-5 py-4 font-medium">Last Updated</th>
                  <th className="px-5 py-4 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {products.map((product, index) => (
                  <motion.tr
                    key={product._id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: Math.min(index * 0.025, 0.25) }}
                    className="text-white/72 transition hover:bg-white/[0.045]"
                  >
                    <td className="px-5 py-4 font-medium text-white">{product.productName}</td>
                    <td className="px-5 py-4">{product.category}</td>
                    <td className="px-5 py-4">{Number(product.quantity).toLocaleString()}</td>
                    <td className="px-5 py-4">{formatCurrency(product.price)}</td>
                    <td className="px-5 py-4">{product.supplier || "Not specified"}</td>
                    <td className="px-5 py-4">{product.warehouseLocation || "Unassigned"}</td>
                    <td className="px-5 py-4">
                      <span className={`inline-flex rounded-lg border px-2.5 py-1 text-xs font-medium ${statusStyles[product.status] || statusStyles.Available}`}>
                        {product.status}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-white/55">{formatDate(product.lastUpdated)}</td>
                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => onEdit(product)}
                          className="icon-button text-cyan-100 hover:border-cyan-300/30 hover:bg-cyan-300/10"
                          title="Edit product"
                        >
                          <Edit3 size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(product)}
                          className="icon-button text-rose-100 hover:border-rose-300/30 hover:bg-rose-300/10"
                          title="Delete product"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}

        {!isLoading && !hasProducts && (
          <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
            <PackageOpen className="mb-4 text-white/35" size={42} />
            <p className="text-lg font-medium text-white">No products found</p>
            <p className="mt-2 max-w-md text-sm text-white/45">
              Adjust the filters or load sample data to populate the dashboard.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

export default ProductTable;
