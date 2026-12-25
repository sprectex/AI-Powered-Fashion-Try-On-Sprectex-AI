import { useState } from "react";
import toast from "react-hot-toast";

const BookApiForm = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [store, setStore] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      toast.error("Please add your name and email");
      return;
    }
    setSent(true);
    toast.success("Request received — our representative will contact you");
    setName("");
    setEmail("");
    setStore("");
    setMessage("");
  };

  return (
    <section
      id="book-api"
      className="section-pad border-t border-[rgba(225,6,0,0.12)] bg-[#fff5f6]"
      aria-labelledby="book-api-heading"
    >
      <div className="page-wrap">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <p className="section-label mb-5">Plugin, API, and kiosk</p>
            <h2 id="book-api-heading" className="section-title">
              Book a <span className="text-gold">demo</span>
            </h2>
            <p className="section-subtitle mt-6 max-w-md">
              Tell us whether you need the store plugin, the API, an in-store kiosk, or all three. A Sprectex AI representative will contact you.
            </p>
            <p className="mt-6 text-sm leading-relaxed text-[#5c4a4e]">
              Official website:{" "}
              <a
                href="https://www.sprectexai.com"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-gold underline underline-offset-4"
              >
                www.sprectexai.com
              </a>
            </p>
          </div>

          <div className="lg:col-span-7">
            {sent ? (
              <div className="premium-card px-8 py-12 text-center md:px-12">
                <p className="text-xl font-semibold text-[#1a1214]">Thank you</p>
                <p className="mt-3 text-base leading-relaxed text-[#5c4a4e]">
                  Your request is in. Our representative will reach out shortly to discuss API
                  access for your online store.
                </p>
                <button
                  type="button"
                  onClick={() => setSent(false)}
                  className="mt-8 text-xs font-semibold uppercase tracking-widest text-gold hover:text-gold-bright"
                >
                  Submit another request
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="premium-card flex flex-col gap-5 p-8 md:p-12"
              >
                <label className="flex flex-col gap-2 text-sm font-semibold text-[#1a1214]" htmlFor="api-name">
                  Name
                  <input
                    id="api-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    autoComplete="name"
                    required
                    className="w-full border border-[rgba(225,6,0,0.14)] bg-white px-4 py-3.5 text-sm font-normal text-[#1a1214] placeholder:text-[#8a6d73] focus:border-[rgba(225,6,0,0.45)] focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-2 text-sm font-semibold text-[#1a1214]" htmlFor="api-email">
                  Work email
                  <input
                    id="api-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Work email"
                    autoComplete="email"
                    required
                    className="w-full border border-[rgba(225,6,0,0.14)] bg-white px-4 py-3.5 text-sm font-normal text-[#1a1214] placeholder:text-[#8a6d73] focus:border-[rgba(225,6,0,0.45)] focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-2 text-sm font-semibold text-[#1a1214]" htmlFor="api-store">
                  Store or website
                  <input
                    id="api-store"
                    type="text"
                    value={store}
                    onChange={(e) => setStore(e.target.value)}
                    placeholder="Store name or website URL"
                    autoComplete="organization"
                    className="w-full border border-[rgba(225,6,0,0.14)] bg-white px-4 py-3.5 text-sm font-normal text-[#1a1214] placeholder:text-[#8a6d73] focus:border-[rgba(225,6,0,0.45)] focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-2 text-sm font-semibold text-[#1a1214]" htmlFor="api-message">
                  Message
                  <textarea
                    id="api-message"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Plugin, API, kiosk, or a mix — plus any notes"
                    rows={4}
                    className="w-full resize-none border border-[rgba(225,6,0,0.14)] bg-white px-4 py-3.5 text-sm font-normal text-[#1a1214] placeholder:text-[#8a6d73] focus:border-[rgba(225,6,0,0.45)] focus:outline-none"
                  />
                </label>

                <button type="submit" className="btn-gold mt-2 w-full py-4 text-sm font-semibold">
                  Request a demo
                </button>

                <p className="text-center text-xs leading-relaxed text-[#8a6d73]">
                  No spam. Our team replies to help you integrate Sprectex AI into your store.
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default BookApiForm;
