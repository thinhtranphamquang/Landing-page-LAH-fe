import { createPagination, transformCategory, transformProduct } from "./transformers.js";

export function createStoreApi(apiClient) {
  // Images uploaded from Admin are stored as API paths; serve them from the API host, not the site.
  const product = (row) => {
    const item = transformProduct(row);
    return item.imageUrl.startsWith("/api/media/")
      ? { ...item, imageUrl: new URL(item.imageUrl, apiClient.defaults?.baseURL || "http://localhost:3001/api").href } : item;
  };
  const getProducts = async ({ category, page = 1, pageSize = 6 } = {}) => {
    try {
      const { data } = await apiClient.get("/products", { params: { category } });
      if (!Array.isArray(data)) throw new Error("Invalid products response");
      const items = data.map(product);
      return { items: items.slice((page - 1) * pageSize, page * pageSize),
        pagination: createPagination(items, page, pageSize), source: "api", error: null };
    } catch (error) {
      return { items: [], pagination: createPagination([], page, pageSize), source: "error", error };
    }
  };
  const getProductById = async (id) => {
    try {
      const { data } = await apiClient.get(`/products/${encodeURIComponent(id)}`);
      if (!data?.product_id) throw new Error("Invalid product response");
      return { product: product(data), source: "api", error: null };
    } catch (error) {
      return { product: null, source: error.response?.status === 404 ? "not-found" : "error", error };
    }
  };
  const getCategories = async () => {
    try {
      const { data } = await apiClient.get("/categories");
      if (!Array.isArray(data)) throw new Error("Invalid categories response");
      return { categories: data.map(transformCategory), source: "api", error: null };
    } catch (error) { return { categories: [], source: "error", error }; }
  };
  return { getProducts, getProductById, getCategories };
}
