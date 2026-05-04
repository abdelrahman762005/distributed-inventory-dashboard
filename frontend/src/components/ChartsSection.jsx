import { motion } from "framer-motion";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { BarChart3, Donut, Warehouse } from "lucide-react";

const pieColors = ["#2dd4bf", "#f59e0b", "#fb7185"];

function ChartCard({ title, icon: Icon, children }) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.45 }}
      className="glass-card min-w-0 p-4 sm:p-5"
    >
      <div className="mb-5 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-white/[0.06] text-teal-200">
          <Icon size={20} />
        </div>
        <h3 className="text-lg font-semibold text-white">{title}</h3>
      </div>
      <div className="h-60 min-w-0 sm:h-72">{children}</div>
    </motion.article>
  );
}

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) {
    return null;
  }

  return (
    <div className="rounded-lg border border-white/10 bg-black/80 px-3 py-2 text-sm shadow-glow backdrop-blur-xl">
      <p className="font-medium text-white">{label || payload[0].name}</p>
      <p className="text-teal-100">{payload[0].value.toLocaleString()}</p>
    </div>
  );
}

function ChartsSection({ categoryData, statusData, warehouseData }) {
  return (
    <section id="analytics" className="space-y-5">
      <div>
        <p className="text-sm font-medium text-teal-200">Analytics</p>
        <h2 className="mt-2 text-2xl font-semibold text-white">Inventory Intelligence</h2>
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <ChartCard title="Products by Category" icon={BarChart3}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={categoryData}>
              <CartesianGrid stroke="rgba(255,255,255,0.08)" vertical={false} />
              <XAxis dataKey="name" tick={{ fill: "rgba(255,255,255,0.55)", fontSize: 12 }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fill: "rgba(255,255,255,0.45)", fontSize: 12 }} tickLine={false} axisLine={false} />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(255,255,255,0.04)" }} />
              <Bar dataKey="value" radius={[6, 6, 0, 0]} fill="#22d3ee" />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Stock Status Distribution" icon={Donut}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={statusData}
                dataKey="value"
                nameKey="name"
                innerRadius={62}
                outerRadius={96}
                paddingAngle={4}
                stroke="rgba(7,8,13,0.9)"
                strokeWidth={4}
              >
                {statusData.map((entry, index) => (
                  <Cell key={entry.name} fill={pieColors[index % pieColors.length]} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Warehouse Stock Quantity" icon={Warehouse}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={warehouseData}>
              <defs>
                <linearGradient id="warehouseGradient" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="5%" stopColor="#a78bfa" stopOpacity={0.45} />
                  <stop offset="95%" stopColor="#a78bfa" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="rgba(255,255,255,0.08)" vertical={false} />
              <XAxis dataKey="name" tick={{ fill: "rgba(255,255,255,0.55)", fontSize: 12 }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fill: "rgba(255,255,255,0.45)", fontSize: 12 }} tickLine={false} axisLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="quantity" stroke="#a78bfa" fill="url(#warehouseGradient)" strokeWidth={3} />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </section>
  );
}

export default ChartsSection;
