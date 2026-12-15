import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { RetiredProfile } from "@/components/ciudad/RetiredProfile";
import { getRetiredNumber, getRetiredNumbers } from "@/lib/data";
import { seasonsFor, toLegend } from "@/lib/retired-numbers";
import { SHARE_IMAGE } from "@/lib/share-image";

/** Cache Components needs at least one path; before the Panel has any, this one is a 404. */
const NONE = "sin-numeros";

export async function generateStaticParams() {
  const list = await getRetiredNumbers();
  return list.length ? list.map((r) => ({ numero: r.number })) : [{ numero: NONE }];
}

export async function generateMetadata({ params }: PageProps<"/historia/retirados/[numero]">): Promise<Metadata> {
  const { numero } = await params;
  const r = await getRetiredNumber(numero);
  if (!r) return {};
  const desc = `El #${r.number} de ${r.name}${r.years ? ` (${r.years})` : ""}, retirado por los Leones de Ponce${r.retiredYear ? ` en ${r.retiredYear}` : ""}.`;
  return {
    title: `#${r.number} ${r.name}`,
    description: desc,
    alternates: { canonical: `/historia/retirados/${r.number}` },
    openGraph: { title: `#${r.number} ${r.name} | Leones de Ponce`, description: desc, images: [r.photo ?? SHARE_IMAGE] },
  };
}

export default function RetiredPage({ params }: PageProps<"/historia/retirados/[numero]">) {
  return (
    <Suspense fallback={<div className="container-x min-h-[70svh] py-16" />}>
      <RetiredContent params={params} />
    </Suspense>
  );
}

async function RetiredContent({ params }: { params: PageProps<"/historia/retirados/[numero]">["params"] }) {
  const { numero } = await params;
  const [r, all] = await Promise.all([getRetiredNumber(numero), getRetiredNumbers()]);
  if (!r) notFound();
  return <RetiredProfile r={toLegend(r)} all={all.map(toLegend)} seasons={seasonsFor(r.name, r.fullName)} />;
}
