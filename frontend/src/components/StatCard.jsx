import { useEffect, useState } from "react";
import { motion } from "framer-motion";

function AnimatedValue({ value, formatter }) {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    const target = Number(value) || 0;
    const duration = 850;
    const startTime = performance.now();

    function tick(now) {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(target * eased);

      if (progress < 1) {
        requestAnimationFrame(tick);
      }
    }

    requestAnimationFrame(tick);
  }, [value]);

  return formatter ? formatter(displayValue) : Math.round(displayValue).toLocaleString();
}

function StatCard({ title, value, icon: Icon, accent, formatter, subtitle }) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -5, scale: 1.01 }}
      transition={{ type: "spring", stiffness: 220, damping: 20 }}
      className="glass-card p-4 sm:p-5"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm text-white/54">{title}</p>
          <div className="mt-3 break-words text-2xl font-semibold text-white sm:text-3xl">
            <AnimatedValue value={value} formatter={formatter} />
          </div>
        </div>
        <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border sm:h-12 sm:w-12 ${accent}`}>
          <Icon size={23} />
        </div>
      </div>
      <p className="mt-4 text-sm text-white/45">{subtitle}</p>
    </motion.article>
  );
}

export default StatCard;
