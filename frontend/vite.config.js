import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

function basicAuth() {
  const username = process.env.BASIC_AUTH_USER || "user";
  const password = process.env.BASIC_AUTH_PASSWORD || "user";
  const expectedHeader = `Basic ${Buffer.from(`${username}:${password}`).toString("base64")}`;

  return {
    name: "basic-auth",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (req.headers.authorization === expectedHeader) {
          return next();
        }

        res.statusCode = 401;
        res.setHeader("WWW-Authenticate", 'Basic realm="Inventory Dashboard"');
        res.end("Authentication required");
      });
    }
  };
}

export default defineConfig({
  plugins: [process.env.BASIC_AUTH === "true" ? basicAuth() : null, react()].filter(Boolean),
  server: {
    host: "127.0.0.1",
    port: 5173,
    strictPort: false,
    allowedHosts: true,
    proxy: {
      "/products": "http://127.0.0.1:5000",
      "/stats": "http://127.0.0.1:5000",
      "/db-status": "http://127.0.0.1:5000",
      "/replica-product-check": "http://127.0.0.1:5000",
      "/seed": "http://127.0.0.1:5000"
    }
  }
});
