import { 
  FaFacebookF, 
  FaInstagram, 
  FaTiktok, 
  FaLinkedinIn, 
  FaPinterestP, 
  FaYoutube 
} from "react-icons/fa6";

const SocialMediaFooter = () => {
  const socialLinks = [
    { icon: <FaFacebookF />, href: "https://www.facebook.com/", label: "Facebook" },
    { icon: <FaInstagram />, href: "https://www.instagram.com/", label: "Instagram" },
    { icon: <FaTiktok />, href: "https://www.tiktok.com/", label: "TikTok" },
    { icon: <FaLinkedinIn />, href: "https://www.linkedin.com/", label: "LinkedIn" },
    { icon: <FaPinterestP />, href: "https://www.pinterest.com/", label: "Pinterest" },
    { icon: <FaYoutube />, href: "https://www.youtube.com/", label: "YouTube" },
  ];

  return (
    <footer className="w-full bg-[#f2e8da] pt-20">
      <div className="mx-auto max-w-[1440px] px-6 md:px-12">
        <div 
          className="flex justify-center items-center flex-col py-16 gap-8 transition-all duration-700" 
          style={{ backgroundColor: '#725841' }}
        >
          <div className="text-center space-y-2">
            <span className="text-[10px] font-bold tracking-[0.4em] text-white/50 uppercase block">
              Connect With The Atelier
            </span>
            <p className="text-2xl md:text-3xl font-serif italic text-white/90">
              Follow our <span className="font-light">journey</span>
            </p>
          </div>

          <div className="flex gap-8 md:gap-12 text-white/80">
            {socialLinks.map((social) => (
              <a 
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={social.label}
                className="text-lg hover:text-white hover:-translate-y-1 transition-all duration-300 ease-out"
              >
                {social.icon}
              </a>
            ))}
          </div>

          <div className="w-24 h-[1px] bg-white/20 mt-4"></div>
        </div>
      </div>
    </footer>
  );
};

export default SocialMediaFooter;