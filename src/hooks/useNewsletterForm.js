import { useRef, useState } from "react";
import { subscribeNewsletter } from "../services/newsletterService";

const initialFields = {
  firstName: "",
  lastName: "",
  email: "",
  country: "Vietnam",
};

export function useNewsletterForm() {
  const inFlight = useRef(false);
  const [fields, setFields] = useState(initialFields);
  const [status, setStatus] = useState({
    submitted: false,
    message: "",
    error: false,
    submitting: false,
  });

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFields((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (inFlight.current) return;
    inFlight.current = true;

    setStatus((current) => ({ ...current, submitting: true, error: false }));
    const result = await subscribeNewsletter(fields);

    inFlight.current = false;
    setStatus({
      submitted: true,
      message: result.message,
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
