import React from "react";
import { useNewsletterForm } from "../../hooks";
import { countries } from "../../utils";
import { SectionHeading } from "../elements";

export function Newsletter() {
  const { fields, status, handleChange, handleSubmit } = useNewsletterForm();

  return (
    <section id="newsletter" className="content-section">
      <SectionHeading title="N E W S L E T T E R" />

      <div className="newsletter-panel">
        <div className="newsletter-copy">
          <p className="card-kicker">Global Newsletter</p>
          <h3>Stay close to new releases, live announcements, and member updates.</h3>
          <p className="generic-copy">
            Sign up to receive LAH news by email. Confirm your email address to join.
            You can unsubscribe at any time.
          </p>
        </div>

        <form className="newsletter-form" onSubmit={handleSubmit}>
          <div className="field-grid">
            <label>
              <span>First Name (名)</span>
              <input name="firstName" type="text" maxLength={100} value={fields.firstName} onChange={handleChange} required />
            </label>
            <label>
              <span>Last Name (姓)</span>
              <input name="lastName" type="text" maxLength={100} value={fields.lastName} onChange={handleChange} required />
            </label>
          </div>

          <label>
            <span>Email</span>
            <input name="email" type="email" maxLength={254} value={fields.email} onChange={handleChange} required />
          </label>

          <label>
            <span>Country / Region</span>
            <select name="country" value={fields.country} onChange={handleChange} required>
              {countries.map((country) => (
                <option key={country} value={country}>
                  {country}
                </option>
              ))}
            </select>
          </label>

          <button className="action-button" type="submit" disabled={status.submitting}>
            {status.submitting ? "Submitting..." : "Sign Up"}
          </button>
          <p className="generic-copy">By signing up, you agree to receive LAH newsletters after confirming your email.</p>

          {status.submitted ? (
            <p role="status" className={`form-status${status.error ? " is-error" : ""}`}>
              {status.message}
            </p>
          ) : null}
        </form>
      </div>
    </section>
  );
}
