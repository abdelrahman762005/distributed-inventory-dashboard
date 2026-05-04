import { motion } from "framer-motion";
import { Activity, DatabaseZap, RadioTower, Server } from "lucide-react";

function roleStyle(role) {
  if (role === "Primary") {
    return "border-teal-300/30 bg-teal-300/10 text-teal-100";
  }

  if (role === "Secondary") {
    return "border-violet-300/30 bg-violet-300/10 text-violet-100";
  }

  return "border-white/15 bg-white/[0.06] text-white/60";
}

function NodeCard({ node, index }) {
  const isHealthy = node.health === 1;

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.08 }}
      whileHover={{ y: -4 }}
      className="glass-card p-5"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-white/10 bg-white/[0.06] text-teal-200">
            <Server size={21} />
          </div>
          <div>
            <h3 className="font-semibold text-white">{node.nodeName}</h3>
            <p className="mt-1 text-sm text-white/45">{node.host}</p>
          </div>
        </div>
        <span className={`h-3 w-3 rounded-full ${isHealthy ? "bg-emerald-300" : "bg-amber-300"} shadow-[0_0_18px_currentColor]`} />
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        <span className={`rounded-lg border px-3 py-1 text-xs font-semibold ${roleStyle(node.role)}`}>{node.role}</span>
        <span className="rounded-lg border border-white/10 bg-white/[0.045] px-3 py-1 text-xs text-white/52">
          {node.status || "Unknown"}
        </span>
      </div>
    </motion.article>
  );
}

function DatabaseStatus({ dbStatus }) {
  const nodes = dbStatus?.nodes || [];
  const primary = nodes.find((node) => node.role === "Primary") || nodes[0];
  const secondaryNodes = nodes.filter((node) => node.host !== primary?.host);

  return (
    <section id="replica-set" className="space-y-5">
      <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="flex items-center gap-2 text-sm font-medium text-teal-200">
            <DatabaseZap size={16} />
            Database Replica Set
          </p>
          <h2 className="mt-2 text-2xl font-semibold text-white">{dbStatus?.replicaSetName || "myReplicaSet"}</h2>
        </div>
        <span className="w-fit rounded-lg border border-white/10 bg-white/[0.055] px-3 py-2 text-sm text-white/58">
          Source: {dbStatus?.source || "loading"}
        </span>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        {nodes.map((node, index) => (
          <NodeCard key={node.host} node={node} index={index} />
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="glass-card overflow-hidden p-5"
      >
        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-white/[0.06] text-amber-200">
            <RadioTower size={20} />
          </div>
          <div>
            <h3 className="font-semibold text-white">Replication Network</h3>
            <p className="text-sm text-white/45">Primary node streams writes to secondary nodes.</p>
          </div>
        </div>

        <div className="replication-map relative mx-auto h-72 max-w-3xl">
          <svg className="absolute inset-0 h-full w-full" viewBox="0 0 700 280" role="img" aria-label="Replica set network diagram">
            <motion.line
              x1="350"
              y1="74"
              x2="184"
              y2="205"
              stroke="#2dd4bf"
              strokeWidth="2.5"
              strokeDasharray="8 10"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 0.8 }}
              transition={{ duration: 1.4, repeat: Infinity, repeatType: "reverse" }}
            />
            <motion.line
              x1="350"
              y1="74"
              x2="516"
              y2="205"
              stroke="#a78bfa"
              strokeWidth="2.5"
              strokeDasharray="8 10"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 0.8 }}
              transition={{ duration: 1.4, delay: 0.2, repeat: Infinity, repeatType: "reverse" }}
            />
          </svg>

          <div className="replica-map-node replica-map-primary absolute left-1/2 top-4 w-56 -translate-x-1/2 rounded-lg border border-teal-300/25 bg-teal-300/10 p-4 text-center">
            <Activity className="mx-auto mb-2 text-teal-100" size={22} />
            <p className="font-semibold text-white">{primary?.nodeName || "Primary Node"}</p>
            <p className="mt-1 break-all text-xs text-white/55">{primary?.host || "127.0.0.1:27117"}</p>
          </div>

          <div className="replica-map-node replica-map-secondary-left absolute bottom-4 left-0 w-56 rounded-lg border border-violet-300/25 bg-violet-300/10 p-4 text-center sm:left-12">
            <Server className="mx-auto mb-2 text-violet-100" size={22} />
            <p className="font-semibold text-white">{secondaryNodes[0]?.nodeName || "Secondary Node"}</p>
            <p className="mt-1 break-all text-xs text-white/55">{secondaryNodes[0]?.host || "127.0.0.1:27118"}</p>
          </div>

          <div className="replica-map-node replica-map-secondary-right absolute bottom-4 right-0 w-56 rounded-lg border border-amber-300/25 bg-amber-300/10 p-4 text-center sm:right-12">
            <Server className="mx-auto mb-2 text-amber-100" size={22} />
            <p className="font-semibold text-white">{secondaryNodes[1]?.nodeName || "Secondary Node"}</p>
            <p className="mt-1 break-all text-xs text-white/55">{secondaryNodes[1]?.host || "127.0.0.1:27119"}</p>
          </div>
        </div>
      </motion.div>
    </section>
  );
}

export default DatabaseStatus;
