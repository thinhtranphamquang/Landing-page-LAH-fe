const MUSIC_CATEGORIES = ["ALL", "ALBUM", "SINGLE & EP", "COMPILATION", "MOVIE", "OTHER"];

export function formatApiDate(value) {
  if (!value) return "";
  if (/^\d{4}\.\d{2}\.\d{2}$/.test(value)) return value;
  if (/^\d{4}-\d{2}-\d{2}/.test(value)) return value.slice(0, 10).replaceAll("-", ".");

  const parsedDate = new Date(value);
  if (Number.isNaN(parsedDate.getTime())) return value;

  const year = parsedDate.getFullYear();
  const month = String(parsedDate.getMonth() + 1).padStart(2, "0");
  const day = String(parsedDate.getDate()).padStart(2, "0");
  return `${year}.${month}.${day}`;
}

export function toBackendDate(value) {
  if (!value) return "";
  return value.replaceAll(".", "-");
}

export function normalizeMusicCategory(value) {
  const normalized = String(value || "OTHER").trim().toUpperCase();
  return MUSIC_CATEGORIES.includes(normalized) ? normalized : "OTHER";
}

export function normalizeProductStatus(value) {
  const status = String(value || "AVAILABLE").toUpperCase().replaceAll("_", "-");
  if (status === "PRE-ORDER" || status === "PRE_ORDER") return "PRE-ORDER";
  if (status === "SOLD-OUT" || status === "SOLD_OUT") return "SOLD OUT";
  return status;
}

export function formatProductTypeLabel(type, product = {}) {
  const normalizedType = String(type || "").toUpperCase();
  if (normalizedType === "DIGITAL") return "[Digital]";
  if (normalizedType === "VINYL") return "[VINYL]";
  if (normalizedType === "CD" || /limited/i.test(product.availability_note || product.availabilityNote || "")) {
    return "[Limited Edition / 初回盤]";
  }
  return normalizedType ? `[${normalizedType}]` : "[Product]";
}

export function transformCategory(category) {
  return {
    id: category.category_id ?? category.id,
    label: category.label ?? category.category_label ?? category.categoryLabel ?? String(category.category_id ?? category.id ?? "").toUpperCase(),
  };
}

export function transformProduct(product) {
  const id = product.product_id ?? product.id;
  const type = product.type ?? "";
  const price = Number(product.price ?? 0);

  return {
    id,
    category: product.category_id ?? product.category ?? "music",
    categoryLabel: product.category_label ?? product.categoryLabel ?? "",
    title: product.title ?? "",
    type,
    deliveryType: product.delivery_type ?? product.deliveryType ?? null,
    currency: "VND",
    typeLabel: product.typeLabel ?? formatProductTypeLabel(type, product),
    price,
    status: normalizeProductStatus(product.status),
    shipsOn: product.ships_on ?? product.shipsOn ?? "",
    imageUrl: product.image_url ?? product.imageUrl ?? "",
    availabilityNote: product.availability_note ?? product.availabilityNote ?? "",
    description: Array.isArray(product.description) ? product.description : [product.description].filter(Boolean),
    href: product.href ?? `/store/product/${id}`,
    createdAt: product.created_at ?? product.createdAt,
    updatedAt: product.updated_at ?? product.updatedAt,
  };
}

export function transformNewsItem(item) {
  return {
    id: item.id ?? item.news_id ?? item.slug ?? `${item.date}-${item.title}`,
    title: item.title ?? item.headline ?? "",
    date: formatApiDate(item.date ?? item.published_at ?? item.created_at),
    url: item.url ?? item.href ?? "",
    imageUrl: item.imageUrl ?? item.image_url ?? "",
    source: item.source ?? "Official",
    summary: item.summary ?? "",
    status: item.status ?? "Published",
  };
}

export function transformMusicItem(item) {
  const releaseType = normalizeMusicCategory(item.releaseType ?? item.release_type ?? item.type);
  return {
    id: item.id ?? item.music_id ?? item.slug ?? `${item.title}-${item.date}`,
    title: item.title ?? "",
    type: item.type ?? releaseType,
    releaseType,
    year: item.year ?? "",
    date: formatApiDate(item.date ?? item.release_date ?? item.created_at),
    imageUrl: item.image_url ?? item.imageUrl ?? "",
    streamUrl: item.stream_url ?? item.streamUrl ?? item.url ?? "",
    shopUrl: item.shop_url ?? item.shopUrl ?? "",
    youtubeUrl: item.youtube_url ?? item.youtubeUrl ?? "",
    platform: item.platform ?? "",
  };
}

export function transformVideoItem(item) {
  return {
    id: item.id ?? item.video_id ?? item.slug ?? item.title,
    title: item.title ?? "",
    label: item.label ?? item.tag ?? "NEW VIDEO",
    imageUrl: item.image_url ?? item.imageUrl ?? "",
    teaserUrl: item.teaser_url ?? item.teaserUrl ?? "",
    teaserStartSeconds: item.teaserStartSeconds ?? null,
    teaserEndSeconds: item.teaserEndSeconds ?? null,
    date: formatApiDate(item.date ?? item.created_at),
    url: item.url ?? item.video_url ?? item.videoUrl ?? "#",
    status: item.status ?? "Published",
  };
}

export function transformTourShow(item) {
  return {
    id: item.id ?? item.tour_id ?? `${item.date}-${item.city}`,
    tourName: item.tourName ?? item.tour_name ?? "LAH Tour",
    city: item.city ?? "",
    venue: item.venue ?? "",
    date: formatApiDate(item.date ?? item.show_date),
    detailsLabel: item.detailsLabel ?? item.details_label ?? "Details",
    detailsUrl: item.detailsUrl ?? item.details_url ?? "#",
    status: item.status ?? "Upcoming",
  };
}

export function createPagination(items, page, pageSize, apiPagination = {}) {
  const total = apiPagination.total ?? items.length;
  const totalPages = apiPagination.totalPages ?? Math.max(1, Math.ceil(total / pageSize));
  return {
    page,
    pageSize,
    total,
    totalPages,
    hasMore: apiPagination.hasMore ?? page < totalPages,
  };
}
