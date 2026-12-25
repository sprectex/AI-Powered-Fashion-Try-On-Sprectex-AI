import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import {
  Send,
  X,
  MessageCircle,
  User,
  ExternalLink,
  Copy,
  RotateCcw,
  Shirt,
  Gem,
  Gift,
  Briefcase,
  Ruler,
  ScanFace,
  Info,
} from "lucide-react";
import { nanoid } from "nanoid";
import toast from "react-hot-toast";
import customFetch from "../axios/custom";
import {
  getFashionBotResponse,
  OCCASION_CHIPS,
  type ChatCatalogProduct,
  type FashionBotResponse,
  type FashionFollowUp,
} from "../utils/fashionChatbotReply";
import { getStaticCatalogProducts } from "../utils/catalogFallback";

const REPLY_DELAY_MS = 380;
const COMPOSER_MAX_PX = 160;

/** Matches concierge panel info box; keep thread greeting short. */
const WELCOME_TEXT =
  "Hi — I'm the Sprectex AI assistant. We sell virtual try-on, not clothing. Ask how the studio, store plugin, API, or in-store kiosk works.";

const CATALOGUE_INFO =
  "I help with size recommendations (chart + measurements) and catalogue looks by occasion, vibe, color, or budget. Try the shortcuts above or type freely.";

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  text: string;
  highlights?: ChatCatalogProduct[];
  followUps?: FashionFollowUp[];
  createdAt: number;
};

function formatPriceDisplay(p: string | number): string {
  const n = Number(String(p).replace(/[^\d.]/g, ""));
  if (Number.isFinite(n) && n > 0) return `$${n}`;
  const s = String(p).trim();
  return s.startsWith("$") ? s : `$${s}`;
}

function isStaticPublicAsset(href: string): boolean {
  return /^\/assets\/[^?#]+\.(png|jpe?g|webp|gif|svg|pdf)$/i.test(href);
}

function isSizeChartHref(href: string): boolean {
  const path = (href.split("?")[0] ?? "").split("#")[0] ?? "";
  return path === "/assets/sizeguide.png";
}

function RichAssistantText({
  text,
  onInternalNavigate,
  onOpenSizeChart,
}: {
  text: string;
  /** Close chat after following an in-app route (not used for /assets links opened in a new tab). */
  onInternalNavigate?: () => void;
  /** Open size chart overlay instead of a new tab (size guide asset only). */
  onOpenSizeChart?: () => void;
}): ReactNode {
  const navigate = useNavigate();
  const re = /\[([^\]]+)\]\(([^)]+)\)/g;
  const out: ReactNode[] = [];
  let last = 0;
  let k = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) out.push(<span key={k++}>{text.slice(last, m.index)}</span>);
    const href = m[2]?.trim() ?? "";
    const label = m[1] ?? "";
    if (href.startsWith("/") && isStaticPublicAsset(href)) {
      if (isSizeChartHref(href) && onOpenSizeChart) {
        out.push(
          <button
            key={k++}
            type="button"
            className="relative z-10 inline touch-manipulation font-semibold text-zinc-100 underline decoration-black/35 underline-offset-2 transition hover:decoration-black/70"
            onClick={(e) => {
              e.stopPropagation();
              onOpenSizeChart();
            }}
          >
            {label}
          </button>
        );
      } else {
        out.push(
          <a
            key={k++}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="relative z-10 inline touch-manipulation font-semibold text-zinc-100 underline decoration-black/35 underline-offset-2 transition hover:decoration-black/70"
            onClick={(e) => e.stopPropagation()}
          >
            {label}
          </a>
        );
      }
    } else if (href.startsWith("/")) {
      out.push(
        <a
          key={k++}
          href={href}
          className="relative z-10 inline touch-manipulation font-semibold text-zinc-100 underline decoration-black/35 underline-offset-2 transition hover:decoration-black/70"
          onClick={(e) => {
            e.stopPropagation();
            if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button !== 0) return;
            e.preventDefault();
            navigate(href);
            onInternalNavigate?.();
          }}
        >
          {label}
        </a>
      );
    } else {
      out.push(
        <a
          key={k++}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="relative z-10 inline touch-manipulation font-semibold underline decoration-black/35 underline-offset-2"
          onClick={(e) => e.stopPropagation()}
        >
          {label}
        </a>
      );
    }
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(<span key={k++}>{text.slice(last)}</span>);
  return <>{out.length > 0 ? out : text}</>;
}

function messageToPlainText(msg: ChatMessage): string {
  let t = msg.text.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");
  if (msg.highlights?.length) {
    t +=
      "\n" +
      msg.highlights
        .map((p) => `· ${p.title} — ${formatPriceDisplay(p.price)} — ${p.category}`)
        .join("\n");
  }
  return t.trim();
}

function TypingIndicator() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      className="mr-auto flex max-w-[95%] items-center gap-1.5 rounded-2xl border border-gold/25 bg-obsidian-elevated px-4 py-3 shadow-[0_1px_3px_rgba(0,0,0,0.06)]"
      aria-hidden
    >
      {[0, 120, 240].map((d) => (
        <span
          key={d}
          className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#e10600]/55"
          style={{ animationDelay: `${d}ms` }}
        />
      ))}
    </motion.div>
  );
}

const CARD_IMAGE_PLACEHOLDER = "/assets/kurti1.png";

function productCardImageSrc(p: ChatCatalogProduct): string {
  if (!p.image?.trim()) return CARD_IMAGE_PLACEHOLDER;
  const raw = p.image.trim();
  if (/^https?:\/\//i.test(raw)) return raw;
  return `/assets/${raw.replace(/^\/?assets\//, "")}`;
}

function ProductHighlightCard({
  product,
  onActivate,
}: {
  product: ChatCatalogProduct;
  onActivate?: () => void;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const to = `/quick-try-on?productId=${encodeURIComponent(String(product.id))}`;
  const src = productCardImageSrc(product);
  return (
    <Link
      to={to}
      className="group relative z-10 flex min-w-0 max-w-full gap-2.5 rounded-xl border border-black/[0.08] bg-obsidian-elevated p-2 shadow-sm transition hover:border-black/18 hover:shadow-md sm:gap-3 sm:p-2.5"
      onClick={(e) => {
        e.stopPropagation();
        onActivate?.();
      }}
    >
      <div className="relative h-[4.75rem] w-14 shrink-0 overflow-hidden rounded-lg bg-[#fff1f2] sm:h-[5.25rem] sm:w-16">
        {imgFailed ? (
          <div
            className="flex h-full w-full items-center justify-center text-zinc-100/25 transition group-hover:text-zinc-100/35"
            aria-hidden
          >
            <Shirt className="h-8 w-8" strokeWidth={1.25} />
          </div>
        ) : (
          <img
            src={src}
            alt=""
            className="pointer-events-none h-full w-full object-cover transition duration-500 group-hover:scale-105"
            loading="lazy"
            decoding="async"
            onError={() => setImgFailed(true)}
          />
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col justify-center gap-0.5">
        <p className="line-clamp-1 text-[10px] font-medium tracking-wide text-zinc-100/45">
          {product.category}
        </p>
        <p className="font-sans text-[13px] font-medium leading-snug text-zinc-100 line-clamp-2">
          {product.title}
        </p>
        <div className="flex items-center justify-between gap-2 pt-1">
          <span className="text-sm font-semibold tabular-nums">{formatPriceDisplay(product.price)}</span>
          <span className="flex items-center gap-0.5 text-[10px] font-medium text-zinc-100/50">
            Try-on <ExternalLink className="h-3 w-3 opacity-50" strokeWidth={2} />
          </span>
        </div>
      </div>
    </Link>
  );
}

const QUICK_MAIN: (FashionFollowUp & { Icon: LucideIcon })[] = [
  { label: "Find my size", prompt: "Help me find my size with chest waist hips", Icon: Ruler },
  { label: "Size chart", prompt: "Show me the size chart and how to measure", Icon: Ruler },
  { label: "Size M", prompt: "What are the measurements for size medium?", Icon: Shirt },
  { ...OCCASION_CHIPS[0], Icon: Gem },
  { ...OCCASION_CHIPS[3], Icon: Shirt },
  { ...OCCASION_CHIPS[4], Icon: Briefcase },
];

const QUICK_TAIL: (FashionFollowUp & { Icon: LucideIcon })[] = [
  { label: "Try-on tips", prompt: "How does virtual try-on work?", Icon: ScanFace },
  { label: "Party looks", prompt: "party wear for birthday celebration under 400", Icon: Gift },
];

function SuggestedChip({
  item,
  disabled,
  onPick,
}: {
  item: FashionFollowUp & { Icon: LucideIcon };
  disabled: boolean;
  onPick: (prompt: string) => void;
}) {
  const Icon = item.Icon;
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => onPick(item.prompt)}
      className="flex min-h-[4.25rem] w-full flex-col items-center justify-center gap-1 rounded-xl border border-gold/40 bg-obsidian-elevated px-2 py-2.5 text-center shadow-sm transition hover:border-gold/70 hover:bg-obsidian-elevated disabled:opacity-50 sm:min-h-[4.5rem] sm:gap-1.5 sm:py-3"
    >
      <Icon className="h-[18px] w-[18px] shrink-0 text-[#e10600] sm:h-5 sm:w-5" strokeWidth={1.35} aria-hidden />
      <span className="text-[10px] font-medium leading-snug text-zinc-100 sm:text-[11px]">{item.label}</span>
    </button>
  );
}

function appendAssistant(
  setMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>,
  res: FashionBotResponse
) {
  setMessages((prev) => [
    ...prev,
    {
      id: nanoid(),
      role: "assistant",
      text: res.text,
      highlights: res.highlights,
      followUps: res.followUps,
      createdAt: Date.now(),
    },
  ]);
}

const FashionChatbot = () => {
  const [sizeChartOpen, setSizeChartOpen] = useState(false);
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: nanoid(),
      role: "assistant",
      text: WELCOME_TEXT,
      createdAt: Date.now(),
    },
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const [products, setProducts] = useState<ChatCatalogProduct[]>(() => getStaticCatalogProducts());
  const listRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const productsRef = useRef(products);
  const typingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  productsRef.current = products;

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { data } = await customFetch.get<ChatCatalogProduct[]>("/products");
        if (cancelled || !Array.isArray(data) || data.length === 0) return;
        setProducts(data);
      } catch {
        /* bundled */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, open, isTyping]);

  useEffect(() => {
    return () => {
      if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!open && !sizeChartOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (sizeChartOpen) {
        setSizeChartOpen(false);
        return;
      }
      if (open) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, sizeChartOpen]);

  const resizeTextarea = useCallback(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, COMPOSER_MAX_PX)}px`;
  }, []);

  useEffect(() => {
    resizeTextarea();
  }, [input, resizeTextarea, open]);

  const resetChat = useCallback(() => {
    if (isTyping) return;
    setMessages([
      {
        id: nanoid(),
        role: "assistant",
        text: WELCOME_TEXT,
        createdAt: Date.now(),
      },
    ]);
    toast.success("New conversation");
  }, [isTyping]);

  const copyLastReply = useCallback(() => {
    const last = [...messages].reverse().find((m) => m.role === "assistant");
    if (!last) {
      toast.error("Nothing to copy");
      return;
    }
    void navigator.clipboard.writeText(messageToPlainText(last)).then(
      () => toast.success("Copied reply"),
      () => toast.error("Copy failed")
    );
  }, [messages]);

  const send = useCallback(
    (raw: string) => {
      const t = raw.trim();
      if (!t || isTyping) return;

      const userMsg: ChatMessage = {
        id: nanoid(),
        role: "user",
        text: t,
        createdAt: Date.now(),
      };
      setMessages((prev) => [...prev, userMsg]);
      setInput("");
      setIsTyping(true);

      if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
      typingTimerRef.current = setTimeout(() => {
        try {
          const catalog = productsRef.current;
          const safe = Array.isArray(catalog) ? catalog : getStaticCatalogProducts();
          const res = getFashionBotResponse(t, safe);
          appendAssistant(setMessages, res);
        } catch (e) {
          console.error(e);
          appendAssistant(setMessages, {
            text: "Something went wrong generating a reply. Please try again, or use a suggestion above.",
          });
        } finally {
          setIsTyping(false);
          typingTimerRef.current = null;
        }
      }, REPLY_DELAY_MS);
    },
    [isTyping]
  );

  const onComposerKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send(input);
    }
  };

  return (
    <>
      {sizeChartOpen && (
        <div
          className="fixed inset-0 z-[210] flex cursor-default items-center justify-center bg-black/80 p-4"
          role="presentation"
          onClick={() => setSizeChartOpen(false)}
        >
          <img
            src="/assets/sizeguide.png"
            alt="AI Mirror size chart"
            className="max-h-[90dvh] w-auto max-w-full cursor-pointer rounded-lg object-contain shadow-2xl"
            loading="lazy"
            decoding="async"
            onClick={() => setSizeChartOpen(false)}
          />
        </div>
      )}
      {open && (
        <div
          className="fixed inset-0 z-[199] cursor-default bg-black/25 backdrop-blur-[2px] sm:bg-black/20 sm:backdrop-blur-none"
          aria-hidden
          onClick={() => setOpen(false)}
        />
      )}
      <div
        className={`pointer-events-none fixed bottom-0 left-0 z-[200] flex w-full max-w-[100vw] flex-col-reverse px-3 pb-[calc(0.25rem+env(safe-area-inset-bottom,0px))] pl-[max(0.75rem,env(safe-area-inset-left,0px))] pr-[max(0.75rem,env(safe-area-inset-right,0px))] pt-0 font-sans text-zinc-100 sm:left-4 sm:w-auto sm:max-w-none sm:items-start sm:p-0 sm:pb-[calc(0.25rem+env(safe-area-inset-bottom,0px))] sm:pl-4 sm:pr-0 ${open ? "gap-1.5 sm:gap-2" : "gap-3"}`}
      >
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 380, damping: 28 }}
            className="pointer-events-auto isolate flex w-full min-h-0 min-w-0 max-h-[min(94dvh,calc(100dvh-env(safe-area-inset-top,0px)-env(safe-area-inset-bottom,0px)-3.5rem))] max-w-[440px] flex-col overflow-hidden overflow-x-hidden rounded-[1.75rem] border border-gold/30 bg-obsidian-card font-sans antialiased text-zinc-100 shadow-[0_24px_60px_-12px_rgba(0,0,0,0.4),0_0_0_1px_rgba(181,148,97,0.12)_inset] sm:max-h-[min(88dvh,50rem)] sm:w-[min(100vw-2rem,440px)]"
            role="dialog"
            aria-label="AI Assistant"
          >
            <header className="shrink-0 border-b border-gold/25 bg-obsidian-card px-3 py-3 sm:px-4 sm:py-3.5">
              <div className="flex min-w-0 items-start justify-between gap-2">
                <div className="flex min-w-0 flex-1 gap-2 sm:gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gold/15 text-gold shadow-inner sm:h-11 sm:w-11">
                    <MessageCircle className="h-[17px] w-[17px] sm:h-[18px] sm:w-[18px]" strokeWidth={1.75} aria-hidden />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-sans text-[1.05rem] font-medium leading-tight tracking-tight text-zinc-100 sm:text-[1.15rem]">
                      AI Assistant
                    </p>
                    <p className="mt-0.5 text-[11px] font-semibold leading-snug tracking-wide text-zinc-500 sm:text-xs">
                      Size · style · catalogue
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-0 sm:gap-0.5">
                  <button
                    type="button"
                    onClick={copyLastReply}
                    disabled={isTyping}
                    className="rounded-full p-2 text-[#555555] transition hover:bg-[#e10600]/12 hover:text-zinc-100 disabled:opacity-40"
                    title="Copy last reply"
                    aria-label="Copy last reply"
                  >
                    <Copy className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={resetChat}
                    disabled={isTyping}
                    className="rounded-full p-2 text-[#555555] transition hover:bg-[#e10600]/12 hover:text-zinc-100 disabled:opacity-40"
                    title="Clear chat"
                    aria-label="Clear conversation"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="rounded-full p-2 text-[#555555] transition hover:bg-[#e10600]/12 hover:text-zinc-100"
                    aria-label="Close"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </header>

            <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
            <div
              ref={listRef}
              className="min-h-[6.5rem] flex-1 touch-pan-y space-y-3 overflow-y-auto overflow-x-hidden overscroll-contain border-b border-gold/20 bg-obsidian-card px-3 py-2.5 sm:min-h-[7.5rem] sm:px-4 sm:py-3 [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-gold/35 [&::-webkit-scrollbar-track]:bg-transparent"
            >
              <AnimatePresence initial={false}>
                {messages.map((msg) => (
                  <motion.div
                    key={msg.id}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.22 }}
                    className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[min(93%,100%)] min-w-0 rounded-2xl px-3.5 py-3 text-[15px] leading-[1.55] sm:px-4 ${
                        msg.role === "user"
                          ? "bg-neutral-950 text-zinc-100"
                          : "border border-gold/25 bg-obsidian-elevated text-zinc-100 shadow-[0_1px_3px_rgba(0,0,0,0.06)]"
                      }`}
                    >
                      <div className="mb-1.5 flex items-center justify-between gap-2">
                        <span className="flex items-center gap-1.5">
                          {msg.role === "user" ? (
                            <User className="h-3 w-3 shrink-0 opacity-70" strokeWidth={2} aria-hidden />
                          ) : (
                            <MessageCircle className="h-3 w-3 shrink-0 opacity-70" strokeWidth={2} aria-hidden />
                          )}
                          <span className="text-[10px] font-semibold tracking-wide text-current/80">
                            {msg.role === "user" ? "You" : "Assistant"}
                          </span>
                        </span>
                        <time
                          className="text-[10px] tabular-nums font-medium text-current/55"
                          dateTime={new Date(msg.createdAt).toISOString()}
                        >
                          {new Date(msg.createdAt).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </time>
                      </div>
                      {msg.role === "assistant" ? (
                        <div className="whitespace-pre-wrap break-words [overflow-wrap:anywhere]">
                          <RichAssistantText
                            text={msg.text}
                            onInternalNavigate={() => setOpen(false)}
                            onOpenSizeChart={() => setSizeChartOpen(true)}
                          />
                        </div>
                      ) : (
                        <p className="whitespace-pre-wrap break-words [overflow-wrap:anywhere]">{msg.text}</p>
                      )}
                      {msg.highlights && msg.highlights.length > 0 && (
                        <div className="mt-3 space-y-2 border-t border-black/[0.07] pt-3">
                          {msg.highlights.map((p) => (
                            <ProductHighlightCard
                              key={`${msg.id}-${p.id}`}
                              product={p}
                              onActivate={() => setOpen(false)}
                            />
                          ))}
                        </div>
                      )}
                      {msg.role === "assistant" && msg.followUps && msg.followUps.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-1.5 border-t border-black/[0.06] pt-3">
                          {msg.followUps.map((f) => (
                            <button
                              key={f.label}
                              type="button"
                              disabled={isTyping}
                              onClick={() => send(f.prompt)}
                              className="rounded-full border border-[#e10600]/30 bg-[#fff1f2] px-3 py-1.5 text-[11px] font-medium text-neutral-800 transition hover:bg-[#ffe4e6] disabled:opacity-50"
                            >
                              {f.label}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
              {isTyping && <TypingIndicator />}
            </div>
            </div>

            <div className="max-h-[min(38dvh,16rem)] shrink-0 overflow-y-auto overscroll-y-contain border-b border-gold/20 bg-obsidian-card px-3 py-3 sm:max-h-[min(34dvh,17.5rem)] sm:px-4 sm:py-4">
              <div className="mb-3 flex items-center gap-2 sm:mb-3.5 sm:gap-3">
                <div className="h-px min-w-[1rem] flex-1 bg-gradient-to-r from-transparent to-[#e10600]/45" />
                <Ruler className="h-3 w-3 shrink-0 text-[#e10600] sm:h-3.5 sm:w-3.5" strokeWidth={1.75} aria-hidden />
                <p className="shrink-0 text-center text-[11px] font-semibold tracking-wide text-zinc-500 sm:text-xs">
                  Size & style shortcuts
                </p>
                <Ruler className="h-3 w-3 shrink-0 text-[#e10600] sm:h-3.5 sm:w-3.5" strokeWidth={1.75} aria-hidden />
                <div className="h-px min-w-[1rem] flex-1 bg-gradient-to-l from-transparent to-[#e10600]/45" />
              </div>
              <div className="grid grid-cols-3 gap-2 sm:gap-2.5">
                {QUICK_MAIN.map((q) => (
                  <SuggestedChip key={q.label} item={q} disabled={isTyping} onPick={send} />
                ))}
              </div>
              <div className="mt-2 flex justify-center gap-2 sm:mt-2.5 sm:gap-2.5">
                {QUICK_TAIL.map((q) => (
                  <div key={q.label} className="w-[min(10.5rem,calc(50%-0.35rem))] min-w-0 sm:w-[min(11rem,calc(50%-0.4rem))]">
                    <SuggestedChip item={q} disabled={isTyping} onPick={send} />
                  </div>
                ))}
              </div>
              <div className="mt-3 flex gap-3 rounded-2xl border border-[#e10600]/28 bg-[#fff1f2]/90 px-3 py-3 sm:mt-3.5 sm:px-3.5 sm:py-3.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gold/45 bg-obsidian-card">
                  <Info className="h-4 w-4 text-[#e10600]" strokeWidth={1.75} aria-hidden />
                </div>
                <p className="min-w-0 text-left text-[12px] font-normal leading-snug text-[#555555] sm:text-[13px]">
                  {CATALOGUE_INFO}
                </p>
              </div>
            </div>

            <form
              className="shrink-0 border-t border-gold/25 bg-obsidian-card px-3 pb-[max(0.75rem,env(safe-area-inset-bottom,0px))] pt-2.5 sm:px-4 sm:pb-4 sm:pt-3"
              onSubmit={(e) => {
                e.preventDefault();
                send(input);
              }}
            >
              <div className="flex items-center gap-2">
                <textarea
                  ref={textareaRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={onComposerKeyDown}
                  disabled={isTyping}
                  rows={1}
                  placeholder="e.g. chest 92 waist 74 hips 100 — or party under $400"
                  className="min-h-[2.75rem] max-h-[160px] min-w-0 flex-1 resize-none rounded-xl border border-gold/35 bg-obsidian-elevated px-3 py-2.5 text-[15px] leading-snug text-zinc-100 placeholder:text-zinc-500 outline-none ring-gold/20 focus:ring-2 focus:ring-gold/35 sm:px-3.5 sm:py-2.5 disabled:cursor-not-allowed disabled:opacity-50"
                  aria-label="Message AI Assistant"
                />
                <button
                  type="submit"
                  disabled={isTyping || !input.trim()}
                  className="flex h-[2.75rem] w-[2.75rem] shrink-0 items-center justify-center rounded-xl bg-[#e10600] text-white shadow-md transition hover:bg-[#9b0000] disabled:opacity-40 sm:h-11 sm:w-11"
                  aria-label="Send"
                >
                  <Send className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-3 text-center text-[10px] leading-relaxed text-zinc-600 sm:text-[11px]">
                <span className="hidden sm:inline">Esc to close. </span>
                Size tips are conceptual — check the chart before you buy.
              </p>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {!open && (
        <motion.button
          type="button"
          onClick={() => setOpen(true)}
          whileTap={{ scale: 0.94 }}
          className="pointer-events-auto flex touch-manipulation items-center gap-2.5 self-start rounded-full border border-gold/40 bg-obsidian-card py-2.5 pl-3 pr-4 text-zinc-100 shadow-xl ring-2 ring-gold/25 ring-offset-2 ring-offset-obsidian transition hover:ring-gold/45 sm:py-3 sm:pl-3.5 sm:pr-5"
          aria-expanded={false}
          aria-label="Open AI Assistant"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gold text-obsidian sm:h-10 sm:w-10">
            <MessageCircle className="h-5 w-5" strokeWidth={1.75} aria-hidden />
          </span>
          <span className="text-left leading-tight">
            <span className="block text-[11px] font-bold uppercase tracking-[0.14em] text-gold">AI Assistant</span>
            <span className="block text-[10px] text-zinc-500">Size & style help</span>
          </span>
        </motion.button>
      )}
    </div>
    </>
  );
};

export default FashionChatbot;
