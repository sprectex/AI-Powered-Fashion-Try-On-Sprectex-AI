import {
  FaFacebookF,
  FaInstagram,
  FaTiktok,
  FaLinkedinIn,
  FaPinterestP,
  FaYoutube,
  FaWhatsapp,
  FaLink,
} from "react-icons/fa6";
import toast from "react-hot-toast";
import {
  copyLinkForShare,
  facebookShareUrl,
  getSiteUrl,
  linkedInShareUrl,
  pinterestShareUrl,
  whatsappShareUrl,
} from "../utils/socialShare";

const SHARE_TEXT =
  "Discover Lamsah Mirror — AI fashion try-on & couture shopping.";

type SocialItem =
  | {
      label: string;
      icon: JSX.Element;
      kind: "link";
      href: string;
    }
  | {
      label: string;
      icon: JSX.Element;
      kind: "copy";
    };

const SocialMediaFooter = () => {
  const url = typeof window !== "undefined" ? getSiteUrl() : "http://localhost:5173";
  const textWithUrl = `${SHARE_TEXT}\n\n${url}`;

  const socialLinks: SocialItem[] = [
    {
      label: "Facebook",
      icon: <FaFacebookF />,
      kind: "link",
      href: facebookShareUrl(url),
    },
    {
      label: "WhatsApp",
      icon: <FaWhatsapp />,
      kind: "link",
      href: whatsappShareUrl(textWithUrl),
    },
    {
      label: "LinkedIn",
      icon: <FaLinkedinIn />,
      kind: "link",
      href: linkedInShareUrl(url),
    },
    {
      label: "Pinterest",
      icon: <FaPinterestP />,
      kind: "link",
      href: pinterestShareUrl(url, SHARE_TEXT),
    },
    { label: "Instagram", icon: <FaInstagram />, kind: "copy" },
    { label: "TikTok", icon: <FaTiktok />, kind: "copy" },
    { label: "YouTube", icon: <FaYoutube />, kind: "copy" },
    { label: "Copy link", icon: <FaLink />, kind: "copy" },
  ];

  const onCopy = async () => {
    const ok = await copyLinkForShare(getSiteUrl());
    if (ok) {
      toast.success("Link copied! Paste it anywhere to share.");
    } else {
      toast.error("Copy failed — select and copy from the address bar");
    }
  };

  return (
    <footer className="w-full bg-[#eceae6] pt-20">
      <div className="mx-auto max-w-[1440px] px-6 md:px-12">
        <div
          className="relative z-10 flex justify-center items-center flex-col py-16 gap-8 transition-all duration-700"
          style={{ backgroundColor: "#725841" }}
        >
          <div className="text-center space-y-2">
            <span className="text-[10px] font-bold tracking-[0.4em] text-white/50 uppercase block">
              Share The Atelier
            </span>
            <p className="text-2xl md:text-3xl font-serif italic text-white/90">
              Share our <span className="font-light">journey</span>
            </p>
            <p className="text-[11px] text-white/45 tracking-wide max-w-md mx-auto pt-1">
              Tap an icon to share. Instagram / TikTok / YouTube / Copy link copies
              the site URL to your clipboard.
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-8 md:gap-12 text-white/80">
            {socialLinks.map((social) =>
              social.kind === "link" ? (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Share via ${social.label}`}
                  title={`Share via ${social.label}`}
                  className="text-lg hover:text-white hover:-translate-y-1 transition-all duration-300 ease-out"
                  onClick={(e) => {
                    // Localhost URL often fails on Facebook/LinkedIn scrapers — still open + copy backup
                    const isLocal =
                      /localhost|127\.0\.0\.1|192\.168\./i.test(window.location.hostname);
                    if (isLocal && (social.label === "Facebook" || social.label === "LinkedIn")) {
                      e.preventDefault();
                      void copyLinkForShare(getSiteUrl()).then((ok) => {
                        if (ok) {
                          toast.success(
                            `${social.label} can't preview localhost — link copied. Paste it after publishing, or use WhatsApp / Copy link.`
                          );
                        }
                        // Still try opening the share dialog
                        window.open(social.href, "_blank", "noopener,noreferrer");
                      });
                      return;
                    }
                    toast.success(`Opening ${social.label}…`);
                  }}
                >
                  {social.icon}
                </a>
              ) : (
                <button
                  key={social.label}
                  type="button"
                  onClick={() => void onCopy()}
                  aria-label={`${social.label}`}
                  title={social.label}
                  className="text-lg hover:text-white hover:-translate-y-1 transition-all duration-300 ease-out"
                >
                  {social.icon}
                </button>
              )
            )}
          </div>

          <div className="w-24 h-[1px] bg-white/20 mt-4" />
        </div>
      </div>
    </footer>
  );
};

export default SocialMediaFooter;
