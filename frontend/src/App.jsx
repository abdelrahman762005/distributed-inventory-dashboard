import { useCallback, useEffect, useMemo, useState } from "react";
import toast, { Toaster } from "react-hot-toast";
import {
  AlertTriangle,
  Boxes,
  CheckCircle2,
  DollarSign,
  Layers3,
  Package,
  Warehouse
} from "lucide-react";
import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";
import CinematicIntro from "./components/CinematicIntro";
import StatCard from "./components/StatCard";
import ProductTable from "./components/ProductTable";
import ProductModal from "./components/ProductModal";
import ChartsSection from "./components/ChartsSection";
import DatabaseStatus from "./components/DatabaseStatus";
import FailoverGuide from "./components/FailoverGuide";
import MongoVerification from "./components/MongoVerification";
import TeamSection from "./components/TeamSection";
import {
  createProduct,
  deleteProduct,
  getDbStatus,
  getProducts,
  getStats,
  seedProducts,
  updateProduct
} from "./api";

const defaultCategories = [
  "Electronics",
  "Furniture",
  "Office Supplies",
  "Medical Supplies",
  "Food Items",
  "Clothing"
];

const defaultWarehouses = [
  "Cairo Warehouse",
  "Giza Warehouse",
  "Alexandria Warehouse",
  "Mansoura Warehouse"
];

const emptyStats = {
  totalProducts: 0,
  lowStock: 0,
  outOfStock: 0,
  availableProducts: 0,
  totalStockValue: 0,
  totalQuantity: 0,
  categories: {},
  warehouses: {},
  warehouseStockQuantity: {},
  warehousesCount: 0
};

const numberFormatter = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 0
});

const currencyFormatter = new Intl.NumberFormat("en-EG", {
  style: "currency",
  currency: "EGP",
  maximumFractionDigits: 0
});

function uniqueList(defaultValues, dynamicValues) {
  return Array.from(new Set([...defaultValues, ...dynamicValues.filter(Boolean)])).sort();
}

function App() {
  const [products, setProducts] = useState([]);
  const [stats, setStats] = useState(emptyStats);
  const [dbStatus, setDbStatus] = useState(null);
  const [isInitialLoading, setInitialLoading] = useState(true);
  const [isRefreshing, setRefreshing] = useState(false);
  const [isDbRefreshing, setDbRefreshing] = useState(false);
  const [isSeeding, setSeeding] = useState(false);
  const [isSaving, setSaving] = useState(false);
  const [modalMode, setModalMode] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [warehouseFilter, setWarehouseFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [showIntro, setShowIntro] = useState(true);

  const loadDashboard = useCallback(async ({ silent = false } = {}) => {
    try {
      if (!silent) {
        setInitialLoading(true);
      }

      const [productsResult, statsResult, dbStatusResult] = await Promise.allSettled([
        getProducts(),
        getStats(),
        getDbStatus()
      ]);

      if (productsResult.status === "fulfilled") {
        setProducts(productsResult.value);
      } else {
        setProducts([]);
      }

      if (statsResult.status === "fulfilled") {
        setStats({ ...emptyStats, ...statsResult.value });
      } else {
        setStats(emptyStats);
      }

      if (dbStatusResult.status === "fulfilled") {
        setDbStatus(dbStatusResult.value);
      }

      const inventoryError = productsResult.status === "rejected" || statsResult.status === "rejected";

      if (inventoryError) {
        toast.error("Inventory data is waiting for the MongoDB replica set.");
      }
    } catch (error) {
      toast.error(error.message || "Unable to load dashboard data");
    } finally {
      setInitialLoading(false);
    }
  }, []);

  const refreshProductsAndStats = useCallback(async () => {
    const [productsData, statsData] = await Promise.all([getProducts(), getStats()]);
    setProducts(productsData);
    setStats({ ...emptyStats, ...statsData });
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const finishIntro = useCallback(() => {
    setShowIntro(false);
  }, []);

  useEffect(() => {
    const intervalId = window.setInterval(async () => {
      try {
        const response = await getDbStatus();
        setDbStatus(response);
      } catch (error) {
        // Keep the current status visible while MongoDB is electing a primary.
      }
    }, 4000);

    return () => window.clearInterval(intervalId);
  }, []);

  const categories = useMemo(
    () => uniqueList(defaultCategories, products.map((product) => product.category)),
    [products]
  );

  const warehouses = useMemo(
    () => uniqueList(defaultWarehouses, products.map((product) => product.warehouseLocation)),
    [products]
  );

  const filteredProducts = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return products.filter((product) => {
      const matchesSearch = product.productName.toLowerCase().includes(normalizedSearch);
      const matchesCategory = categoryFilter ? product.category === categoryFilter : true;
      const matchesWarehouse = warehouseFilter ? product.warehouseLocation === warehouseFilter : true;
      const matchesStatus = statusFilter ? product.status === statusFilter : true;

      return matchesSearch && matchesCategory && matchesWarehouse && matchesStatus;
    });
  }, [products, search, categoryFilter, warehouseFilter, statusFilter]);

  const categoryData = useMemo(
    () => Object.entries(stats.categories || {}).map(([name, value]) => ({ name, value })),
    [stats.categories]
  );

  const statusData = useMemo(
    () => [
      { name: "Available", value: stats.availableProducts || 0 },
      { name: "Low Stock", value: stats.lowStock || 0 },
      { name: "Out of Stock", value: stats.outOfStock || 0 }
    ],
    [stats.availableProducts, stats.lowStock, stats.outOfStock]
  );

  const warehouseData = useMemo(() => {
    const source = stats.warehouseStockQuantity || {};

    if (Object.keys(source).length > 0) {
      return Object.entries(source).map(([name, quantity]) => ({ name, quantity }));
    }

    return warehouses.map((name) => ({ name, quantity: 0 }));
  }, [stats.warehouseStockQuantity, warehouses]);

  const statCards = [
    {
      title: "Total Products",
      value: stats.totalProducts,
      icon: Package,
      accent: "border-cyan-300/25 bg-cyan-300/10 text-cyan-100",
      subtitle: "Products sorted by latest update"
    },
    {
      title: "Low Stock",
      value: stats.lowStock,
      icon: AlertTriangle,
      accent: "border-amber-300/25 bg-amber-300/10 text-amber-100",
      subtitle: "Quantity from 1 to 10"
    },
    {
      title: "Out of Stock",
      value: stats.outOfStock,
      icon: Boxes,
      accent: "border-rose-300/25 bg-rose-300/10 text-rose-100",
      subtitle: "Quantity equals zero"
    },
    {
      title: "Total Stock Value",
      value: stats.totalStockValue,
      icon: DollarSign,
      accent: "border-emerald-300/25 bg-emerald-300/10 text-emerald-100",
      formatter: (value) => currencyFormatter.format(value),
      subtitle: "Quantity multiplied by price"
    },
    {
      title: "Total Quantity",
      value: stats.totalQuantity,
      icon: Layers3,
      accent: "border-violet-300/25 bg-violet-300/10 text-violet-100",
      formatter: (value) => numberFormatter.format(Math.round(value)),
      subtitle: "Units across all warehouses"
    },
    {
      title: "Warehouses",
      value: stats.warehousesCount || warehouses.length,
      icon: Warehouse,
      accent: "border-orange-300/25 bg-orange-300/10 text-orange-100",
      subtitle: "Distributed inventory locations"
    }
  ];

  function openAddModal() {
    setSelectedProduct(null);
    setModalMode("add");
  }

  function openEditModal(product) {
    setSelectedProduct(product);
    setModalMode("edit");
  }

  function closeModal() {
    if (!isSaving) {
      setModalMode(null);
      setSelectedProduct(null);
    }
  }

  async function handleSaveProduct(formData) {
    try {
      setSaving(true);

      if (modalMode === "edit" && selectedProduct?._id) {
        await updateProduct(selectedProduct._id, formData);
        toast.success("Product updated successfully");
      } else {
        await createProduct(formData);
        toast.success("Product added successfully");
      }

      closeModal();
      await refreshProductsAndStats();
    } catch (error) {
      toast.error(error.message || "Unable to save product");
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteProduct(product) {
    const confirmed = window.confirm(`Delete ${product.productName}?`);

    if (!confirmed) {
      return;
    }

    try {
      await deleteProduct(product._id);
      toast.success("Product deleted successfully");
      await refreshProductsAndStats();
    } catch (error) {
      toast.error(error.message || "Unable to delete product");
    }
  }

  async function handleSeedProducts() {
    try {
      setSeeding(true);
      const response = await seedProducts();
      toast.success(response.message || "Sample data loaded");
      await loadDashboard({ silent: true });
    } catch (error) {
      toast.error(error.message || "Unable to load sample data");
    } finally {
      setSeeding(false);
    }
  }

  async function handleRefreshDbStatus() {
    try {
      setDbRefreshing(true);
      const response = await getDbStatus();
      setDbStatus(response);
      toast.success("Database status refreshed");
    } catch (error) {
      toast.error(error.message || "Unable to refresh database status");
    } finally {
      setDbRefreshing(false);
    }
  }

  async function handleRefreshAll() {
    try {
      setRefreshing(true);
      await loadDashboard({ silent: true });
      toast.success("Dashboard refreshed");
    } finally {
      setRefreshing(false);
    }
  }

  return (
    <div className="min-h-screen bg-dashboard text-white">
      {showIntro ? <CinematicIntro onFinish={finishIntro} /> : null}

      <Sidebar />
      <main className="lg:pl-72">
        <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-8 px-4 pb-10 sm:px-6 lg:px-8">
          <Navbar
            dbStatus={dbStatus}
            onAddProduct={openAddModal}
            onSeed={handleSeedProducts}
            isSeeding={isSeeding}
            onRefreshAll={handleRefreshAll}
            isRefreshing={isRefreshing}
          />

          {isInitialLoading ? (
            <div className="glass-card flex min-h-[520px] flex-col items-center justify-center gap-4 p-8 text-center">
              <div className="loader-ring" />
              <div>
                <h2 className="text-2xl font-semibold text-white">Synchronizing Dashboard</h2>
                <p className="mt-2 text-sm text-white/50">Connecting inventory data, stats, and replica status.</p>
              </div>
            </div>
          ) : (
            <>
              <section id="overview" className="grid gap-5 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
                {statCards.map((card) => (
                  <StatCard key={card.title} {...card} />
                ))}
              </section>

              <ProductTable
                products={filteredProducts}
                isLoading={isRefreshing}
                search={search}
                setSearch={setSearch}
                categoryFilter={categoryFilter}
                setCategoryFilter={setCategoryFilter}
                warehouseFilter={warehouseFilter}
                setWarehouseFilter={setWarehouseFilter}
                statusFilter={statusFilter}
                setStatusFilter={setStatusFilter}
                categories={categories}
                warehouses={warehouses}
                onEdit={openEditModal}
                onDelete={handleDeleteProduct}
              />

              <MongoVerification />

              <ChartsSection categoryData={categoryData} statusData={statusData} warehouseData={warehouseData} />

              <div className="grid gap-8 2xl:grid-cols-[1.35fr,0.85fr]">
                <DatabaseStatus dbStatus={dbStatus} />
                <FailoverGuide onRefreshDbStatus={handleRefreshDbStatus} isRefreshingDb={isDbRefreshing} />
              </div>

              <TeamSection />
            </>
          )}
        </div>
      </main>

      <ProductModal
        isOpen={Boolean(modalMode)}
        mode={modalMode}
        product={selectedProduct}
        categories={categories}
        warehouses={warehouses}
        onClose={closeModal}
        onSubmit={handleSaveProduct}
        isSaving={isSaving}
      />

      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: "rgba(7, 8, 13, 0.92)",
            border: "1px solid rgba(255,255,255,0.12)",
            color: "#fff",
            backdropFilter: "blur(18px)"
          },
          success: {
            iconTheme: {
              primary: "#2dd4bf",
              secondary: "#07110f"
            }
          },
          error: {
            iconTheme: {
              primary: "#fb7185",
              secondary: "#16080c"
            }
          }
        }}
      />
    </div>
  );
}

export default App;
