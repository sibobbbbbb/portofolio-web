import { useState, useRef } from "react";
import emailjs from "emailjs-com";
import { EMAILJS_CONFIG } from "../constants";

const Contact = () => {
  const form = useRef();
  const [formData, setFormData] = useState({
    from_name: "",
    from_email: "",
    message: "",
  });
  const [messageSent, setMessageSent] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    emailjs
      .sendForm(
        EMAILJS_CONFIG.serviceId,
        EMAILJS_CONFIG.templateId,
        form.current,
        EMAILJS_CONFIG.userId
      )
      .then(
        (result) => {
          console.log(result.text);
          setMessageSent(true);
        },
        (error) => {
          console.log(error.text);
        }
      );
    setFormData({ from_name: "", from_email: "", message: "" });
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
            <button
              type="submit"
              className="manga-button"
            >
              Send
            </button>
          </div>
        </form>

        {messageSent && (
          <p className="text-center font-bold text-[#2f8a3a] mt-4">
            Message Sent Successfully!
          </p>
        )}
      </div>
    </div>
  );
};

export default Contact;
