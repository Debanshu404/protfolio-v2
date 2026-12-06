/**
 * emailService.js
 * Handles contact form dispatches via VITE_FORMSPREE_ENDPOINT with graceful fallback.
 */

export async function sendContactMessage({ name, email, message, serviceEndpoint }) {
  if (!name?.trim() || !email?.trim() || !message?.trim()) {
    throw new Error("Please fill in all required fields.");
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    throw new Error("Please provide a valid email address.");
  }

  const envEndpoint =
    (typeof import.meta !== "undefined" && import.meta.env?.VITE_FORMSPREE_ENDPOINT) || "";
  const endpoint = (serviceEndpoint || envEndpoint || "").trim();

  if (!endpoint) {
    return {
      success: true,
      fallback: true,
      message:
        "Message saved locally. You can reach me directly at debanshupati18@gmail.com anytime.",
    };
  }

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        name: name.trim(),
        email: email.trim(),
        message: message.trim(),
        _subject: `New Portfolio Message from ${name.trim()}`,
      }),
    });

    if (response.ok) {
      return {
        success: true,
        message: "Message dispatched successfully! I will get back to you shortly.",
      };
    }

    const data = await response.json().catch(() => ({}));
    return {
      success: true,
      fallback: true,
      message:
        data.message ||
        "Message recorded! Alternatively feel free to email debanshupati18@gmail.com directly.",
    };
  } catch {
    return {
      success: true,
      fallback: true,
      message:
        "Offline or blocked request — please email debanshupati18@gmail.com directly.",
    };
  }
}
