export function createNewsletterApi(apiClient) {
  return async function subscribeNewsletter(fields) {
    try {
      const response = await apiClient.post('/newsletter', {
        firstName: fields.firstName.trim(), lastName: fields.lastName.trim(),
        email: fields.email.trim(), country: fields.country,
      });
      if (response.data?.accepted !== true) throw new Error('Invalid signup response');
      return { ok: true, source: 'api', message: 'Request received. If your address needs confirmation, a link will arrive shortly. Please check your inbox and spam folder.' };
    } catch (error) {
      const status = error.response?.status;
      return { ok: false, source: 'error', message: status === 429 ? 'Too many attempts. Please wait a minute and try again.' : status === 400 ? 'Please check your name, email and country, then try again.' : 'Signup is temporarily unavailable. Please try again. Your signup has not been confirmed.' };
    }
  };
}

export function createNewsletterActions(apiClient) {
  return async function applyNewsletterAction(action, token) {
    if (!['confirm', 'unsubscribe'].includes(action) || typeof token !== 'string' || !token || token.length > 512) {
      return { ok: false, message: 'This link is invalid or has expired.' };
    }
    try {
      const response = await apiClient.post(`/newsletter/${action}`, { token });
      const expected = action === 'confirm' ? 'Active' : 'Unsubscribed';
      if (response.data?.success !== true || response.data?.status !== expected) throw new Error('Invalid newsletter response');
      return { ok: true, message: action === 'confirm' ? 'Your subscription is confirmed. You can now receive LAH news by email.' : 'You have unsubscribed. You will no longer receive LAH newsletters.' };
    } catch (error) {
      return { ok: false, message: error.response?.status === 400 ? 'This link is invalid or has expired. For confirmation, please return to the signup form to request a new link.' : error.response?.status === 429 ? 'Too many attempts. Please wait a minute and try again.' : 'We could not update your subscription. Please try again.' };
    }
  };
}
