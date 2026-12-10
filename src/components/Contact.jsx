import { useState, useRef } from "react";
import emailjs from "emailjs-com";
import { EMAILJS_CONFIG, SOCIAL_LINKS } from "../constants";

const LINKEDIN = SOCIAL_LINKS.find((l) => l.label === "LinkedIn")?.href;

const Contact = () => {
  const form = useRef();
  const [formData, setFormData] = useState({
    from_name: "",
    from_email: "",
    message: "",
  });
  // idle | sending | sent | error
  const [status, setStatus] = useState("idle");

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (status === "sending") return;
    setStatus("sending");
    emailjs
      .sendForm(EMAILJS_CONFIG.serviceId, EMAILJS_CONFIG.templateId, form.current, EMAILJS_CONFIG.userId)
      .then(
        () => {
          setStatus("sent");
          // only clear the form once the message really went out
          setFormData({ from_name: "", from_email: "", message: "" });
        },
        (error) => {
          console.error("Contact form failed:", error?.status, error?.text);
          setStatus("error");
        }
      );
  };

  return (
    <div className="flex justify-center items-center py-6">
      <div className="manga-panel w-full max-w-3xl p-5 sm:p-8 lg:p-10 text-[#111]">
        <h2 className="manga-display text-3xl text-center mb-6">Contact Me</h2>

        <form ref={form} onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
          <div>
            <label className="block text-xs font-extrabold uppercase tracking-widest mb-2" htmlFor="from_name">
              Your Name
            </label>
            <input
              type="text"
              id="from_name"
              name="from_name"
              value={formData.from_name}
              onChange={handleInputChange}
              className="manga-input text-sm w-full p-2.5 text-black"
              placeholder="What's your name?"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-extrabold uppercase tracking-widest mb-2" htmlFor="from_email">
              Your Email
            </label>
            <input
              type="email"
              id="from_email"
              name="from_email"
              value={formData.from_email}
              onChange={handleInputChange}
              className="manga-input text-sm w-full p-2.5 text-black"
              placeholder="What's your email?"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-extrabold uppercase tracking-widest mb-2" htmlFor="message">
              Your Message
            </label>
            <textarea
              id="message"
              name="message"
              value={formData.message}
              onChange={handleInputChange}
              className="manga-input text-sm w-full p-2.5 h-32 sm:h-40 text-black"
              placeholder="What do you want to say?"
              required
            ></textarea>
          </div>
          <div className="text-center">
            <button type="submit" className="manga-button disabled:opacity-60" disabled={status === "sending"}>
              {status === "sending" ? "Sending..." : "Send"}
            </button>
          </div>
        </form>

        <div aria-live="polite">
          {status === "sent" && (
            <p className="mt-4 text-center font-bold text-[#2f8a3a]">Message sent. Thanks, I will get back to you soon!</p>
          )}
          {status === "error" && (
            <p className="mt-4 text-center text-sm font-bold text-[#c0392b]">
              Sorry, the message did not go through. Your text is still here, so try again in a moment
              {LINKEDIN && (
                <>
                  {" "}or{" "}
                  <a href={LINKEDIN} target="_blank" rel="noopener noreferrer" className="underline decoration-2 underline-offset-2">
                    message me on LinkedIn
                  </a>
                </>
              )}
              .
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Contact;
