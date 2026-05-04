import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Boxes, DatabaseZap, Network, Play, ShieldCheck, UserCheck } from "lucide-react";

const bootSteps = [
  { label: "Replica nodes", value: "online", icon: Network },
  { label: "Inventory stream", value: "synced", icon: Boxes },
  { label: "Failover layer", value: "ready", icon: ShieldCheck }
];

const supervisorName = "Farah Hamdy";

function ReplicaHologram() {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.94, x: 28 }}
      animate={{ opacity: 1, scale: 1, x: 0 }}
      transition={{ duration: 0.9, delay: 0.75 }}
      className="cinematic-stage topology-panel relative mx-auto h-[430px] w-full max-w-[660px] overflow-hidden rounded-lg border border-teal-300/18 bg-black/35 p-4 shadow-[0_0_90px_rgba(45,212,191,0.16)] backdrop-blur-sm xl:h-[500px] xl:max-w-[780px]"
    >
      <div className="mb-3 flex items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-teal-300/25 bg-teal-300/10 text-teal-100">
            <DatabaseZap size={20} />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-100/80">Replica Topology</p>
            <p className="mt-1 truncate text-sm text-white/45">primary writes replicated to secondary nodes</p>
          </div>
        </div>
        <span className="shrink-0 rounded-lg border border-white/10 bg-white/[0.06] px-3 py-2 text-xs font-semibold text-white/58">
          myReplicaSet
        </span>
      </div>

      <svg className="h-[calc(100%-3.25rem)] w-full" viewBox="0 0 760 470" role="img" aria-label="MongoDB replica topology">
        <defs>
          <radialGradient id="topologyGlow" cx="50%" cy="48%" r="58%">
            <stop offset="0%" stopColor="#34d399" stopOpacity="0.42" />
            <stop offset="48%" stopColor="#2dd4bf" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="replicaLine" x1="0%" x2="100%" y1="0%" y2="0%">
            <stop offset="0%" stopColor="#6ee7b7" stopOpacity="0" />
            <stop offset="50%" stopColor="#2dd4bf" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#6ee7b7" stopOpacity="0" />
          </linearGradient>
          <filter id="softGlow">
            <feGaussianBlur stdDeviation="5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <rect x="0" y="0" width="760" height="470" rx="22" fill="rgba(255,255,255,0.018)" stroke="rgba(255,255,255,0.08)" />
        <circle cx="384" cy="218" r="210" fill="url(#topologyGlow)" />
        <circle className="topology-orbit" cx="384" cy="218" r="174" fill="none" stroke="rgba(45,212,191,0.22)" strokeWidth="2" />
        <circle className="topology-orbit topology-orbit-slow" cx="384" cy="218" r="124" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="1.5" />

        <path className="topology-line" d="M334 218 L170 120" stroke="url(#replicaLine)" strokeWidth="3" strokeLinecap="round" fill="none" />
        <path className="topology-line" d="M434 218 L590 120" stroke="url(#replicaLine)" strokeWidth="3" strokeLinecap="round" fill="none" />

        <g className="topology-core" filter="url(#softGlow)">
          <circle cx="384" cy="218" r="72" fill="rgba(0,0,0,0.82)" stroke="rgba(110,231,183,0.52)" strokeWidth="2" />
          <path d="M354 190 C354 183 414 183 414 190 M354 190 C354 197 414 197 414 190 M354 190 V235 C354 242 414 242 414 235 V190 M354 212 C354 219 414 219 414 212" fill="none" stroke="#bfffee" strokeWidth="6" strokeLinecap="round" />
          <path d="M425 207 L411 230 H426 L409 259" fill="none" stroke="#6ee7b7" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
          <text x="384" y="314" textAnchor="middle" fill="#ffffff" fontSize="20" fontWeight="800" letterSpacing="6">inventoryDB</text>
        </g>

        <path className="topology-line topology-line-vertical" d="M426 270 C466 304 436 332 384 338" stroke="url(#replicaLine)" strokeWidth="4" strokeLinecap="round" fill="none" />
        <circle className="topology-data-pulse" cx="432" cy="310" r="5" fill="#6ee7b7" />

        <g className="topology-node">
          <rect x="46" y="52" width="220" height="122" rx="14" fill="rgba(0,0,0,0.78)" stroke="rgba(255,255,255,0.72)" />
          <circle cx="78" cy="84" r="8" fill="#6ee7b7" filter="url(#softGlow)" />
          <text x="100" y="93" fill="#ffffff" fontSize="26" fontWeight="800">Node 1</text>
          <text x="78" y="132" fill="rgba(255,255,255,0.45)" fontSize="17" letterSpacing="8">PRIMARY</text>
          <text x="78" y="158" fill="#c7f9e8" fontSize="17">accepts writes</text>
        </g>

        <g className="topology-node">
          <rect x="494" y="52" width="220" height="122" rx="14" fill="rgba(0,0,0,0.78)" stroke="rgba(255,255,255,0.72)" />
          <circle cx="526" cy="84" r="8" fill="#6ee7b7" filter="url(#softGlow)" />
          <text x="548" y="93" fill="#ffffff" fontSize="26" fontWeight="800">Node 2</text>
          <text x="526" y="132" fill="rgba(255,255,255,0.45)" fontSize="17" letterSpacing="6">SECONDARY</text>
          <text x="526" y="158" fill="#c7f9e8" fontSize="17">replica alive</text>
        </g>

        <g className="topology-node">
          <rect x="274" y="340" width="220" height="104" rx="14" fill="rgba(0,0,0,0.82)" stroke="rgba(255,255,255,0.72)" />
          <circle cx="306" cy="374" r="8" fill="#6ee7b7" filter="url(#softGlow)" />
          <text x="328" y="383" fill="#ffffff" fontSize="26" fontWeight="800">Node 3</text>
          <text x="306" y="421" fill="rgba(255,255,255,0.45)" fontSize="17" letterSpacing="6">SECONDARY</text>
        </g>
      </svg>
    </motion.div>
  );
}

function CinematicIntro({ onFinish }) {
  const [isLeaving, setIsLeaving] = useState(false);
  const finishTimeoutRef = useRef(null);

  const closeIntro = useCallback(() => {
    setIsLeaving((current) => {
      if (!current) {
        finishTimeoutRef.current = window.setTimeout(onFinish, 650);
      }

      return true;
    });
  }, [onFinish]);

  useEffect(() => {
    return () => {
      window.clearTimeout(finishTimeoutRef.current);
    };
  }, []);

  return (
    <AnimatePresence>
      {!isLeaving ? (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.025, filter: "blur(10px)" }}
          transition={{ duration: 0.65, ease: "easeInOut" }}
          className="cinematic-backdrop cinematic-viewport fixed inset-0 z-[90] flex overflow-hidden text-white"
        >
          <div className="cinematic-grid absolute inset-0 opacity-70" />
          <div className="cinematic-scanline absolute inset-x-0 top-0 h-32" />
          <div className="absolute inset-x-0 top-0 z-[1] h-8 bg-black sm:h-10" />
          <div className="absolute inset-x-0 bottom-0 z-[1] h-8 bg-black sm:h-10" />
          <div className="absolute left-0 top-1/2 h-px w-full bg-gradient-to-r from-transparent via-teal-300/25 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-black via-black/70 to-transparent" />

          <button
            type="button"
            onClick={closeIntro}
            className="absolute right-4 top-12 z-20 hidden min-h-10 items-center gap-2 rounded-lg border border-white/15 bg-white/[0.08] px-3 text-sm font-semibold text-white/70 backdrop-blur-xl transition hover:border-teal-300/40 hover:bg-teal-300/10 hover:text-white sm:right-6 sm:top-14 sm:inline-flex"
            aria-label="Start dashboard"
          >
            <Play size={16} />
            Start
          </button>

          <div className="absolute left-5 top-12 z-20 hidden text-[10px] font-semibold uppercase tracking-[0.28em] text-white/35 sm:block">
            Distributed databases project
          </div>

          <div className="absolute bottom-12 right-5 z-20 hidden text-[10px] font-semibold uppercase tracking-[0.28em] text-white/35 sm:block">
            MongoDB replica set demo
          </div>

          <div className="cinematic-shell relative z-10 mx-auto grid h-full w-full max-w-[1800px] grid-cols-1 items-center gap-5 px-4 pb-10 pt-14 sm:px-6 sm:pb-12 sm:pt-16 lg:grid-cols-[minmax(0,0.85fr),minmax(440px,1fr)] lg:gap-8 xl:grid-cols-[minmax(0,0.9fr),minmax(620px,1.1fr)] xl:gap-12">
            <div className="cinematic-copy max-w-3xl">
              <motion.h1
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9, delay: 0.45 }}
                className="cinematic-title max-w-4xl text-3xl font-black leading-[1.02] text-white sm:text-5xl lg:text-6xl xl:text-7xl"
              >
                Distributed Inventory Management Dashboard
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 22 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.95 }}
                className="cinematic-subtitle mt-4 max-w-2xl text-sm leading-6 text-white/62 sm:text-base lg:text-lg lg:leading-7"
              >
                MongoDB replica set. Live CRUD operations. Failover-ready inventory control.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 1.12 }}
                className="cinematic-supervisor mt-5 inline-flex max-w-full items-center gap-3 rounded-lg border border-emerald-300/24 bg-emerald-300/10 px-4 py-3 shadow-[0_0_34px_rgba(16,185,129,0.12)] backdrop-blur-xl"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.06] text-emerald-100">
                  <UserCheck size={19} />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/42">Supervised by</p>
                  <p className="truncate text-lg font-semibold text-white">{supervisorName}</p>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 1.32 }}
                className="cinematic-primary-action mt-5"
              >
                <button
                  type="button"
                  onClick={closeIntro}
                  className="cinematic-start-button inline-flex min-h-12 items-center justify-center gap-3 rounded-lg border border-emerald-200/50 bg-emerald-300 px-6 text-sm font-black uppercase tracking-[0.18em] text-black shadow-[0_0_40px_rgba(110,231,183,0.32)] transition hover:-translate-y-0.5 hover:bg-white hover:shadow-[0_0_58px_rgba(110,231,183,0.52)]"
                >
                  <Play size={18} />
                  Start Dashboard
                </button>
              </motion.div>

              <div className="cinematic-status-grid mt-5 grid grid-cols-3 gap-2 sm:gap-3">
                {bootSteps.map((step, index) => {
                  const Icon = step.icon;

                  return (
                    <motion.div
                      key={step.label}
                      initial={{ opacity: 0, y: 18 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.55, delay: 1.25 + index * 0.18 }}
                      className="cinematic-status-card rounded-lg border border-white/12 bg-white/[0.06] p-3 backdrop-blur-xl sm:p-4"
                    >
                      <div className="cinematic-status-icon mb-3 flex h-9 w-9 items-center justify-center rounded-lg border border-emerald-300/25 bg-emerald-300/10 text-emerald-100 sm:mb-4 sm:h-10 sm:w-10">
                        <Icon size={19} />
                      </div>
                      <p className="cinematic-status-label text-[10px] uppercase tracking-[0.14em] text-white/42 sm:text-xs sm:tracking-[0.18em]">{step.label}</p>
                      <p className="cinematic-status-value mt-1 text-base font-semibold text-white sm:text-xl">{step.value}</p>
                    </motion.div>
                  );
                })}
              </div>
            </div>

            <ReplicaHologram />
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

export default CinematicIntro;
