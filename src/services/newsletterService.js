import apiClient from '../utils/apiClient';
import { createNewsletterApi } from './newsletterApiCore';
export const subscribeNewsletter = createNewsletterApi(apiClient);
