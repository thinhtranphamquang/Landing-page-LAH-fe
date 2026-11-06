import apiClient from '../utils/apiClient';
import { createNewsletterApi, createNewsletterActions } from './newsletterApiCore';
export const subscribeNewsletter = createNewsletterApi(apiClient);
export const applyNewsletterAction = createNewsletterActions(apiClient);
