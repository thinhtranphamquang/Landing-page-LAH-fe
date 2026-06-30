import { useState } from "react";
import { subscribeNewsletter } from "../services/newsletterService";

const initialFields = {
  firstName: "",
  lastName: "",
  email: "",
  country: "Vietnam",
};

export function useNewsletterForm() {
  const [fields, setFields] = useState(initialFields);
  const [status, setStatus] = useState({
    submitted: false,
    message: "",
    verificationDeadline: null,
    error: false,
    submitting: false,
  });

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFields((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setStatus((current) => ({ ...current, submitting: true, error: false }));
    const result = await subscribeNewsletter(fields);

    setStatus({
      submitted: true,
      message: result.message,
      verificationDeadline: result.verificationDeadline,
      error: !result.ok,
      submitting: false,
    });
  };

  return {
    fields,
    status,
    handleChange,
    handleSubmit,
  };
}
