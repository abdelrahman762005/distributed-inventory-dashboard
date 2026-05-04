import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Loader2, Save, X } from "lucide-react";

const emptyForm = {
  productName: "",
  category: "Electronics",
  quantity: 0,
  price: 0,
  supplier: "",
  warehouseLocation: "Cairo Warehouse"
};

function ProductModal({ isOpen, mode, product, categories, warehouses, onClose, onSubmit, isSaving }) {
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    if (isOpen && product) {
      setForm({
        productName: product.productName || "",
        category: product.category || "Electronics",
        quantity: product.quantity ?? 0,
        price: product.price ?? 0,
        supplier: product.supplier || "",
        warehouseLocation: product.warehouseLocation || "Cairo Warehouse"
      });
    } else if (isOpen) {
      setForm(emptyForm);
    }
  }, [isOpen, product]);

  function updateField(field, value) {
    setForm((current) => ({
      ...current,
      [field]: value
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    await onSubmit({
      ...form,
      quantity: Number(form.quantity),
      price: Number(form.price)
    });
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-3 backdrop-blur-md sm:p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.form
            onSubmit={handleSubmit}
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 220, damping: 22 }}
            className="glass-card max-h-[calc(100svh-1.5rem)] w-full max-w-2xl overflow-y-auto p-4 sm:max-h-[calc(100svh-2rem)] sm:p-6"
          >
            <div className="mb-6 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm text-teal-200">{mode === "edit" ? "Update inventory" : "New inventory item"}</p>
                <h3 className="mt-1 text-2xl font-semibold text-white">
                  {mode === "edit" ? "Edit Product" : "Add Product"}
                </h3>
              </div>
              <button type="button" onClick={onClose} disabled={isSaving} className="icon-button text-white/70" title="Close modal">
                <X size={18} />
              </button>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <label className="form-label md:col-span-2">
                Product Name
                <input
                  required
                  value={form.productName}
                  onChange={(event) => updateField("productName", event.target.value)}
                  className="field-input mt-2"
                  placeholder="Example: Dell Latitude 5440 Laptop"
                />
              </label>

              <label className="form-label">
                Category
                <select
                  required
                  value={form.category}
                  onChange={(event) => updateField("category", event.target.value)}
                  className="field-input mt-2"
                >
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </label>

              <label className="form-label">
                Warehouse Location
                <select
                  required
                  value={form.warehouseLocation}
                  onChange={(event) => updateField("warehouseLocation", event.target.value)}
                  className="field-input mt-2"
                >
                  {warehouses.map((warehouse) => (
                    <option key={warehouse} value={warehouse}>
                      {warehouse}
                    </option>
                  ))}
                </select>
              </label>

              <label className="form-label">
                Quantity
                <input
                  required
                  min="0"
                  type="number"
                  value={form.quantity}
                  onChange={(event) => updateField("quantity", event.target.value)}
                  className="field-input mt-2"
                />
              </label>

              <label className="form-label">
                Price
                <input
                  required
                  min="0"
                  step="0.01"
                  type="number"
                  value={form.price}
                  onChange={(event) => updateField("price", event.target.value)}
                  className="field-input mt-2"
                />
              </label>

              <label className="form-label md:col-span-2">
                Supplier
                <input
                  value={form.supplier}
                  onChange={(event) => updateField("supplier", event.target.value)}
                  className="field-input mt-2"
                  placeholder="Supplier name"
                />
              </label>
            </div>

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button type="button" onClick={onClose} disabled={isSaving} className="premium-button secondary justify-center">
                Cancel
              </button>
              <button type="submit" disabled={isSaving} className="premium-button justify-center">
                {isSaving ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />}
                {mode === "edit" ? "Save Changes" : "Create Product"}
              </button>
            </div>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default ProductModal;
