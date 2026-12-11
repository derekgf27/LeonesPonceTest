import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowIcon,
  FacebookIcon,
  InstagramIcon,
  MailIcon,
  PhoneIcon,
  PinIcon,
  XIcon,
  YoutubeIcon,
} from "@/components/icons";
import { PageMasthead } from "@/components/ciudad/PageMasthead";
import { getSettings } from "@/lib/data";
import { isNewsletterConfigured } from "@/lib/newsletter";
import { Tx } from "@/components/ciudad/T";

export const metadata: Metadata = {
  title: "Contacto",
  description: "Teléfono, dirección y redes sociales de los Leones de Ponce.",
  alternates: { canonical: "/contacto" },
};

export default async function ContactoPage() {
  const settings = await getSettings();
  const mapQuery = encodeURIComponent(settings.address.replace(/\n/g, ", "));
  const social = [
    { href: settings.social.facebook, label: "Facebook", Icon: FacebookIcon },
    { href: settings.social.instagram, label: "Instagram", Icon: InstagramIcon },
    { href: settings.social.x, label: "X", Icon: XIcon },
    { href: settings.social.youtube, label: "YouTube", Icon: YoutubeIcon },
  ];
  const shortcuts = [
    { href: "/boletos", label: <Tx es="Boletos y grupos" en="Tickets & groups" /> },
    { href: "/auspiciadores", label: <Tx es="Auspicios" en="Sponsorships" /> },
    ...(settings.storeOpen ? [{ href: "/tienda?utm_content=contacto", label: <Tx es="Tienda oficial" en="Official shop" /> }] : []),
    ...(isNewsletterConfigured() ? [{ href: "#newsletter", label: <Tx es="Boletín de la manada" en="Newsletter" /> }] : []),
  ];
  const label = "font-heritage text-xs tracking-[0.24em] uppercase sm:text-[0.8125rem]";

  return (
    <>
      <PageMasthead
        title={<Tx es="Contacto" en="Contact" />}
        intro={<Tx es="¿Preguntas sobre boletos, auspicios, prensa o la tienda? Estamos en Ponce." en="Questions about tickets, sponsorships, press or the shop? We're in Ponce." />}
      />

      <section aria-label="Datos de contacto" className="container-x grid gap-12 py-14 lg:grid-cols-[1fr_1.25fr] lg:py-20">
        <div className="flex flex-col">
          <a
            href={`tel:${settings.phone.replace(/[^\d+]/g, "")}`}
            className="group flex items-center gap-5 border-t-[3px] border-ink py-6"
          >
            <span className="grid size-12 shrink-0 place-items-center bg-crimson text-white">
              <PhoneIcon className="size-5" />
            </span>
            <span>
              <span className={`mb-1.5 block ${label}`}><Tx es="Teléfono" en="Phone" /></span>
              <span className="font-display text-[clamp(2.25rem,11vw,3rem)] leading-none whitespace-nowrap group-hover:underline group-hover:decoration-crimson group-hover:decoration-2 group-hover:underline-offset-4">
                {settings.phone}
              </span>
            </span>
          </a>
          {settings.contactEmail && (
            <a href={`mailto:${settings.contactEmail}`} className="group flex items-center gap-5 border-t border-ink/30 py-6">
              <span className="grid size-12 shrink-0 place-items-center bg-ink text-bone">
                <MailIcon className="size-5" />
              </span>
              <span className="min-w-0">
                <span className={`block ${label}`}>Email</span>
                <span className="block truncate text-xl font-semibold group-hover:underline group-hover:underline-offset-4">
                  {settings.contactEmail}
                </span>
              </span>
            </a>
          )}
          <div className="flex items-start gap-5 border-t border-ink/30 py-6">
            <span className="grid size-12 shrink-0 place-items-center bg-ink text-bone">
              <PinIcon className="size-5" />
            </span>
            <span>
              <span className={`block ${label}`}><Tx es="Casa de los Leones" en="Home of the Leones" /></span>
              <span className="mt-1 block font-wordmark text-2xl leading-tight whitespace-pre-line">{settings.address}</span>
            </span>
          </div>
          <div className="border-t border-ink/30 py-6">
            <p className={`mb-4 ${label}`}><Tx es="Síguenos" en="Follow us" /></p>
            <ul className="flex gap-3">
              {social.map(({ href, label: name, Icon }) => (
                <li key={name}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener"
                    aria-label={name}
                    className="grid size-12 place-items-center border-2 border-ink transition hover:bg-ink hover:text-bone"
                  >
                    <Icon className="size-5" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <ul className="grid grid-cols-1 border-t-[3px] border-ink sm:grid-cols-2">
            {shortcuts.map((s) => (
              <li key={s.href} className="border-b border-ink/30">
                <Link
                  href={s.href}
                  className="group flex min-h-14 items-center justify-between gap-2 pr-2 text-sm font-bold tracking-[0.12em] uppercase"
                >
                  {s.label}
                  <ArrowIcon className="size-4 shrink-0 transition group-hover:translate-x-1" />
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="min-h-[24rem] border-[3px] border-ink p-1.5">
          <iframe
            src={`https://www.google.com/maps?q=${mapQuery}&output=embed`}
            title="Mapa del Auditorio Juan Pachín Vicéns"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="size-full min-h-[24rem] grayscale"
          />
        </div>
      </section>
    </>
  );
}
