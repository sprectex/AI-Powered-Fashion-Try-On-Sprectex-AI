const OFFICIAL_SITE = "https://www.sprectexai.com";

type OfficialSiteLinkProps = {
  className?: string;
  children?: React.ReactNode;
};

const OfficialSiteLink = ({ className, children }: OfficialSiteLinkProps) => (
  <a
    href={OFFICIAL_SITE}
    target="_blank"
    rel="noopener noreferrer"
    className={className}
  >
    {children ?? "www.sprectexai.com"}
  </a>
);

export { OFFICIAL_SITE };
export default OfficialSiteLink;
