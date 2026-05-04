import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { DatabaseZap, Loader2, RefreshCw, SearchCheck, TerminalSquare } from "lucide-react";
import { getReplicaProductCheck } from "../api";

const defaultProductName = "Report Demo Router";

function resultClass(result) {
  if (result === "Found") {
    return "border-teal-300/30 bg-teal-300/10 text-teal-100";
  }

  if (result === "Not Found") {
    return "border-rose-300/30 bg-rose-300/10 text-rose-100";
  }

  return "border-amber-300/30 bg-amber-300/10 text-amber-100";
}

function formatDate(value) {
  if (!value) {
    return "-";
  }

  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "short",
    timeStyle: "short"
  }).format(new Date(value));
}

function MongoVerification() {
  const [productName, setProductName] = useState(defaultProductName);
  const [verification, setVerification] = useState(null);
  const [isLoading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function loadVerification(name = productName) {
    const normalizedName = name.trim();

    if (!normalizedName) {
      setError("Product name is required");
      return;
    }

    try {
      setLoading(true);
      setError("");
      const response = await getReplicaProductCheck(normalizedName);
      setVerification(response);
    } catch (requestError) {
      setError(requestError.message || "Unable to verify replica nodes");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadVerification(defaultProductName);
  }, []);

  const nodes = verification?.nodes || [];
  const hasNodes = nodes.length > 0;

  return (
    <motion.section
      id="mongo-verification"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="glass-card overflow-hidden"
    >
      <div className="border-b border-white/10 p-6">
        <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <p className="flex items-center gap-2 text-sm font-medium text-teal-200">
              <DatabaseZap size={16} />
              MongoDB Direct Verification
            </p>
            <h2 className="mt-2 text-2xl font-semibold text-white">Replica Product Check</h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-white/52">
              Direct read from each MongoDB node for the selected product.
            </p>
          </div>

          <form
            className="flex w-full flex-col gap-3 sm:flex-row xl:max-w-2xl"
            onSubmit={(event) => {
              event.preventDefault();
              loadVerification();
            }}
          >
            <label className="sr-only" htmlFor="mongo-product-name">
              Mongo verification product name
            </label>
            <input
              id="mongo-product-name"
              className="field-input"
              value={productName}
              onChange={(event) => setProductName(event.target.value)}
              placeholder="Product name"
            />
            <button type="submit" disabled={isLoading} className="premium-button shrink-0">
              {isLoading ? <Loader2 className="animate-spin" size={18} /> : <SearchCheck size={18} />}
              Verify Replica Nodes
            </button>
          </form>
        </div>

        <div className="mt-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex min-h-12 items-center gap-3 rounded-lg border border-teal-300/20 bg-slate-950/50 px-4 py-3 font-mono text-sm text-emerald-100">
            <TerminalSquare size={18} className="shrink-0 text-teal-200" />
            <span className="break-all">
              {verification?.command || `db.products.findOne({ productName: "${productName}" })`}
            </span>
          </div>

          <button type="button" onClick={() => loadVerification()} disabled={isLoading} className="premium-button secondary">
            {isLoading ? <Loader2 className="animate-spin" size={18} /> : <RefreshCw size={18} />}
            Refresh Check
          </button>
        </div>

        {error ? <p className="mt-4 text-sm text-rose-200">{error}</p> : null}
      </div>

      <div>
        {hasNodes ? (
          <div className="divide-y divide-white/10 lg:hidden">
            {nodes.map((node) => (
              <article key={node.host} className="px-4 py-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="font-semibold text-white">{node.nodeName}</h3>
                    <p className="mt-1 break-all text-sm text-white/50">{node.host}</p>
                  </div>
                  <span className={`shrink-0 rounded-lg border px-3 py-1 text-xs font-semibold ${resultClass(node.result)}`}>
                    {node.result}
                  </span>
                </div>

                <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                  <div className="col-span-2">
                    <dt className="text-xs uppercase tracking-[0.14em] text-white/38">Product</dt>
                    <dd className="mt-1 break-words font-medium text-white/82">{node.productName || "-"}</dd>
                  </div>
                  <div>
                    <dt className="text-xs uppercase tracking-[0.14em] text-white/38">Qty</dt>
                    <dd className="mt-1 text-white/78">{node.quantity ?? "-"}</dd>
                  </div>
                  <div>
                    <dt className="text-xs uppercase tracking-[0.14em] text-white/38">Price</dt>
                    <dd className="mt-1 text-white/78">{node.price ?? "-"}</dd>
                  </div>
                  <div>
                    <dt className="text-xs uppercase tracking-[0.14em] text-white/38">Warehouse</dt>
                    <dd className="mt-1 break-words text-white/78">{node.warehouseLocation || "-"}</dd>
                  </div>
                  <div>
                    <dt className="text-xs uppercase tracking-[0.14em] text-white/38">Status</dt>
                    <dd className="mt-1 text-white/78">{node.status || "-"}</dd>
                  </div>
                </dl>

                <p className="mt-4 text-xs text-white/42">{formatDate(node.lastUpdated)}</p>
              </article>
            ))}
          </div>
        ) : null}

        {hasNodes ? (
          <div className="hidden overflow-x-auto lg:block">
            <table className="min-w-[1050px] w-full border-collapse text-left text-sm">
              <thead className="bg-white/[0.045] text-xs uppercase text-white/45">
                <tr>
                  <th className="px-5 py-4 font-semibold">Node</th>
                  <th className="px-5 py-4 font-semibold">Host</th>
                  <th className="px-5 py-4 font-semibold">Result</th>
                  <th className="px-5 py-4 font-semibold">Product</th>
                  <th className="px-5 py-4 font-semibold">Qty</th>
                  <th className="px-5 py-4 font-semibold">Price</th>
                  <th className="px-5 py-4 font-semibold">Warehouse</th>
                  <th className="px-5 py-4 font-semibold">Status</th>
                  <th className="px-5 py-4 font-semibold">Last Updated</th>
                </tr>
              </thead>
              <tbody>
                {nodes.map((node) => (
                  <tr key={node.host} className="border-t border-white/10 text-white/78">
                    <td className="px-5 py-4 font-medium text-white">{node.nodeName}</td>
                    <td className="px-5 py-4">{node.host}</td>
                    <td className="px-5 py-4">
                      <span className={`inline-flex rounded-lg border px-3 py-1 text-xs font-semibold ${resultClass(node.result)}`}>
                        {node.result}
                      </span>
                    </td>
                    <td className="px-5 py-4 font-medium text-white/80">{node.productName}</td>
                    <td className="px-5 py-4">{node.quantity}</td>
                    <td className="px-5 py-4">{node.price}</td>
                    <td className="px-5 py-4">{node.warehouseLocation}</td>
                    <td className="px-5 py-4">{node.status}</td>
                    <td className="px-5 py-4">{formatDate(node.lastUpdated)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}

        {!isLoading && !hasNodes ? (
          <div className="border-t border-white/10 px-6 py-8 text-center text-sm text-white/50">
            Waiting for replica verification data.
          </div>
        ) : null}
      </div>
    </motion.section>
  );
}

export default MongoVerification;
