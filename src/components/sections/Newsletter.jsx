import React from "react";
import { useNewsletterForm } from "../../hooks";
import { countries } from "../../utils";
import { SectionHeading } from "../elements";

export function Newsletter() {
  const { fields, status, handleChange, handleSubmit } = useNewsletterForm();

  return (
    <section id="newsletter" className="content-section newsletter-section" aria-label="Newsletter">
      <SectionHeading title="NEWSLETTER" />

      <div className="newsletter-panel">
        <div className="newsletter-copy">
          <p className="newsletter-eyebrow">Lee Anh Huy, in your inbox</p>
          <h3>Stay in<br />tune.</h3>
          <p className="generic-copy">
            New music, latest stories and updates.<br />
            A little closer to Lee Anh Huy.
          </p>
        </div>

        <form className="newsletter-form" onSubmit={handleSubmit} aria-label="Sign up for the newsletter" aria-describedby="newsletter-consent" aria-busy={status.submitting}>
          <div className="field-grid">
            <label>
              <span>First name</span>
              <input name="firstName" type="text" autoComplete="given-name" maxLength={100} value={fields.firstName} onChange={handleChange} required />
            </label>
            <label>
              <span>Last name</span>
              <input name="lastName" type="text" autoComplete="family-name" maxLength={100} value={fields.lastName} onChange={handleChange} required />
            </label>
          </div>

          <label>
            <span>Email</span>
            <input name="email" type="email" autoComplete="email" maxLength={254} value={fields.email} onChange={handleChange} required />
          </label>

          <label>
            <span>Country / Region</span>
            <select name="country" autoComplete="country-name" value={fields.country} onChange={handleChange} required>
              {countries.map((country) => (
                <option key={country} value={country}>
                  {country}
                </option>
              ))}
            </select>
          </label>

          <p id="newsletter-consent" className="newsletter-consent">
            By signing up, you agree to receive LAH newsletters. Confirm your email
            address to join. You can unsubscribe at any time.
          </p>
          <button className="action-button newsletter-submit" type="submit" disabled={status.submitting}>
            <span>{status.submitting ? "Submitting…" : "Sign up"}</span>
            <span aria-hidden="true">↗</span>
          </button>

          <div className="newsletter-feedback" aria-live="polite" aria-atomic="true">
            {status.submitted && !status.submitting ? (
              <p className={`form-status${status.error ? " is-error" : ""}`}>{status.message}</p>
            ) : null}
          </div>
        </form>
      </div>
    </section>
  );
}
