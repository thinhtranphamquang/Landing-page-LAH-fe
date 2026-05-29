import apiClient from "../utils/apiClient";
import { musicItems, newsItems, videoItems } from "../utils/siteData";
import {
  createPagination,
  transformMusicItem,
  transformNewsItem,
  transformTourShow,
  transformVideoItem,
} from "./transformers";

const fallbackTourShows = [
  {
    id: "tour-1",
    tourName: "Pre: Prema Tour",
    city: "Ho Chi Minh City",
    venue: "LAH Studio Hall",
    date: "2026.07.18",
    detailsLabel: "Details",
    detailsUrl: "#",
    status: "Upcoming",
  },
  {
    id: "tour-2",
    tourName: "Pre: Prema Tour",
    city: "Singapore",
    venue: "Esplanade Annexe",
    date: "2026.08.02",
    detailsLabel: "Details",
    detailsUrl: "#",
    status: "Upcoming",
  },
];

function paginate(items, page, pageSize) {
  const start = (page - 1) * pageSize;
  return items.slice(start, start + pageSize);
}

function getItems(data, key) {
  if (Array.isArray(data)) return data;
  return data.items ?? data[key] ?? [];
}

async function fetchCollection(endpoint, key, transformer, fallbackItems, { page = 1, pageSize = 6, params = {} } = {}) {
  try {
    const response = await apiClient.get(endpoint, {
      params: {
        ...params,
        page,
        pageSize,
      },
    });
    const rawItems = getItems(response.data, key);
    const transformed = rawItems.map(transformer);
    const items = Array.isArray(response.data) ? paginate(transformed, page, pageSize) : transformed;

    return {
      items,
      pagination: createPagination(transformed, page, pageSize, response.data.pagination),
      source: "api",
      error: null,
    };
  } catch (error) {
    const transformed = fallbackItems.map(transformer);
    return {
      items: paginate(transformed, page, pageSize),
      pagination: createPagination(transformed, page, pageSize),
      source: "fallback",
      error,
    };
  }
}

export function getNews(options) {
  return fetchCollection("/news", "news", transformNewsItem, newsItems, options);
}

export function getMusic(options) {
  return fetchCollection("/music", "music", transformMusicItem, musicItems, options);
}

export async function getFeaturedVideo() {
  const response = await fetchCollection("/videos", "videos", transformVideoItem, videoItems, {
    page: 1,
    pageSize: 1,
    params: { featured: true },
  });

  return {
    video: response.items[0] ?? null,
    source: response.source,
    error: response.error,
  };
}

export function getTourShows(options) {
  return fetchCollection("/tour", "shows", transformTourShow, fallbackTourShows, options);
}
