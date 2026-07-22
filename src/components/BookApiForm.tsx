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
      className="border-t border-white/[0.06] py-16 md:py-20"
      aria-labelledby="book-api-heading"
    >
      <div className="mx-auto max-w-[560px] px-4 md:px-6">
        <div className="mb-8 text-center">
          <div className="mb-5 flex items-center justify-center gap-4">
            <span className="gold-line" />
            <span className="section-label">API Access</span>
            <span className="gold-line rotate-180" />
          </div>
          <h2 id="book-api-heading" className="section-title text-2xl md:text-3xl">
            Book your <span className="text-gold">API</span>
          </h2>
          <p className="section-subtitle mx-auto mt-3 max-w-md">
            Tell us about your store. A Sprectex AI representative will contact you to set up
            virtual try-on APIs for your platform.
          </p>
        </div>

        {sent ? (
          <div className="border border-gold/30 bg-gold/[0.08] px-6 py-8 text-center">
            <p className="text-base font-semibold text-zinc-100">Thank you</p>
            <p className="mt-2 text-sm leading-relaxed text-zinc-400">
              Your request is in. Our representative will reach out shortly to discuss API
              access for your online store.
            </p>
            <button
              type="button"
              onClick={() => setSent(false)}
              className="mt-6 text-xs font-semibold uppercase tracking-widest text-gold hover:text-gold-bright"
            >
              Submit another request
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-3 border border-white/[0.08] bg-obsidian-card p-5 md:p-6"
          >
            <label className="sr-only" htmlFor="api-name">
              Name
            </label>
            <input
              id="api-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              autoComplete="name"
              required
              className="w-full border border-white/10 bg-obsidian px-4 py-3 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-gold/50 focus:outline-none"
            />

            <label className="sr-only" htmlFor="api-email">
              Work email
            </label>
            <input
              id="api-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Work email"
              autoComplete="email"
              required
              className="w-full border border-white/10 bg-obsidian px-4 py-3 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-gold/50 focus:outline-none"
            />

            <label className="sr-only" htmlFor="api-store">
              Store or website
            </label>
            <input
              id="api-store"
              type="text"
              value={store}
              onChange={(e) => setStore(e.target.value)}
              placeholder="Store name or website URL"
              autoComplete="organization"
              className="w-full border border-white/10 bg-obsidian px-4 py-3 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-gold/50 focus:outline-none"
            />

            <label className="sr-only" htmlFor="api-message">
              Message
            </label>
            <textarea
              id="api-message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Platform type (Shopify, custom, etc.) — optional notes"
              rows={3}
              className="w-full resize-none border border-white/10 bg-obsidian px-4 py-3 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-gold/50 focus:outline-none"
            />

            <button type="submit" className="btn-gold mt-1 w-full py-3.5 text-sm font-semibold">
              Book API access
            </button>

            <p className="text-center text-[11px] leading-relaxed text-zinc-500">
              No spam. Our team replies to help you integrate Sprectex AI into your store.
            </p>
          </form>
        )}
      </div>
    </section>
  );
};

export default BookApiForm;
