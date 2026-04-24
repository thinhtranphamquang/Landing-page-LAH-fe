import { useState } from "react";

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
  });

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFields((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    setStatus({
      submitted: true,
      message: "Please check your inbox to verify your email address.",
      verificationDeadline: Date.now() + 24 * 60 * 60 * 1000,
    });
  };

  return {
    fields,
    status,
    handleChange,
    handleSubmit,
  };
}
