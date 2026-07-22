import { useState } from "react";
import toast from "react-hot-toast";

const NewsletterSection = () => {
  const [email, setEmail] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      toast.error("Please enter your email");
      return;
    }
    toast.success("Welcome to the AI Mirror inner circle");
    setEmail("");
  };

  return (
    <section className="section-dark border-t border-white/[0.06] py-16 md:py-24" aria-label="Newsletter">
      <div className="mx-auto max-w-[640px] px-6 text-center md:px-12">
        <p className="section-label mb-4">Stay Connected</p>
        <h2 className="text-2xl font-semibold text-zinc-100 md:text-3xl">
          Join the <span className="text-gold">Atelier List</span>
        </h2>
        <p className="section-subtitle mx-auto mt-3">
          Early access to drops, styling notes, and exclusive virtual try-on previews.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-3 sm:flex-row">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="your@email.com"
            className="flex-1 border border-white/10 bg-obsidian-card px-4 py-3.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-gold/50 focus:outline-none"
          />
          <button type="submit" className="btn-gold shrink-0">
            Subscribe
          </button>
        </form>
      </div>
    </section>
  );
};

export default NewsletterSection;
