import apiClient from "../utils/apiClient";
import { createContentApi } from "./contentApiCore.js";
export const { getNews, getMusic, getVideos, getFeaturedVideo, getNewsCarousel, getTourShows } = createContentApi(apiClient);
