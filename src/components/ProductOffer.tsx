const offers = [
  {
    id: "studio",
    label: "01",
    title: "Virtual Try-On Studio",
    text: "A branded studio where a shopper uploads a photo, picks a look from your catalogue, and sees the garment on their own body before they decide.",
  },
  {
    id: "plugin",
    label: "02",
    title: "Store Plugin",
    text: "Add a Try-On button to product pages on your online store. The shopper stays on your site, uploads a photo, and sees your garment fitted to them.",
  },
  {
    id: "api",
    label: "03",
    title: "Try-On API",
    text: "Connect Sprectex AI to a custom website, app, or marketplace. Send a person image and a garment image, and receive the try-on result in your own flow.",
  },
  {
    id: "kiosk",
    label: "04",
    title: "In-Store Kiosk",
    text: "A touchscreen in the boutique or showroom. The customer captures a photo, chooses pieces from your catalogue, and reviews the try-on on the kiosk with staff nearby.",
  },
];

const ProductOffer = () => (
  <section id="products" className="section-pad border-t border-[rgba(225,6,0,0.12)] bg-white" aria-labelledby="products-heading">
    <div className="page-wrap">
      <div className="mb-16 max-w-3xl md:mb-20">
        <p className="section-label mb-5">What we sell</p>
        <h2 id="products-heading" className="section-title">
          AI fashion try-on for <span className="text-gold">brands and stores</span>
        </h2>
        <p className="section-subtitle mt-6 max-w-2xl">
          Sprectex AI does not sell clothing. We sell the try-on system your customers use to see your garments on themselves — online, through a plugin or API, or on a kiosk in store.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-8">
        {offers.map((offer) => (
          <article key={offer.id} className="premium-card bg-[#fff8f8] p-8 md:p-12">
            <p className="mb-8 text-[11px] font-bold tracking-[0.28em] text-gold">{offer.label}</p>
            <h3 className="text-2xl font-semibold tracking-tight text-[#1a1214] md:text-[1.75rem]">{offer.title}</h3>
            <p className="mt-4 text-base leading-relaxed text-[#5c4a4e]">{offer.text}</p>
          </article>
        ))}
      </div>
    </div>
  </section>
);

export default ProductOffer;
