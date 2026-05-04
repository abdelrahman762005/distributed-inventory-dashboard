const API_BASE_URL = import.meta.env.VITE_API_URL || "";

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...options.headers
    },
    ...options
  });

  const text = await response.text();
  const data = text ? JSON.parse(text) : null;

  if (!response.ok) {
    const message = data?.message || "Request failed";
    const errors = data?.errors?.length ? `: ${data.errors.join(", ")}` : "";
    throw new Error(`${message}${errors}`);
  }

  return data;
}

export function getProducts() {
  return request("/products");
}

export function createProduct(product) {
  return request("/products", {
    method: "POST",
    body: JSON.stringify(product)
  });
}

export function updateProduct(id, product) {
  return request(`/products/${id}`, {
    method: "PUT",
    body: JSON.stringify(product)
  });
}

export function deleteProduct(id) {
  return request(`/products/${id}`, {
    method: "DELETE"
  });
}

export function getStats() {
  return request("/stats");
}

export function getDbStatus() {
  return request("/db-status");
}

export function getReplicaProductCheck(productName) {
  return request(`/replica-product-check?productName=${encodeURIComponent(productName)}`);
}

export function seedProducts() {
  return request("/seed", {
    method: "POST"
  });
}
