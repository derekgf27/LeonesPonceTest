"use client";

import { useEffect } from "react";

/**
 * Panel error screen. The usual cause is a dropped connection to Sanity ("fetch failed"),
 * so staff get a plain explanation and a retry instead of a crash page.
 */
export default function PanelError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const network = error instanceof Error && /fetch failed|ECONN|ETIMEDOUT|ENOTFOUND|EAI_AGAIN|network/i.test(`${error.message} ${String(error.cause ?? "")}`);

  return (
    <main className="container-x grid min-h-[60vh] place-items-center py-16">
      <div role="alert" className="max-w-lg border-t-[3px] border-ink pt-6">
        <p className="font-heritage text-xs tracking-[0.24em] uppercase sm:text-[0.8125rem]">Panel de staff</p>
        <h1 className="mt-2 font-wordmark text-4xl leading-none uppercase">
          {network ? "Sin conexión con el contenido" : "Algo salió mal"}
        </h1>
        <p className="mt-4 text-lg leading-snug">
          {network
            ? "El Panel no pudo comunicarse con la base de contenido (Sanity). Suele ser un problema momentáneo de internet. Nada se perdió."
            : "Ocurrió un error inesperado al cargar el Panel. Nada se perdió."}
        </p>
        <p className="mt-2 text-ink/80">Revisa tu conexión y vuelve a intentarlo. Si sigue pasando, avísale al administrador del sitio.</p>
        <button
          type="button"
          onClick={() => retry()}
          className="mt-8 inline-flex min-h-12 items-center bg-crimson px-7 font-bold tracking-[0.12em] text-white uppercase shadow-[5px_5px_0_var(--color-ink)] transition hover:-translate-y-0.5"
        >
          Reintentar
        </button>
      </div>
    </main>
  );
}
