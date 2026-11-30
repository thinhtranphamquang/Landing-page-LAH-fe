import apiClient from "../utils/apiClient";
import { createStoreApi } from "./storeApiCore.js";
export const { getProducts, getProductById, getCategories, getActiveCategories } = createStoreApi(apiClient);
