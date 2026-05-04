import { motion } from "framer-motion";
import { Loader2, Power, RefreshCw, ShieldCheck } from "lucide-react";

const steps = [
  "Stop the current Primary MongoDB node using Ctrl + C.",
  "Wait 10-20 seconds.",
  "MongoDB elects a new Primary automatically.",
  "The application continues working using the new Primary.",
  "CRUD operations can continue after failover."
];

function FailoverGuide({ onRefreshDbStatus, isRefreshingDb }) {
  return (
    <motion.section
      id="failover"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="glass-card p-6"
    >
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-rose-300/25 bg-rose-300/10 text-rose-100">
            <ShieldCheck size={22} />
          </div>
          <div>
            <p className="text-sm text-teal-200">Failover Simulation</p>
            <h2 className="text-2xl font-semibold text-white">Failover Simulation</h2>
          </div>
        </div>

        <button type="button" onClick={onRefreshDbStatus} disabled={isRefreshingDb} className="premium-button">
          {isRefreshingDb ? <Loader2 className="animate-spin" size={18} /> : <RefreshCw size={18} />}
          Refresh DB Status
        </button>
      </div>

      <div className="mt-6 grid gap-3">
        {steps.map((step, index) => (
          <div key={step} className="flex items-start gap-3 rounded-lg border border-white/10 bg-white/[0.045] p-4">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/10 text-sm font-semibold text-white">
              {index + 1}
            </span>
            <p className="text-sm leading-6 text-white/68">{step}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 flex items-center gap-3 rounded-lg border border-amber-300/20 bg-amber-300/10 p-4 text-sm text-amber-50">
        <Power size={18} className="shrink-0" />
        Stop only one node at a time during the demo so the replica set keeps majority.
      </div>
    </motion.section>
  );
}

export default FailoverGuide;
