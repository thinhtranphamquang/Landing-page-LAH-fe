export function createCheckoutApi(apiClient) {
  const quoteCheckout = async (items) => {
    try {
      const { data } = await apiClient.post('/checkout/quote', { items: items.map(item => ({ productId: item.id, quantity: item.quantity })) });
      if (data?.currency !== 'VND' || !Array.isArray(data.items) || typeof data.checkoutAvailable !== 'boolean') throw new Error('Invalid quote');
      return { ok: true, quote: data };
    } catch (error) {
      return { ok: false, message: error.response?.data?.code === 'CART_CHANGED' ? 'Some items are no longer available. Return to your cart and remove them.' : 'Unable to check the latest prices and availability. Please retry.', unavailableIds: error.response?.data?.unavailableIds || [] };
    }
  };
  const submitCheckout = async () => ({ ok: false, source: 'error', message: 'Checkout is not open yet. No payment or order has been created.' });
  return { quoteCheckout, submitCheckout };
}
