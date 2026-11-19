import '../styles/newsletter-action.css';
import React, { useRef, useState } from 'react';
import { applyNewsletterAction } from '../services/newsletterService';

export function NewsletterActionPage({ action }) {
  // Fragment keeps the bearer token out of HTTP URLs/referrers. GET/render never changes consent.
  const [token] = useState(() => new URLSearchParams(window.location.hash.slice(1)).get('token') || '');
  const [state, setState] = useState({ busy: false, done: false, message: '' });
  const inFlight = useRef(false);
  const confirm = action === 'confirm';
  const heading = state.done
    ? (confirm ? 'Subscription confirmed' : 'You have unsubscribed')
    : (confirm ? 'Confirm your subscription' : 'Unsubscribe from LAH news');
  async function submit(event) {
    event.preventDefault();
    if (inFlight.current || state.done || !token) return;
    inFlight.current = true;
    setState({ busy: true, done: false, message: '' });
    const result = await applyNewsletterAction(action, token);
    inFlight.current = false;
    setState({ busy: false, done: result.ok, message: result.message });
    if (result.ok) window.history.replaceState(null, '', window.location.pathname);
  }
  return <main className="newsletter-action-page">
    <section className="newsletter-action-card" aria-labelledby="newsletter-action-title">
      <a href="/" className="newsletter-action-brand" aria-label="LAH home">LAH</a>
      <p className="card-kicker">Newsletter</p>
      <h1 id="newsletter-action-title">{heading}</h1>
      {!state.done && <p>{confirm ? 'Select the button below to confirm that you want LAH releases and updates by email.' : 'Select the button below to stop receiving LAH newsletters. You do not need to sign in.'}</p>}
      {!token && <p role="alert">This link is missing its confirmation details. Please open the full link from your email.</p>}
      {state.message && <p role={state.done ? 'status' : 'alert'}>{state.message}</p>}
      {!state.done && <form onSubmit={submit}>
        <button className="action-button" type="submit" disabled={!token || state.busy}>
          {state.busy ? 'Please wait…' : confirm ? 'Confirm subscription' : 'Unsubscribe'}
        </button>
      </form>}
      <a href="/#newsletter">Back to LAH</a>
    </section>
  </main>;
}
