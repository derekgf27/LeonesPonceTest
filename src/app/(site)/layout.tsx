import { SponsorRibbon } from "@/components/ciudad/SponsorRibbon";
import { Tx } from "@/components/ciudad/T";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { getNow, getSettings, getSponsors } from "@/lib/data";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [settings, now, sponsors] = await Promise.all([getSettings(), getNow(), getSponsors()]);

  return (
    <>
      <a
        href="#contenido"
        className="sr-only z-[60] bg-ink px-4 py-2 text-bone focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        <Tx es="Saltar al contenido" en="Skip to content" />
      </a>
      <div className="relative overflow-x-clip">
        <Header ticketsHref="/boletos" storeHref="/tienda?utm_content=header" social={settings.social} />
        <main id="contenido">{children}</main>
        <Footer settings={settings} year={new Date(now).getFullYear()} />
      </div>
      <SponsorRibbon sponsors={sponsors} />
    </>
  );
}
