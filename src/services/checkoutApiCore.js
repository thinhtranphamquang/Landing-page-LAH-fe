const MESSAGES = {
  CHECKOUT_NOT_READY: 'Checkout is not open yet. No payment or order has been created.',
  PHYSICAL_NOT_SUPPORTED: 'Only digital products can be bought online right now. Remove physical items to continue.',
  FREE_ORDER_NOT_SUPPORTED: 'This order has no amount to pay.',
  CART_CHANGED: 'Some items are no longer available. Return to your cart and remove them.',
  QR_UNAVAILABLE: 'Could not create the QR payment. No money was taken. Please try again.',
  ORDER_IN_PROGRESS: 'Your order is being created. Please wait a moment and try again.',
  INVALID_CHECKOUT: 'Please check your details and try again.',
  PAYMENT_METHOD_UNAVAILABLE: 'This payment method is not available right now. Please choose another payment method.',
  NETWORK: 'Could not reach the store. Check your connection and try again. No money was taken.',
};
export const PAYMENT_METHODS = ['VIETQR', 'SEPAY'];
export const ORDER_STATUSES = ['PENDING_PAYMENT', 'PAYMENT_INIT_FAILED', 'EXPIRED', 'PAID', 'FULFILLED', 'NEEDS_REVIEW', 'REFUNDED', 'CANCELLED'];

function validOrder(o) {
  return o && typeof o.orderId === 'string' && /^LAH[0-9A-Z]{10}$/.test(o.orderCode) && Number.isSafeInteger(o.amount) && o.amount > 0 &&
    o.currency === 'VND' && typeof o.qrCode === 'string' && o.qrCode.length > 0 && typeof o.transferContent === 'string' &&
    o.bank && typeof o.bank.bankAccount === 'string' && !Number.isNaN(Date.parse(o.expiresAt)) &&
    (o.paymentMethod === undefined || PAYMENT_METHODS.includes(o.paymentMethod));
}

export function createCheckoutApi(apiClient) {
  // Uploaded product images come back as API-relative paths; the site lives on another origin.
  const quoteItem = item => typeof item?.imageUrl === 'string' && item.imageUrl.startsWith('/api/media/')
    ? { ...item, imageUrl: new URL(item.imageUrl, apiClient.defaults?.baseURL || 'http://localhost:3001/api').href } : item;
  const quoteCheckout = async (items) => {
    try {
      const { data } = await apiClient.post('/checkout/quote', { items: items.map(item => ({ productId: item.id, quantity: item.quantity })) });
      if (data?.currency !== 'VND' || !Array.isArray(data.items) || typeof data.checkoutAvailable !== 'boolean') throw new Error('Invalid quote');
      const paymentMethods = Array.isArray(data.paymentMethods) ? data.paymentMethods.filter(m => PAYMENT_METHODS.includes(m?.id) && typeof m.label === 'string').map(m => ({ id: m.id, label: m.id === 'SEPAY' ? 'SePay' : 'VietQR' })) : [];
      return { ok: true, quote: { ...data, items: data.items.map(quoteItem), paymentMethods } };
    } catch (error) {
      return { ok: false, message: error.response?.data?.code === 'CART_CHANGED' ? 'Some items are no longer available. Return to your cart and remove them.' : 'Unable to check the latest prices and availability. Please retry.', unavailableIds: error.response?.data?.unavailableIds || [] };
    }
  };

  // Prices are never sent: the server recomputes the order from item IDs and quantities.
  const submitCheckout = async ({ items, customer, idempotencyKey, paymentMethod }) => {
    const phone = typeof customer.phone === 'string' ? customer.phone.trim() : '';
    try {
      const { data } = await apiClient.post('/checkout', {
        items: items.map(item => ({ productId: item.id, quantity: item.quantity })),
        // Phone is optional: only sent when the buyer typed one.
        customer: { email: customer.email.trim(), fullName: customer.fullName.trim(), ...(phone ? { phone } : {}) }, acceptTerms: true,
        ...(paymentMethod ? { paymentMethod } : {}),
      }, { headers: { 'Idempotency-Key': idempotencyKey } });
      if (!validOrder(data)) return { ok: false, code: 'INVALID_RESPONSE', message: MESSAGES.QR_UNAVAILABLE };
      return { ok: true, order: { ...data, paymentMethod: data.paymentMethod ?? 'VIETQR' } };
    } catch (error) {
      const code = error.response ? error.response.data?.code || 'UNKNOWN' : 'NETWORK';
      return { ok: false, code, message: MESSAGES[code] || MESSAGES.QR_UNAVAILABLE, unavailableIds: error.response?.data?.unavailableIds || [] };
    }
  };

  const getOrderStatus = async (orderId, token) => {
    try {
      const { data } = await apiClient.get(`/checkout/orders/${encodeURIComponent(orderId)}`, { params: { token } });
      if (!ORDER_STATUSES.includes(data?.status)) return { ok: false, code: 'INVALID_RESPONSE' };
      return { ok: true, status: data.status, expiresAt: data.expiresAt, paidAt: data.paidAt };
    } catch (error) {
      return { ok: false, code: error.response?.status === 404 ? 'ORDER_NOT_FOUND' : 'NETWORK' };
    }
  };

  return { quoteCheckout, submitCheckout, getOrderStatus };
}
