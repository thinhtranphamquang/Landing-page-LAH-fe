import apiClient from "../utils/apiClient";
import { storeCategories, storeProducts } from "../utils/storeData";
import { createPagination, transformCategory, transformProduct } from "./transformers";

function paginate(items, page, pageSize) {
  const start = (page - 1) * pageSize;
  return items.slice(start, start + pageSize);
}

function normalizeProductResponse(data, page, pageSize) {
  const rawItems = Array.isArray(data) ? data : data.items ?? data.products ?? [];
  const items = rawItems.map(transformProduct);

  return {
    items,
    pagination: createPagination(items, page, pageSize, data.pagination),
  };
}

function dedupeCategories(categories) {
  return categories.reduce((uniqueCategories, category) => {
    if (!category.id || uniqueCategories.some((item) => item.id === category.id)) {
      return uniqueCategories;
    }
    return [...uniqueCategories, category];
  }, []);
}

export const getProducts = async ({ category, page = 1, pageSize = 6 } = {}) => {
  try {
    const response = await apiClient.get("/products", {
      params: {
        category,
        page,
        pageSize,
      },
    });

    const normalized = normalizeProductResponse(response.data, page, pageSize);
    const items = Array.isArray(response.data) ? paginate(normalized.items, page, pageSize) : normalized.items;
    return {
      ...normalized,
      items,
      source: "api",
      error: null,
    };
  } catch (error) {
    const fallbackItems = storeProducts
      .map(transformProduct)
      .filter((product) => !category || product.category === category);

    return {
      items: paginate(fallbackItems, page, pageSize),
      pagination: createPagination(fallbackItems, page, pageSize),
      source: "fallback",
      error,
    };
  }
};

export const getProductById = async (productId) => {
  try {
    const response = await apiClient.get(`/products/${productId}`);
    return {
      product: transformProduct(response.data),
      source: "api",
      error: null,
    };
  } catch (error) {
    return {
      product: storeProducts.map(transformProduct).find((item) => item.id === productId) ?? null,
      source: "fallback",
      error,
    };
  }
};

export const getCategories = async () => {
  try {
    const response = await apiClient.get("/categories");
    return {
      categories: dedupeCategories(response.data.map(transformCategory)),
      source: "api",
      error: null,
    };
  } catch (error) {
    return {
      categories: storeCategories.map(transformCategory),
      source: "fallback",
      error,
    };
  }
};
