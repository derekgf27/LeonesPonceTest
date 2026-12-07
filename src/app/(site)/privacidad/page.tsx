import type { Metadata } from "next";
import { PageMasthead } from "@/components/ciudad/PageMasthead";
import { Tx } from "@/components/ciudad/T";
import {
  PRIVACY_INTRO,
  PRIVACY_SECTIONS,
  PRIVACY_UPDATED,
} from "@/content/privacy";
import { getSettings } from "@/lib/data";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = {
  title: "Política de privacidad",
  description:
    "Qué datos recoge el sitio de los Leones de Ponce, para qué los usamos y con quién los compartimos.",
  alternates: { canonical: "/privacidad" },
};

const H2 =
  "mt-12 mb-4 border-t-[3px] border-ink pt-3 font-wordmark text-3xl leading-tight uppercase";

export default async function PrivacidadPage() {
  const settings = await getSettings();
  const updated = `${PRIVACY_UPDATED}T12:00:00-04:00`;
  const updatedEn = new Intl.DateTimeFormat("en-US", {
    dateStyle: "long",
    timeZone: "America/Puerto_Rico",
  }).format(new Date(updated));

  return (
    <>
      <PageMasthead
        title={<Tx es="Política de privacidad" en="Privacy policy" />}
        intro={<Tx es={PRIVACY_INTRO.es} en={PRIVACY_INTRO.en} />}
      />

      <article className="container-x pb-20">
        <div className="max-w-3xl text-lg leading-relaxed text-ink/90">
          <p className="text-base text-ink/75">
            <Tx
              es={`Última actualización: ${formatDate(updated)}`}
              en={`Last updated: ${updatedEn}`}
            />
          </p>

          {PRIVACY_SECTIONS.map((s) => (
            <section key={s.id} aria-labelledby={`privacidad-${s.id}`}>
              <h2 id={`privacidad-${s.id}`} className={H2}>
                <Tx es={s.title.es} en={s.title.en} />
              </h2>
              {s.paragraphs?.map((p, i) => (
                <p key={i} className="my-4">
                  <Tx es={p.es} en={p.en} />
                </p>
              ))}
              {s.items?.length ? (
                <ul className="my-4 list-disc space-y-2 pl-6 marker:text-crimson">
                  {s.items.map((item, i) => (
                    <li key={i}>
                      <Tx es={item.es} en={item.en} />
                    </li>
                  ))}
                </ul>
              ) : null}
              {s.after?.map((p, i) => (
                <p key={i} className="my-4">
                  <Tx es={p.es} en={p.en} />
                </p>
              ))}
            </section>
          ))}

          <section aria-labelledby="privacidad-contacto">
            <h2 id="privacidad-contacto" className={H2}>
              <Tx es="Contacto" en="Contact" />
            </h2>
            <address className="whitespace-pre-line not-italic">
              Leones de Ponce
              {"\n"}
              {settings.address}
              {"\n"}
              <a
                href={`tel:${settings.phone.replace(/[^\d+]/g, "")}`}
                className="font-semibold text-crimson underline decoration-2 underline-offset-4"
              >
                {settings.phone}
              </a>
              {settings.contactEmail ? (
                <>
                  {"\n"}
                  <a
                    href={`mailto:${settings.contactEmail}`}
                    className="font-semibold text-crimson underline decoration-2 underline-offset-4"
                  >
                    {settings.contactEmail}
                  </a>
                </>
              ) : null}
            </address>
          </section>
        </div>
      </article>
    </>
  );
}
