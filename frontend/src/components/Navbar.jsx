import { Database, Loader2, Plus, RefreshCw, Sparkles } from "lucide-react";
import { motion } from "framer-motion";

function Navbar({ dbStatus, onAddProduct, onSeed, isSeeding, onRefreshAll, isRefreshing }) {
  const statusSource = dbStatus?.source === "real" ? "Live replica status" : "Replica status unavailable";

  return (
    <header className="flex flex-col gap-5 py-5 md:flex-row md:items-center md:justify-between md:py-6">
      <div className="min-w-0">
        <motion.p
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-2 flex items-center gap-2 text-sm font-medium text-teal-200"
        >
          <Sparkles size={16} />
          <span className="min-w-0 break-words">Distributed and Mobile Databases</span>
        </motion.p>
        <motion.h2
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
          className="text-2xl font-semibold leading-tight text-white sm:text-3xl md:text-4xl"
        >
          Inventory Command Center
        </motion.h2>
      </div>

      <div className="grid w-full gap-3 sm:grid-cols-2 md:w-auto xl:flex xl:items-center">
        <div className="flex min-h-11 min-w-0 items-center gap-2 rounded-lg border border-white/10 bg-white/[0.055] px-3 py-2 text-sm text-white/70 sm:col-span-2 xl:col-span-1 xl:w-auto">
          <Database size={16} className="text-teal-200" />
          <span className="min-w-0 break-words">{statusSource}</span>
        </div>

        <button
          type="button"
          onClick={onRefreshAll}
          disabled={isRefreshing}
          className="premium-button secondary w-full xl:w-auto"
          title="Refresh dashboard"
        >
          {isRefreshing ? <Loader2 className="animate-spin" size={18} /> : <RefreshCw size={18} />}
          Refresh
        </button>

        <button type="button" onClick={onSeed} disabled={isSeeding} className="premium-button secondary w-full xl:w-auto">
          {isSeeding ? <Loader2 className="animate-spin" size={18} /> : <Sparkles size={18} />}
          Load Sample Data
        </button>

        <button type="button" onClick={onAddProduct} className="premium-button w-full sm:col-span-2 xl:col-span-1 xl:w-auto">
          <Plus size={18} />
          Add Product
        </button>
      </div>
    </header>
  );
}

export default Navbar;
