import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { ADMIN_SESSION_KEY } from "../utils/adminSession";

const ADMIN_PASSWORD = (import.meta.env.VITE_ADMIN_PANEL_PASSWORD as string | undefined)?.trim();

const AdminLogin = () => {
  const navigate = useNavigate();
  const [passwordInput, setPasswordInput] = useState("");

  const onLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ADMIN_PASSWORD) {
      toast.error("Missing VITE_ADMIN_PANEL_PASSWORD in env");
      return;
    }

    if (passwordInput.trim() !== ADMIN_PASSWORD) {
      toast.error("Wrong admin password");
      return;
    }

    localStorage.setItem(ADMIN_SESSION_KEY, "ok");
    setPasswordInput("");
    toast.success("Admin unlocked");
    navigate("/admin/products");
  };

  return (
    <section className="min-h-screen bg-[#f2e8da] px-5 py-12">
      <div className="mx-auto max-w-lg rounded-2xl border border-black/10 bg-white/70 p-6">
        <p className="text-[10px] font-bold uppercase tracking-[0.35em] text-black/40">Admin Panel</p>
        <h1 className="mt-2 text-3xl font-serif">Admin Login</h1>
        {!ADMIN_PASSWORD ? (
          <p className="mt-3 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-900">
            Missing `VITE_ADMIN_PANEL_PASSWORD` in `.env.local`.
          </p>
        ) : null}
        <form onSubmit={onLogin} className="mt-4 space-y-3">
          <input
            type="password"
            value={passwordInput}
            onChange={(e) => setPasswordInput(e.target.value)}
            placeholder="Admin password"
            className="w-full rounded-lg border border-black/15 bg-white px-3 py-2"
          />
          <button className="w-full rounded-lg bg-black px-4 py-2 text-sm font-semibold text-white">
            Open Product Dashboard
          </button>
        </form>
      </div>
    </section>
  );
};

export default AdminLogin;
