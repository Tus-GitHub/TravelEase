import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import WhatsAppConcierge from "@/components/layout/WhatsAppConcierge";
import ScrollProgress from "@/components/motion/ScrollProgress";
import PointerGlow from "@/components/motion/PointerGlow";
import { getCmsNavigation, getPublishedCmsPage } from "@/lib/server/published-cms";

// Pages under this layout are cached for 60 s (CDN/ISR). Publishing in the CMS clears the shared tag at once;
// pages that read cookies or the query string (booking, listings, weekend trips) stay per-request on their own.
export const revalidate = 60;

/** Chrome for every regular marketing/booking page: sticky navbar + footer. */
export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [cmsNavigation, home] = await Promise.all([getCmsNavigation(), getPublishedCmsPage("home")]);
  return (
    <>
      <div className="site-grain" aria-hidden />
      {/* The walk-in street has its own way around, so its window leaves these out (globals.css). */}
      <div className="site-chrome">
        <ScrollProgress />
        <PointerGlow />
        <Navbar cmsNavigation={cmsNavigation} header={home?.chrome?.header} />
      </div>
      {/* Clip reveal transforms without creating a separate scroll container. */}
      <div className="site-page-content overflow-x-clip">
        {children}
        <div className="site-chrome">
          <Footer cmsNavigation={cmsNavigation} chrome={home?.chrome} />
        </div>
      </div>
      <div className="site-chrome">
        <WhatsAppConcierge />
      </div>
    </>
  );
}
