import SocialMediaFooter from "./SocialMediaFooter";
import { HiChevronDown } from "react-icons/hi2";
import { Link } from "react-router-dom";

const Footer = () => {
  const currentYear = new Date().getFullYear();

  const footerLinks = {
    clientService: [
      { name: "After-sale Service", link: "/service" },
      { name: "Free Insurance", link: "/insurance" },
      { name: "Order Tracking", link: "/order-history" },
    ],
    ourBrand: [
      { name: "The Company", link: "/about" },
      { name: "The Excellence", link: "/excellence" },
      { name: "International Awards", link: "/awards" },
      { name: "Our Story", link: "/story" },
    ],
    collections: [
      { name: "Special Edition", link: "/special" },
      { name: "Summer Edition", link: "/summer" },
      { name: "Unique Collection", link: "/unique" },
    ],
  };

  const linkStyle = "text-[13px] text-black/50 hover:text-black transition-colors duration-300 tracking-wide font-light";
  const titleStyle = "text-[11px] font-bold uppercase tracking-[0.3em] text-black mb-6";

  return (
    <>
      <SocialMediaFooter />
      <footer className="bg-[#f2e8da] pt-24 pb-12">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12">
          
          {/* Main Links Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-16 text-center border-b border-black/5 pb-20">
            
            <div className="flex flex-col items-center">
              <h3 className={titleStyle}>Client Service</h3>
              <ul className="space-y-3">
                {footerLinks.clientService.map((item) => (
                  <li key={item.name}><Link to={item.link} className={linkStyle}>{item.name}</Link></li>
                ))}
              </ul>
            </div>

            <div className="flex flex-col items-center">
              <h3 className={titleStyle}>Our Brand</h3>
              <ul className="space-y-3">
                {footerLinks.ourBrand.map((item) => (
                  <li key={item.name}><Link to={item.link} className={linkStyle}>{item.name}</Link></li>
                ))}
              </ul>
            </div>

            <div className="flex flex-col items-center">
              <h3 className={titleStyle}>Luxury Clothing</h3>
              <ul className="space-y-3">
                {footerLinks.collections.map((item) => (
                  <li key={item.name}><Link to={item.link} className={linkStyle}>{item.name}</Link></li>
                ))}
              </ul>
            </div>
          </div>

          {/* Branding & Legal Section */}
          <div className="mt-20 flex flex-col items-center">
            <button className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-black/60 hover:text-black transition-all mb-12">
              Worldwide / English <HiChevronDown className="text-sm" />
            </button>

            <h2 className="text-7xl md:text-9xl font-serif text-black/90 tracking-tighter mb-12 select-none">
              Lamsah <span className="italic font-light text-black/40">Mirror</span>
            </h2>

            <div className="w-full flex flex-col md:flex-row justify-between items-center gap-8 pt-8 border-t border-black/5">
              <p className="text-[10px] text-black/40 uppercase tracking-widest">
                © {currentYear} All rights reserved
              </p>

              <ul className="flex gap-8 text-[10px] font-bold uppercase tracking-widest text-black/40">
                <li className="hover:text-black cursor-pointer transition-colors">Cookie Policy</li>
                <li className="hover:text-black cursor-pointer transition-colors">Privacy Policy</li>
                <li className="hover:text-black cursor-pointer transition-colors">Legal Notes</li>
              </ul>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
};

export default Footer;