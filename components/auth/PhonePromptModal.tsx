"use client";

import { useEffect, useState } from "react";
import { Phone, ShieldAlert, Loader2, CheckCircle2 } from "lucide-react";

const PUBLIC_OR_PORTAL_PREFIXES = [
  "/login",
  "/signup",
  "/forgot-password",
  "/pricing",
  "/features",
  "/industries",
  "/about",
  "/contact",
  "/compare",
  "/blog",
  "/privacy",
  "/terms",
  "/refund",
  "/sla",
  "/security",
  "/cookies",
  "/acceptable-use",
  "/buyer-portal",
  "/client-portal",
  "/portal",
  "/f/",
  "/appointments/book",
  "/recruitment/apply",
  "/meet",
  "/shop",
];

export default function PhonePromptModal({ pathname }: { pathname: string }) {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const checkMissingPhone = () => {
    if (typeof window === "undefined") return;
    const clean = pathname || "/";
    if (
      clean === "/" ||
      PUBLIC_OR_PORTAL_PREFIXES.some((p) => clean.startsWith(p))
    ) {
      setOpen(false);
      return;
    }

    const token = localStorage.getItem("token");
    const rawUser = localStorage.getItem("user");
    if (!token || !rawUser) {
      setOpen(false);
      return;
    }

    try {
      const u = JSON.parse(rawUser);
      const userEmail = String(u?.email || "").trim().toLowerCase();
      if (!userEmail) {
        setOpen(false);
        return;
      }
      const existingPhone = String(
        u?.phone || u?.user_metadata?.phone || ""
      ).trim();
      if (existingPhone && existingPhone.replace(/\D/g, "").length >= 7) {
        setOpen(false);
        return;
      }
      setEmail(userEmail);
      setOpen(true);
    } catch {
      setOpen(false);
    }
  };

  useEffect(() => {
    // Delay slightly so BranchContext /api/auth/plan sync settles on initial mount
    const timer = setTimeout(checkMissingPhone, 900);
    window.addEventListener("beraxis_auth_changed", checkMissingPhone);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("beraxis_auth_changed", checkMissingPhone);
    };
  }, [pathname]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const cleaned = phone.trim();
    const digits = cleaned.replace(/\D/g, "");
    if (digits.length < 7 || digits.length > 16 || !/^\+?[\d\s\-()]+$/.test(cleaned)) {
      setError("Please enter a valid phone number (at least 7 digits).");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/auth/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, phone: cleaned }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.error || "Could not save phone number. Please try again.");
        setSaving(false);
        return;
      }

      try {
        const rawUser = localStorage.getItem("user");
        if (rawUser) {
          const parsed = JSON.parse(rawUser);
          parsed.phone = cleaned;
          if (parsed.user_metadata) parsed.user_metadata.phone = cleaned;
          localStorage.setItem("user", JSON.stringify(parsed));
        }
        localStorage.setItem("beraxis_user_phone", cleaned);
        window.dispatchEvent(new Event("beraxis_auth_changed"));
      } catch {}

      setOpen(false);
    } catch {
      setError("Network error while saving phone number.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[260] bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="mandatory-phone-title"
    >
      <div className="max-w-md w-full bg-[#0F172A] border border-purple-500/40 rounded-3xl p-6 sm:p-7 shadow-2xl space-y-5">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-purple-500/20 border border-purple-500/30 flex items-center justify-center text-purple-300 shrink-0">
            <Phone size={20} />
          </div>
          <div>
            <div className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-amber-300">
              <ShieldAlert size={11} /> Action Required
            </div>
            <h2 id="mandatory-phone-title" className="text-lg font-black text-white">
              Add Your Phone Number
            </h2>
          </div>
        </div>

        <p className="text-xs text-gray-300 leading-relaxed">
          To keep your BERAXIS workspace secure and enable SMS/WhatsApp alerts and account recovery, please add your mobile or business phone number to continue.
        </p>

        {error && (
          <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-gray-300 mb-1.5">
              Account Email
            </label>
            <input
              type="email"
              disabled
              value={email}
              className="w-full px-3.5 py-2.5 bg-black/40 border border-white/10 rounded-xl text-xs text-gray-400"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-300 mb-1.5">
              Phone Number *
            </label>
            <input
              type="tel"
              required
              autoFocus
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="e.g. +1 555-0199 or +92 300 1234567"
              className="w-full px-3.5 py-2.5 bg-black/60 border border-white/15 rounded-xl text-sm text-white font-mono placeholder-gray-500 focus:outline-none focus:border-purple-500"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs shadow-lg shadow-purple-600/30 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {saving ? (
              <>
                <Loader2 size={15} className="animate-spin" />
                <span>Saving Phone Number...</span>
              </>
            ) : (
              <>
                <CheckCircle2 size={15} />
                <span>Save &amp; Continue to Workspace</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
