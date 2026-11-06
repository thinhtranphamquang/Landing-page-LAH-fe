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
    quantity:Math.min(99,item.quantity), shipsOn:typeof item.shipsOn === 'string' ? item.shipsOn : '',
    availabilityNote:typeof item.availabilityNote === 'string' ? item.availabilityNote : '',
  }));
}
