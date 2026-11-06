export function formatPrice(value) {
  const number = Number(value);
  if (value == null || !Number.isSafeInteger(number) || number < 0) return '—';
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(number);
}
