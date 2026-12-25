import { useRef, useState } from "react";

const shopperSteps = [
  {
    step: "01",
    title: "Add a photo",
    text: "The shopper uploads a full-body photo, or captures one on a kiosk camera.",
  },
  {
    step: "02",
    title: "Choose a garment",
    text: "They pick a look from the brand catalogue, plugin product page, or kiosk menu.",
  },
  {
    step: "03",
    title: "See the try-on",
    text: "Sprectex AI maps the body and returns the garment on that person. The shopper can compare before and after.",
  },
];

const deploySteps = [
  {
    title: "Website plugin",
    text: "Install the plugin on the store. Each product page gets a Try-On action. The shopper never leaves checkout on your site.",
  },
  {
    title: "API",
    text: "Your developers send the customer photo and the garment image. The API returns the try-on image for your app, site, or marketplace.",
  },
  {
    title: "Kiosk",
    text: "Place a screen in store. The customer starts a session, takes a photo, selects outfits, and views results on the kiosk. Staff can help, and the purchase stays with your store.",
  },
];

const AboutVirtualTryOn = () => {
  const [sliderPosition, setSliderPosition] = useState(50);
  const sliderRef = useRef<HTMLDivElement>(null);

  const handleMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!sliderRef.current) return;
    const rect = sliderRef.current.getBoundingClientRect();
    const x = "touches" in e ? e.touches[0].clientX : e.clientX;
    const position = ((x - rect.left) / rect.width) * 100;
    setSliderPosition(Math.max(0, Math.min(100, position)));
  };

  return (
    <section className="section-pad border-t border-[rgba(225,6,0,0.12)] bg-[#fff5f6]" aria-labelledby="how-heading">
      <div className="page-wrap">
        <div className="mb-16 max-w-3xl md:mb-20">
          <p className="section-label mb-5">How it works</p>
          <h2 id="how-heading" className="section-title">
            From photo to <span className="text-gold">fitted look</span>
          </h2>
          <p className="section-subtitle mt-6">
            The same try-on engine runs in the studio, on a store plugin, through the API, and on an in-store kiosk.
          </p>
        </div>

        <div className="mb-20 grid grid-cols-1 gap-6 md:grid-cols-3 md:gap-8">
          {shopperSteps.map((item) => (
            <article key={item.step} className="premium-card p-8 md:p-10">
              <p className="text-[11px] font-bold tracking-[0.28em] text-gold">{item.step}</p>
              <h3 className="mt-6 text-xl font-semibold text-[#1a1214] md:text-2xl">{item.title}</h3>
              <p className="mt-4 text-base leading-relaxed text-[#5c4a4e]">{item.text}</p>
            </article>
          ))}
        </div>

        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <h3 className="text-2xl font-semibold tracking-tight text-[#1a1214] md:text-3xl">Where it is deployed</h3>
            <div className="mt-8 space-y-8">
              {deploySteps.map((item) => (
                <div key={item.title} className="border-t border-[rgba(225,6,0,0.12)] pt-6">
                  <h4 className="text-sm font-bold uppercase tracking-[0.16em] text-[#1a1214]">{item.title}</h4>
                  <p className="mt-3 text-base leading-relaxed text-[#5c4a4e]">{item.text}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7">
            <div
              ref={sliderRef}
              className="relative aspect-[4/5] w-full cursor-ew-resize overflow-hidden border border-[rgba(225,6,0,0.12)] bg-black select-none md:aspect-[16/11]"
              onMouseMove={handleMove}
              onTouchMove={handleMove}
            >
              <img src="/assets/before.png" alt="Before try-on" className="absolute inset-0 h-full w-full object-cover" draggable={false} />
              <div className="absolute inset-0 overflow-hidden" style={{ clipPath: `inset(0 ${100 - sliderPosition}% 0 0)` }}>
                <img src="/assets/after.png" alt="After try-on" className="absolute inset-0 h-full w-full object-cover" draggable={false} />
              </div>
              <div
                className="pointer-events-none absolute top-0 bottom-0 z-20 flex items-center justify-center"
                style={{ left: `${sliderPosition}%`, transform: "translateX(-50%)" }}
              >
                <div className="h-full w-px bg-[#e10600]" />
              </div>
            </div>
            <div className="mt-5 flex items-center justify-between text-[10px] font-bold tracking-[0.2em] text-[#8a6d73]">
              <span>BEFORE</span>
              <span className="text-gold">DRAG TO COMPARE</span>
              <span>AFTER</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutVirtualTryOn;
