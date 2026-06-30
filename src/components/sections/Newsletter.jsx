import React from "react";
import { useNewsletterForm } from "../../hooks";
import { countries } from "../../utils";

export function Newsletter() {
  const { fields, status, handleChange, handleSubmit } = useNewsletterForm();

  return (
    <section id="newsletter" className="content-section">
      <div className="section-heading">
        <p className="section-index">04</p>
        <h2>N E W S L E T T E R</h2>
      </div>

      <div className="newsletter-panel">
        <div className="newsletter-copy">
          <p className="card-kicker">Global Newsletter</p>
          <h3>Stay close to new releases, live announcements, and member updates.</h3>
          <p className="generic-copy">
            Sign up with your full name, email, and country or region. After submission, the
            interface prompts the listener to verify the address from their inbox.
          </p>
        </div>

        <form className="newsletter-form" onSubmit={handleSubmit}>
          <div className="field-grid">
            <label>
              <span>First Name (名)</span>
              <input name="firstName" type="text" value={fields.firstName} onChange={handleChange} required />
            </label>
            <label>
              <span>Last Name (姓)</span>
              <input name="lastName" type="text" value={fields.lastName} onChange={handleChange} required />
            </label>
          </div>

          <label>
            <span>Email</span>
            <input name="email" type="email" value={fields.email} onChange={handleChange} required />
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

          <button className="action-button" type="submit">
            {status.submitting ? "Submitting..." : "Sign Up"}
          </button>

          {status.submitted ? (
            <p className={`form-status${status.error ? " is-error" : ""}`}>
              {status.message}
            </p>
          ) : null}
        </form>
      </div>
    </section>
  );
}
