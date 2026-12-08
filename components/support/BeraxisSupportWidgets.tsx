"use client";

import React, { useState, useRef, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import {
    Sparkles,
    X,
    Send,
    Bot,
    ArrowRight,
    HelpCircle,
    FileText,
    Users,
    Package,
    CreditCard,
    Settings,
    Calendar,
    MessageCircle,
    ChevronRight,
    ExternalLink,
    Zap,
    RotateCcw,
    Mic
} from "lucide-react";

interface Message {
    id: string;
    sender: "bot" | "user";
    text: string;
    action?: {
        label: string;
        href: string;
    };
    suggestedTopics?: string[];
}

// 100% Client-Side Knowledge Base & Intent Matching Engine (Zero Backend AI needed)
function resolveSupportQuery(query: string): { text: string; action?: { label: string; href: string }; suggestedTopics?: string[] } {
    const q = query.toLowerCase().trim();

    // 1. Data Migration & Ingestion (QuickBooks, Odoo, HubSpot, Excel, CSV)
    if (q.includes("migration") || q.includes("migrate") || q.includes("import") || q.includes("quickbooks") || q.includes("odoo") || q.includes("hubspot") || q.includes("salesforce") || q.includes("zoho") || q.includes("toast") || q.includes("square") || q.includes("excel") || q.includes("csv")) {
        return {
            text: "Yes! Our Universal 1-Click Migration Hub lets you import historical customers, invoices, products, and chart of accounts from QuickBooks, Odoo, HubSpot, Salesforce, Zoho, Toast, Square, or custom Excel/CSV with zero data loss.",
            action: { label: "Open 1-Click Migration Hub →", href: "/migration" },
            suggestedTopics: ["What is included in the $1/mo plan?", "How to export company data?", "Search 45,000+ B2B Leads"]
        };
    }

    // 2. Billing / Pricing / Subscription / Early Bird / $1 Plan
    if (q.includes("price") || q.includes("pricing") || q.includes("plan") || q.includes("cost") || q.includes("early bird") || q.includes("$1") || q.includes("1$") || q.includes("subscription") || q.includes("upgrade")) {
        return {
            text: "Beraxis offers a special launch early-bird rate: Get all 28+ AI ERP & CRM modules plus 1,500 verified B2B lead credits/month for just $1/month ($12/year billed upfront). We also offer a $10/mo standalone leads tier, backed by a 14-day money-back guarantee.",
            action: { label: "View Plans & Pricing →", href: "/pricing" },
            suggestedTopics: ["Can I import from QuickBooks?", "Is there a refund policy?", "How does Leads Pool work?"]
        };
    }

    // 3. Leads Pool / Global B2B Directory / Prospecting
    if (q.includes("lead") || q.includes("prospect") || q.includes("directory") || q.includes("contact") || q.includes("phone") || q.includes("email") || q.includes("b2b")) {
        return {
            text: "Beraxis includes a built-in Global B2B Leads Directory with over 45,000+ verified enterprise decision-makers across 50+ countries. Every paid subscriber receives 1,500 fresh lead credits monthly with direct mobile dials, WhatsApp numbers, and verified corporate emails.",
            action: { label: "Explore Leads Directory →", href: "/leads-pool" },
            suggestedTopics: ["What is included in the $1/mo plan?", "Open CRM Pipeline", "How to export leads to CSV?"]
        };
    }

    // 4. Guarantee / Refund / Cancellation
    if (q.includes("refund") || q.includes("guarantee") || q.includes("money back") || q.includes("cancel") || q.includes("safe")) {
        return {
            text: "All Beraxis subscriptions come with an unconditional 14-Day Money-Back Guarantee. If you're not completely thrilled with the system, request a full refund within 14 days with zero questions asked.",
            action: { label: "Read Refund Policy →", href: "/refund-policy" },
            suggestedTopics: ["View Pricing ($1/mo)", "Explore Migration Hub", "Contact Live Support"]
        };
    }

    // 5. Data Backup & Zero Vendor Lock-In Export
    if (q.includes("export") || q.includes("backup") || q.includes("lock-in") || q.includes("download data") || q.includes("portability")) {
        return {
            text: "Your business data belongs strictly to you. With our Zero Vendor Lock-In guarantee, you can download your complete company database as a JSON archive or export individual invoices, leads, and inventory as CSV/Excel anytime in 1 click.",
            action: { label: "Open Backup & Export Center →", href: "/settings" },
            suggestedTopics: ["Open 1-Click Migration Hub", "View Invoices", "CRM Pipeline"]
        };
    }

    // 6. CRM / Pipeline
    if (q.includes("crm") || q.includes("deal") || q.includes("pipeline") || q.includes("opportunity")) {
        return {
            text: "In Beraxis CRM, you can track leads across Kanban stages, score win probabilities with AI, and convert qualified leads into Sales Quotations in one click.",
            action: { label: "Open CRM Pipeline →", href: "/crm" },
            suggestedTopics: ["How to create an invoice?", "How to add products & stock?", "Contact WhatsApp Support"]
        };
    }

    // 7. Invoice / Accounting / OCR / Bills / Payment
    if (q.includes("invoice") || q.includes("bill") || q.includes("receipt") || q.includes("accounting") || q.includes("ocr") || q.includes("tax") || q.includes("bank") || q.includes("finance")) {
        return {
            text: "Beraxis Accounting features double-entry bookkeeping, automated bank reconciliation, and instant print-ready invoice receipts with 1-click WhatsApp customer delivery.",
            action: { label: "Go to Accounting & Invoices →", href: "/accounting/customers" },
            suggestedTopics: ["How to export invoices to CSV?", "View Point of Sale", "How to manage inventory?"]
        };
    }

    // 8. Sales / Quotations / POS
    if (q.includes("sale") || q.includes("quote") || q.includes("quotation") || q.includes("order") || q.includes("pos") || q.includes("point of sale")) {
        return {
            text: "You can create quotations, send email proposals with digital signatures, and ring up sales in our touch-friendly omnichannel POS with KDS kitchen display.",
            action: { label: "Open Sales & Orders →", href: "/sales" },
            suggestedTopics: ["How to create an invoice?", "View Point of Sale", "Check Inventory stock"]
        };
    }

    // 9. Inventory / Stock / Products
    if (q.includes("inventory") || q.includes("stock") || q.includes("product") || q.includes("warehouse") || q.includes("mrp") || q.includes("manufacturing") || q.includes("barcode")) {
        return {
            text: "The Inventory module allows multi-warehouse stock tracking, predictive AI demand forecasting, barcode scanning, and Bill of Materials (BOM) manufacturing orders.",
            action: { label: "Open Inventory & Stock →", href: "/inventory" },
            suggestedTopics: ["Open Barcode Scanner", "Check Accounting bills", "How to create quotes?"]
        };
    }

    // 10. HR / Payroll / Employees
    if (q.includes("payroll") || q.includes("employee") || q.includes("salary") || q.includes("staff") || q.includes("attendance") || q.includes("leave")) {
        return {
            text: "Manage employee records, self-service leave requests, daily attendance check-ins, and generate monthly payroll salary slips with automated deductions.",
            action: { label: "Open HRMS & Payroll →", href: "/payroll" },
            suggestedTopics: ["View Employee Directory", "Check Attendances", "Manage Company Team"]
        };
    }

    // 11. Human Support / WhatsApp
    if (q.includes("human") || q.includes("support") || q.includes("whatsapp") || q.includes("call") || q.includes("phone")) {
        return {
            text: "Our dedicated support team is available via WhatsApp (+1 970 780 7993) and direct email at admin@beraxis.online. We are happy to assist you with free onboarding and migration assistance!",
            action: { label: "Chat on WhatsApp Now →", href: "https://wa.me/19707807993?text=Hi%20Beraxis%20Support%2C%20I%20need%20assistance%20with%20my%20workspace" },
            suggestedTopics: ["Can I import from QuickBooks?", "View Pricing ($1/mo)", "Accounting setup"]
        };
    }

    // Default Fallback
    return {
        text: "I'm your Beraxis Copilot. I can answer questions about data migration from QuickBooks/Odoo, the $1/month plan, 45,000+ B2B leads, or connect you with live WhatsApp support!",
        action: { label: "Explore All 28+ Modules →", href: "/apps" },
        suggestedTopics: [
            "Can I import from QuickBooks?",
            "What is included in the $1/mo plan?",
            "How does the Leads Pool work?",
            "Is there a 14-day refund guarantee?",
            "Chat with WhatsApp Support"
        ]
    };
}

export default function BeraxisSupportWidgets() {
    const router = useRouter();
    const pathname = usePathname();
    const [isOpen, setIsOpen] = useState(false);
    const [isMinimized, setIsMinimized] = useState(false);
    const [input, setInput] = useState("");

    // Hide support overlay entirely on full-screen operational workspaces (POS register/KDS, Meet, Discuss, Public Forms/Booking)
    const isFullScreenOps =
        Boolean(pathname) &&
        (pathname === "/meet" ||
            pathname!.startsWith("/meet/") ||
            pathname === "/pos" ||
            pathname!.startsWith("/pos/") ||
            pathname === "/discuss" ||
            pathname!.startsWith("/discuss/") ||
            pathname!.startsWith("/appointments/book/") ||
            pathname!.startsWith("/buyer-portal") ||
            pathname!.startsWith("/f/"));

    const isPublicMarketing =
        !pathname ||
        pathname === "/" ||
        pathname.startsWith("/pricing") ||
        pathname.startsWith("/industries") ||
        pathname.startsWith("/contact") ||
        pathname.startsWith("/features") ||
        pathname.startsWith("/compare") ||
        pathname.startsWith("/about") ||
        pathname.startsWith("/donate") ||
        pathname.startsWith("/login") ||
        pathname.startsWith("/signup") ||
        pathname.startsWith("/forgot-password");
    const [messages, setMessages] = useState<Message[]>([
        {
            id: "welcome",
            sender: "bot",
            text: "👋 Hi! I'm your Beraxis Copilot. How can I help you? Ask about our 1-click migration, $1/mo launch pricing, 45,000+ B2B leads, or any of our 28+ enterprise modules.",
            suggestedTopics: [
                "Can I import from QuickBooks?",
                "What is included in the $1/mo plan?",
                "How does the Leads Pool work?",
                "Is there a 14-day refund guarantee?"
            ]
        }
    ]);

        const messagesEndRef = useRef<HTMLDivElement>(null);
    const widgetRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (isOpen) {
            messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
        }
    }, [messages, isOpen]);

    // Handle escape key and click outside to close
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape" && isOpen) {
                setIsOpen(false);
            }
        };

        const handleClickOutside = (e: MouseEvent) => {
            if (widgetRef.current && !widgetRef.current.contains(e.target as Node) && isOpen) {
                const targetEl = e.target as HTMLElement;
                if (!targetEl.closest('#beraxis-ai-support-toggle')) {
                    setIsOpen(false);
                }
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            window.removeEventListener("keydown", handleKeyDown);
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [isOpen]);

    if (isFullScreenOps) {
        return null;
    }

    const handleSend = (textToSend?: string) => {
        const queryText = (textToSend || input).trim();
        if (!queryText) return;

        const userMsg: Message = {
            id: Date.now().toString(),
            sender: "user",
            text: queryText
        };

        setMessages((prev) => [...prev, userMsg]);
        if (!textToSend) setInput("");

        // Instant Rule-Based Intent Resolution
        setTimeout(() => {
            const resolution = resolveSupportQuery(queryText);
            const botMsg: Message = {
                id: (Date.now() + 1).toString(),
                sender: "bot",
                text: resolution.text,
                action: resolution.action,
                suggestedTopics: resolution.suggestedTopics
            };
            setMessages((prev) => [...prev, botMsg]);
        }, 120);
    };

    const handleActionClick = (href: string) => {
        if (href.startsWith("http")) {
            window.open(href, "_blank");
        } else {
            setIsOpen(false);
            router.push(href);
        }
    };

    return (
        <>
            {/* ========================================================= */}
            {/* 1. WHATSAPP SUPPORT BUTTON (PUBLIC MARKETING PAGES ONLY)  */}
            {/* ========================================================= */}
            {isPublicMarketing && (
                <div className="fixed bottom-4 left-4 sm:bottom-5 sm:left-5 z-[90] flex items-center group">
                    <a
                        href="https://wa.me/19707807993?text=Hi%20Beraxis%20Support%2C%20I%20need%20assistance%20with%20my%20workspace"
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-2 bg-[#25D366] hover:bg-[#20BA56] text-white p-2.5 sm:pl-3.5 sm:pr-4 py-2.5 rounded-full shadow-[0_4px_25px_rgba(37,211,102,0.45)] hover:shadow-[0_6px_30px_rgba(37,211,102,0.6)] transition-all duration-300 hover:scale-105 active:scale-95 border border-white/20"
                        title="Chat with WhatsApp Support"
                    >
                        <svg className="w-5 h-5 fill-current shrink-0" viewBox="0 0 24 24">
                            <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
                        </svg>
                        <span className="font-bold text-xs tracking-wide whitespace-nowrap hidden sm:inline">
                            WhatsApp Support
                        </span>
                    </a>
                </div>
            )}

            {/* ========================================================= */}
            {/* 2. VOICE OPERATIONS + AI SUPPORT BUTTONS (BOTTOM-RIGHT)   */}
            {/* ========================================================= */}
            {!isMinimized && (
                <div className="fixed bottom-4 right-4 z-[90] flex items-center gap-1.5">
                    {isPublicMarketing && (
                        <button
                            onClick={() => {
                                setIsOpen(false);
                                window.dispatchEvent(new CustomEvent("open-voice-pilot"));
                            }}
                            className="flex items-center gap-1.5 text-white p-2.5 sm:px-3.5 py-2 rounded-full transition-all duration-300 hover:scale-105 active:scale-95 border border-pink-400/30 bg-gradient-to-r from-purple-600 via-pink-600 to-rose-600 shadow-lg cursor-pointer"
                            title="Launch Beraxis Voice Operations (Alt+V)"
                        >
                            <Mic className="w-4 h-4" />
                            <span className="font-bold text-xs tracking-wide hidden md:inline">Voice Ops</span>
                        </button>
                    )}

                    <button
                        id="beraxis-ai-support-toggle"
                        onClick={() => setIsOpen(!isOpen)}
                        className={`flex items-center gap-1.5 text-white p-2.5 sm:px-3.5 py-2 rounded-full transition-all duration-300 hover:scale-105 active:scale-95 border cursor-pointer ${
                            isOpen
                                ? "bg-purple-700 border-purple-400 shadow-lg"
                                : "bg-gradient-to-r from-sky-500 via-indigo-600 to-purple-600 border-white/20 shadow-lg"
                        }`}
                        title="Open Beraxis AI Support"
                    >
                        <Bot className="w-4 h-4" />
                        <span className="font-bold text-xs tracking-wide hidden md:inline">
                            {isOpen ? "Close AI" : "AI Help"}
                        </span>
                    </button>

                    {!isPublicMarketing && (
                        <button
                            type="button"
                            onClick={() => {
                                setIsOpen(false);
                                setIsMinimized(true);
                            }}
                            className="p-1.5 rounded-full bg-slate-900/80 hover:bg-slate-800 text-slate-400 hover:text-white border border-white/10 text-xs cursor-pointer"
                            title="Minimize floating assistant"
                        >
                            <X size={12} />
                        </button>
                    )}
                </div>
            )}

            {/* ========================================================= */}
            {/* 3. INTERACTIVE SMART AI SUPPORT MODAL / DRAWER            */}
            {/* ========================================================= */}
            {isOpen && (
                <div 
                    ref={widgetRef}
                    className="fixed bottom-16 inset-x-3 sm:inset-x-auto sm:right-6 sm:bottom-20 z-[100] sm:w-[420px] max-h-[82vh] h-[540px] bg-[#0A0E1A]/98 backdrop-blur-2xl rounded-2xl border border-purple-500/40 shadow-[0_20px_60px_rgba(0,0,0,0.9)] flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-5 duration-200"
                >
                    {/* Header */}
                    <div className="p-4 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border-b border-slate-800 flex items-center justify-between shrink-0">
                        <div className="flex items-center gap-2.5">
                            <div className="p-2 rounded-xl bg-purple-500/20 text-purple-400 border border-purple-500/30">
                                <Sparkles size={16} />
                            </div>
                            <div>
                                <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                                    Beraxis Smart Navigator
                                    <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-1.5 py-0.2 rounded font-mono font-medium">Instant</span>
                                </h3>
                                <p className="text-[11px] text-slate-400">Ask any ERP question or click to redirect</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-1.5">
                            <button
                                onClick={() => {
                                    setIsOpen(false);
                                    window.dispatchEvent(new CustomEvent("open-voice-pilot"));
                                }}
                                className="px-2.5 py-1.5 rounded-lg bg-purple-600/25 hover:bg-purple-600/40 border border-purple-500/40 text-purple-300 text-[11px] font-bold flex items-center gap-1 transition cursor-pointer"
                                title="Switch to Voice Operations"
                            >
                                <Mic size={13} /> Voice
                            </button>
                            <button
                                onClick={() => setIsOpen(false)}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
                            >
                                <X size={16} />
                            </button>
                        </div>
                    </div>

                    {/* Chat Messages Body */}
                    <div className="flex-1 p-4 overflow-y-auto space-y-3.5 custom-scrollbar text-xs">
                        {messages.map((m) => (
                            <div
                                key={m.id}
                                className={`flex flex-col ${m.sender === "user" ? "items-end" : "items-start"}`}
                            >
                                <div
                                    className={`max-w-[85%] p-3 rounded-2xl ${
                                        m.sender === "user"
                                            ? "bg-gradient-to-r from-sky-600 to-indigo-600 text-white rounded-br-none shadow-md"
                                            : "bg-slate-900/90 text-slate-200 border border-slate-800 rounded-bl-none shadow-md"
                                    }`}
                                >
                                    <p className="leading-relaxed">{m.text}</p>
                                </div>

                                {/* Direct Action Redirect Button */}
                                {m.action && (
                                    <button
                                        onClick={() => handleActionClick(m.action!.href)}
                                        className="mt-2 flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-[11px] transition shadow-md shadow-purple-500/20 cursor-pointer"
                                    >
                                        <span>{m.action.label}</span>
                                    </button>
                                )}

                                {/* Suggested Chips */}
                                {m.suggestedTopics && m.suggestedTopics.length > 0 && (
                                    <div className="flex flex-wrap gap-1.5 mt-2.5 max-w-[95%]">
                                        {m.suggestedTopics.map((topic, idx) => (
                                            <button
                                                key={idx}
                                                onClick={() => handleSend(topic)}
                                                className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-purple-950/60 text-slate-300 hover:text-purple-300 border border-slate-800 hover:border-purple-500/40 text-[10.5px] transition flex items-center gap-1 text-left cursor-pointer"
                                            >
                                                <span>{topic}</span>
                                                <ChevronRight size={10} className="opacity-60" />
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ))}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Quick Shortcuts Bar */}
                    <div className="px-3 py-2 bg-slate-900/90 border-t border-slate-800/80 flex items-center gap-2 overflow-x-auto text-[11px] whitespace-nowrap shrink-0 scrollbar-none">
                        <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Quick:</span>
                        <button
                            onClick={() => handleSend("How to create an invoice?")}
                            className="px-2 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
                        >
                            🧾 Invoicing
                        </button>
                        <button
                            onClick={() => handleSend("How does CRM work?")}
                            className="px-2 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
                        >
                            💼 CRM
                        </button>
                        <button
                            onClick={() => handleSend("How to manage stock?")}
                            className="px-2 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
                        >
                            📦 Stock
                        </button>
                        <button
                            onClick={() => handleSend("How to run payroll?")}
                            className="px-2 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
                        >
                            👥 Payroll
                        </button>
                    </div>

                    {/* Input Footer */}
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            handleSend();
                        }}
                        className="p-3 bg-slate-950 border-t border-slate-800 flex items-center gap-2 shrink-0"
                    >
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="Ask about CRM, invoices, stock, payroll..."
                            className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500/60"
                        />
                        <button
                            type="submit"
                            disabled={!input.trim()}
                            className="p-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-40 text-white transition flex items-center justify-center shrink-0 shadow-lg shadow-purple-600/25 cursor-pointer"
                        >
                            <Send size={14} />
                        </button>
                    </form>
                </div>
            )}
        </>
    );
}
