import { createPagination, transformNewsItem, transformMusicItem, transformVideoItem, transformTourShow } from "./transformers.js";

export function createContentApi(client) {
  // Share only pending reads. Completed/error responses must not hide CMS edits
  // or poison Retry, and each section still applies its own pagination.
  const pending = new Map();
  const read = endpoint => {
    if (!pending.has(endpoint)) {
      const request = Promise.resolve().then(() => client.get(endpoint))
        .finally(() => pending.delete(endpoint));
      pending.set(endpoint, request);
    }
    return pending.get(endpoint);
  };
  const collection = async (endpoint, transform, { page = 1, pageSize = 6 } = {}) => {
    try {
      const { data } = await read(endpoint);
      if (!Array.isArray(data)) throw new Error("Invalid content response");
      const all = data.filter(item => item.status === "Published").map(transform).map(item => ({
        ...item,
        imageUrl: item.imageUrl?.startsWith("/api/media/")
          ? new URL(item.imageUrl, client.defaults?.baseURL || "http://localhost:3001/api").href : item.imageUrl,
        ...(item.teaserUrl?.startsWith("/api/video-media/") ? {
          teaserUrl: new URL(item.teaserUrl, client.defaults?.baseURL || "http://localhost:3001/api").href,
        } : {}),
      }));
      return { items: all.slice((page - 1) * pageSize, page * pageSize), pagination: createPagination(all, page, pageSize), source: "api", error: null };
    } catch (error) {
      return { items: [], pagination: createPagination([], page, pageSize), source: "error", error };
    }
  };
  const getNews = options => collection("/news", transformNewsItem, options);
  const getMusic = options => collection("/music", transformMusicItem, options);
  const getVideos = options => collection("/videos", transformVideoItem, options);
  const getFeaturedVideo = async () => {
    const result = await getVideos({ pageSize: 10000 });
    return { video: result.items.find(item => item.label === "NEW VIDEO") || result.items.find(item => item.label === "FEATURED") || result.items[0] || null, source: result.source, error: result.error };
  };
  const getNewsCarousel = async () => {
    const results = await Promise.all([getNews({ pageSize: 10 }), getMusic({ pageSize: 10 }), getVideos({ pageSize: 10 })]);
    const failed = results.find(result => result.error);
    if (failed) return { items: [], source: "error", error: failed.error };
    const items = results.flatMap((result, index) => result.items.map(item => ({
      ...item, id: `${["news", "music", "video"][index]}-${item.id}`, type: ["NEWS", "MUSIC", "VIDEO"][index],
      viewMoreUrl: index === 1 ? item.youtubeUrl : item.url,
      videoUrl: index === 2 ? item.url : undefined,
    }))).sort((a, b) => String(b.date || "").localeCompare(String(a.date || ""))).slice(0, 10);
    return { items, source: "api", error: null };
  };
  return { getNews, getMusic, getVideos, getFeaturedVideo, getNewsCarousel, getTourShows: options => collection("/tour", transformTourShow, options) };
}
