// Bring a stored cart in line with the server quote. Products deleted or sold
// out in Admin come back as unavailableIds and are dropped; the rest take the
// current title, type, price and image. Digital lines have quantity one. Any other failure
// (network, server) leaves the cart unchanged.
export function reconcileCart(items, quoteResult) {
  if (!quoteResult) return { items, removed: [] };
  if (!quoteResult.ok) {
    const gone = new Set(Array.isArray(quoteResult.unavailableIds) ? quoteResult.unavailableIds : []);
    if (!gone.size) return { items, removed: [] };
    return { items: items.filter(item => !gone.has(item.id)), removed: items.filter(item => gone.has(item.id)) };
  }
  const fresh = new Map((quoteResult.quote?.items || []).map(item => [item.id, item]));
  return {
    items: items.map(item => {
      const latest = fresh.get(item.id);
      if (!latest) return item;
      const deliveryType = ['DIGITAL', 'PHYSICAL'].includes(latest.deliveryType) ? latest.deliveryType : item.deliveryType;
      return {
        ...item,
        title: typeof latest.title === 'string' ? latest.title : item.title,
        type: typeof latest.type === 'string' ? latest.type : item.type,
        price: Number.isSafeInteger(latest.price) && latest.price >= 0 ? latest.price : item.price,
        imageUrl: typeof latest.imageUrl === 'string' && latest.imageUrl ? latest.imageUrl : item.imageUrl,
        deliveryType,
        quantity: deliveryType === 'DIGITAL' ? 1 : item.quantity,
      };
    }),
    removed: [],
  };
}

// Retain IDs/quantities from legacy carts; cached display prices never authorize payment.
export function sanitizeCart(value) {
  if (!Array.isArray(value)) return [];
  const seen = new Set();
  return value.filter(item => {
    if (!item || !/^[a-z0-9-]{1,100}$/.test(item.id || '') || !Number.isInteger(item.quantity) || item.quantity < 1 || seen.has(item.id)) return false;
    seen.add(item.id); return true;
  }).slice(0,20).map(item => ({
    id:item.id, title:typeof item.title === 'string' ? item.title : '', type:typeof item.type === 'string' ? item.type : '',
    price:item.price != null && item.price !== "" && Number.isSafeInteger(Number(item.price)) && Number(item.price)>=0 ? Number(item.price) : null,
    imageUrl:typeof item.imageUrl === 'string' ? item.imageUrl : '',
    deliveryType:['DIGITAL','PHYSICAL'].includes(item.deliveryType) ? item.deliveryType : null,
    quantity:item.deliveryType === 'DIGITAL' ? 1 : Math.min(99,item.quantity), shipsOn:typeof item.shipsOn === 'string' ? item.shipsOn : '',
    availabilityNote:typeof item.availabilityNote === 'string' ? item.availabilityNote : '',
  }));
}
