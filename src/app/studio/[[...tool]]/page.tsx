import { isSanityConfigured } from "@/sanity/env";
import { Studio } from "./Studio";

export { metadata, viewport } from "next-sanity/studio";

export async function generateStaticParams() {
  return [{ tool: [] }];
}

export default function StudioPage() {
  if (!isSanityConfigured) {
    return (
      <main className="grid min-h-screen place-items-center bg-ink p-8 text-white">
        <div className="max-w-lg space-y-4">
          <h1 className="font-display text-4xl uppercase">Sanity no está configurado</h1>
          <p className="text-white/70">
            Crea un proyecto en sanity.io/manage y agrega <code>NEXT_PUBLIC_SANITY_PROJECT_ID</code> y{" "}
            <code>NEXT_PUBLIC_SANITY_DATASET</code> a <code>.env.local</code>. Mientras tanto, el sitio usa el contenido
            importado de <code>src/content/seed.json</code>.
          </p>
        </div>
      </main>
    );
  }
  return <Studio />;
}
