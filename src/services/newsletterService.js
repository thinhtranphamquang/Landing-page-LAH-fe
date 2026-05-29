import apiClient from "../utils/apiClient";

const NEWSLETTER_QUEUE_KEY = "lah-newsletter-pending";

export async function subscribeNewsletter(fields) {
  const payload = {
    firstName: fields.firstName.trim(),
    lastName: fields.lastName.trim(),
    email: fields.email.trim(),
    country: fields.country,
  };

  const verificationDeadline = Date.now() + 24 * 60 * 60 * 1000;

  try {
    const response = await apiClient.post("/newsletter", payload);
    return {
      ok: true,
      source: "api",
      verificationDeadline: response.data?.verificationDeadline ?? verificationDeadline,
      message: "Please check your inbox within 24 hours to verify your email address.",
    };
  } catch (error) {
    const pendingEntry = {
      ...payload,
      verificationDeadline,
      createdAt: new Date().toISOString(),
    };
    const existing = JSON.parse(window.localStorage.getItem(NEWSLETTER_QUEUE_KEY) || "[]");
    window.localStorage.setItem(NEWSLETTER_QUEUE_KEY, JSON.stringify([pendingEntry, ...existing]));

    return {
      ok: false,
      source: "fallback",
      verificationDeadline,
      error,
      message:
        "Newsletter API is currently unavailable. Your request was saved locally and should be retried within 24 hours.",
    };
  }
}
