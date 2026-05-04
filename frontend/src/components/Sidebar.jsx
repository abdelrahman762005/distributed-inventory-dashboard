import {
  BarChart3,
  Boxes,
  DatabaseZap,
  LayoutDashboard,
  PackageSearch,
  SearchCheck,
  ShieldCheck,
  Users,
  Warehouse
} from "lucide-react";
import { motion } from "framer-motion";

const navItems = [
  { label: "Overview", icon: LayoutDashboard, id: "overview" },
  { label: "Inventory", icon: PackageSearch, id: "inventory" },
  { label: "Mongo Check", icon: SearchCheck, id: "mongo-verification" },
  { label: "Analytics", icon: BarChart3, id: "analytics" },
  { label: "Replica Set", icon: DatabaseZap, id: "replica-set" },
  { label: "Failover", icon: ShieldCheck, id: "failover" },
  { label: "Team", icon: Users, id: "team" }
];

function Sidebar() {
  return (
    <>
      <aside className="fixed left-0 top-0 z-40 hidden h-screen w-72 border-r border-white/10 bg-black/30 p-6 backdrop-blur-2xl lg:flex lg:flex-col">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-teal-300/30 bg-teal-300/10 text-teal-200 shadow-glow">
            <Boxes size={24} />
          </div>
          <div>
            <p className="text-sm text-white/50">Distributed</p>
            <h1 className="text-lg font-semibold text-white">Inventory Hub</h1>
          </div>
        </div>

        <div className="mt-8 rounded-lg border border-white/10 bg-white/[0.045] p-4">
          <div className="flex items-center gap-3">
            <Warehouse className="text-amber-200" size={22} />
            <div>
              <p className="text-xs uppercase text-white/40">Replica Set</p>
              <p className="text-sm font-medium text-white">myReplicaSet</p>
            </div>
          </div>
        </div>

        <nav className="mt-8 space-y-2">
          {navItems.map((item, index) => {
            const Icon = item.icon;

            return (
              <motion.a
                key={item.label}
                href={`#${item.id}`}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.06 }}
                className="group flex items-center gap-3 rounded-lg px-4 py-3 text-sm text-white/62 transition hover:bg-white/10 hover:text-white"
              >
                <Icon size={18} className="text-white/42 transition group-hover:text-teal-200" />
                {item.label}
              </motion.a>
            );
          })}
        </nav>

        <div className="mt-auto rounded-lg border border-emerald-300/20 bg-emerald-300/10 p-4">
          <div className="mb-3 flex items-center gap-2 text-sm font-medium text-emerald-100">
            <span className="h-2 w-2 rounded-full bg-emerald-300 shadow-[0_0_18px_rgba(110,231,183,0.8)]" />
            Course Demo Ready
          </div>
          <p className="text-xs leading-5 text-white/50">
            CRUD, replication status, seed data, analytics, and failover workflow in one dashboard.
          </p>
        </div>
      </aside>

      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-white/10 bg-black/50 px-4 py-3 backdrop-blur-xl lg:hidden">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-teal-300/30 bg-teal-300/10 text-teal-200">
            <Boxes size={21} />
          </div>
          <div>
            <p className="text-xs text-white/50">Distributed</p>
            <p className="text-sm font-semibold text-white">Inventory Hub</p>
          </div>
        </div>
        <DatabaseZap size={20} className="text-teal-200" />
      </div>
    </>
  );
}

export default Sidebar;
