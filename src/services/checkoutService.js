import apiClient from "../utils/apiClient";
import { createCheckoutApi } from "./checkoutApiCore";
export const { quoteCheckout, submitCheckout, getOrderStatus } = createCheckoutApi(apiClient);
