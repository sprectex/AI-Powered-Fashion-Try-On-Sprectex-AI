import OfficialSiteLink from "./OfficialSiteLink";

const BrandLabel = () => (
  <div className="brand-label-bar" role="banner">
    <div className="brand-label-home">
      <img
        className="brand-label-logo"
        src="/assets/sprectex-logo.png"
        alt="Sprectex AI"
      />
      <p className="brand-label-text">
        <span className="brand-label-ai">SPRECTEX</span>
        <span className="brand-label-mirror">AI</span>
      </p>
    </div>
    <OfficialSiteLink className="brand-visit">
      Visit www.sprectexai.com
    </OfficialSiteLink>
  </div>
);

export default BrandLabel;
