import apiClient from "../utils/apiClient";

const CHECKOUT_QUEUE_KEY = "lah-checkout-pending";

export async function submitCheckout({ customer, items, paymentMethod, total }) {
  const payload = {
    customer,
    items: items.map((item) => ({
      productId: item.id,
      title: item.title,
      type: item.type,
      quantity: item.quantity,
      price: item.price,
      digitalDeliveryEmail: customer.email,
    })),
    paymentMethod,
    total,
    deliveryType: "DIGITAL_EMAIL",
  };

  try {
    const response = await apiClient.post("/checkout", payload);
    return {
      ok: true,
      source: "api",
      orderId: response.data?.orderId ?? response.data?.id,
      message: "Payment request received. Digital products will be sent to your email after successful payment.",
    };
  } catch (error) {
    const pendingEntry = {
      ...payload,
      createdAt: new Date().toISOString(),
    };
    const existing = JSON.parse(window.localStorage.getItem(CHECKOUT_QUEUE_KEY) || "[]");
    window.localStorage.setItem(CHECKOUT_QUEUE_KEY, JSON.stringify([pendingEntry, ...existing]));

    return {
      ok: false,
      source: "fallback",
      error,
      message:
        "Checkout API is currently unavailable. Your checkout details were saved locally and payment should be retried.",
    };
  }
}
