export function createNewsletterApi(apiClient) {
  return async function subscribeNewsletter(fields) {
    try {
      const response = await apiClient.post('/newsletter', {
        firstName: fields.firstName.trim(), lastName: fields.lastName.trim(),
        email: fields.email.trim(), country: fields.country,
      });
      if (response.data?.accepted !== true) throw new Error('Invalid signup response');
      return { ok: true, source: 'api', message: 'Your signup request has been received. Email updates are not yet enabled.' };
    } catch (error) {
      const status = error.response?.status;
      return { ok: false, source: 'error', message: status === 429 ? 'Too many attempts. Please wait a minute and try again.' : status === 400 ? 'Please check your name, email and country, then try again.' : 'Signup is temporarily unavailable. Please try again. Your signup has not been confirmed.' };
    }
  };
}
