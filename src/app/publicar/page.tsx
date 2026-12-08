import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import {
  deleteAccount,
  deleteGame,
  deleteInquiry,
  deleteMedia,
  deletePlayer,
  deletePost,
  deleteSponsor,
  logout,
  setInquiryStatus,
  updateAccount,
} from "@/app/publicar/actions";
import { PanelAlert } from "@/components/panel/Alert";
import {
  AnnouncementForm,
  ChangeOwnPasswordForm,
  CreateAccountForm,
  DeleteButton,
  DiscardDraftButton,
  GameForm,
  LoginForm,
  MediaForm,
  NewsForm,
  NextGameForm,
  PlayerForm,
  ResetPasswordForm,
  SponsorForm,
  StandingsEditor,
  type GameFormValues,
  type NewsFormValues,
} from "@/components/panel/forms";
import { CATEGORY_LABEL } from "@/lib/format";
import { SPONSOR_INTERESTS } from "@/lib/inquiries";
import { blocksToPlainText, isoToPrLocal } from "@/lib/panel/format";
import {
  countNewInquiries,
  getPanelGame,
  getPanelPlayer,
  getPanelPost,
  getPanelSettings,
  getPanelSponsor,
  listActivity,
  listInquiries,
  listPanelAccounts,
  listPanelGames,
  listPanelMedia,
  listPanelPlayers,
  listPanelPosts,
  listPanelSponsors,
  listPanelStandings,
  listPanelTeams,
  POSTS_PER_PAGE,
  type PanelInquiry,
} from "@/lib/panel/queries";
import { getPanelUser, getWriteClient, MASTER_ID, masterKeyUsable, type PanelUser } from "@/lib/publicar";

export const metadata: Metadata = {
  title: "Panel",
  robots: { index: false, follow: false },
};

type Search = { s?: string; edit?: string; nuevo?: string; q?: string; p?: string; ok?: string; err?: string; k?: string };

const SECTIONS = [
  ["noticias", "Noticias"],
  ["juegos", "Juegos"],
  ["posiciones", "Posiciones"],
  ["plantel", "Roster"],
  ["auspiciadores", "Auspiciadores"],
  ["solicitudes", "Solicitudes"],
  ["anuncio", "Anuncio"],
  ["media", "Media"],
  ["usuarios", "Usuarios"],
  ["actividad", "Actividad"],
  ["cuenta", "Mi cuenta"],
] as const;
// Sponsors (contracts), inquiries (people's contact details, sales leads) and the activity log are for admins.
const ADMIN_ONLY = new Set<string>(["auspiciadores", "solicitudes", "usuarios", "actividad"]);

const fmt = (iso: string, opts: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("es-PR", { timeZone: "America/Puerto_Rico", ...opts }).format(new Date(iso)).replace(/[  ]/g, " ");

export default function PanelPage({ searchParams }: { searchParams: Promise<Search> }) {
  return (
    <main className="min-h-svh bg-bone text-ink">
      <Suspense fallback={<div className="container-x py-20 text-center text-ink/70">Cargando…</div>}>
        <Panel searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Panel({ searchParams }: { searchParams: Promise<Search> }) {
  // Everything in the Panel is per-request (session, drafts, "now" defaults): never prerender it.
  await connection();
  const sp = await searchParams;
  const user = await getPanelUser();
  if (!user) {
    return (
      <div className="container-x py-16 text-center">
        <Image src="/brand/logo-mascot.png" alt="" width={64} height={69} className="mx-auto h-16 w-auto" />
        <h1 className="mt-6 font-wordmark text-5xl uppercase">Panel</h1>
        <p className="mt-2 text-ink/80">Publica noticias, resultados y anuncios del sitio de los Leones.</p>
        <LoginForm masterHint={await masterKeyUsable()} />
      </div>
    );
  }

  // First sign-in with a temporary password: nothing else until they choose their own (the server enforces it too).
  if (user.mustChangePassword) {
    return (
      <div className="container-x py-16">
        <div className="mx-auto max-w-md">
          <Image src="/brand/logo-mascot.png" alt="" width={64} height={69} className="h-16 w-auto" />
          <h1 className="mt-6 font-wordmark text-5xl uppercase">Crea tu contraseña</h1>
          <p className="mt-3 mb-8 text-lg text-ink/80">
            Hola, {user.name}. Entraste con una contraseña temporal. Escoge una propia para usar el Panel.
          </p>
          <ChangeOwnPasswordForm temporary />
          <form action={logout} className="mt-8">
            <button type="submit" className="min-h-11 text-sm font-bold tracking-[0.12em] uppercase underline-offset-4 hover:underline">
              Salir
            </button>
          </form>
        </div>
      </div>
    );
  }

  const visible = SECTIONS.filter(([k]) => user.role === "admin" || !ADMIN_ONLY.has(k));
  const section = visible.some(([k]) => k === sp.s) ? sp.s! : "noticias";
  const configured = Boolean(getWriteClient());
  const freshRequests = configured && user.role === "admin" ? await countNewInquiries() : 0;

  return (
    <>
      <header className="cd-dark sticky top-0 z-20 border-b-[3px] border-crimson bg-ink text-bone">
        <div className="container-x flex min-h-16 flex-wrap items-center gap-x-6 gap-y-2 py-2">
          <Link href="/publicar" className="flex items-center gap-3">
            <Image src="/brand/logo-mascot.png" alt="" width={40} height={43} className="h-10 w-auto" />
            <span className="font-wordmark text-xl uppercase">Panel</span>
          </Link>
          <nav aria-label="Secciones del panel" className="order-3 w-full sm:order-none sm:w-auto">
            <ul className="flex flex-wrap gap-1">
              {visible.map(([key, label]) => (
                <li key={key}>
                  <Link
                    href={`/publicar?s=${key}`}
                    aria-current={section === key ? "page" : undefined}
                    className={
                      section === key
                        ? "inline-flex min-h-11 items-center px-3 text-sm font-bold tracking-[0.12em] uppercase underline decoration-crimson decoration-[3px] underline-offset-8"
                        : "inline-flex min-h-11 items-center px-3 text-sm font-bold tracking-[0.12em] text-bone/80 uppercase hover:text-white"
                    }
                  >
                    {label}
                    {key === "solicitudes" && freshRequests > 0 ? (
                      <span className="ml-1.5 inline-grid min-w-6 place-items-center bg-crimson px-1.5 text-xs leading-6 text-white tabular-nums">
                        {freshRequests}
                        <span className="sr-only"> nuevas</span>
                      </span>
                    ) : null}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <Link href="/publicar?s=cuenta" className="hidden min-h-11 flex-col justify-center px-2 text-right leading-tight sm:flex">
              <span className="text-sm font-semibold">{user.name}</span>
              <span className="text-xs tracking-[0.12em] text-bone/75 uppercase">{user.role === "admin" ? "Administrador" : "Editor"}</span>
            </Link>
            <Link href="/" target="_blank" className="inline-flex min-h-11 items-center px-3 text-sm font-bold tracking-[0.12em] uppercase hover:underline">
              Ver sitio ↗
            </Link>
            <form action={logout}>
              <button type="submit" className="inline-flex min-h-11 items-center border border-bone/40 px-3 text-sm font-bold tracking-[0.12em] uppercase hover:bg-bone hover:text-ink">
                Salir
              </button>
            </form>
          </div>
        </div>
      </header>

      <div className="container-x py-10 lg:py-14">
        {sp.ok ? (
          <PanelAlert key={sp.ok} autoHide className="mb-8">
            ✓ {sp.ok}
          </PanelAlert>
        ) : null}
        {sp.err ? (
          <PanelAlert key={sp.err} tone="alert" className="mb-8">
            {sp.err}
          </PanelAlert>
        ) : null}
        {!configured ? (
          <PanelAlert tone="alert">
            El panel necesita la conexión a Sanity (<code>NEXT_PUBLIC_SANITY_PROJECT_ID</code> y <code>SANITY_WRITE_TOKEN</code>).
          </PanelAlert>
        ) : section === "juegos" ? (
          <GamesSection sp={sp} />
        ) : section === "posiciones" ? (
          <StandingsSection />
        ) : section === "plantel" ? (
          <RosterSection sp={sp} />
        ) : section === "auspiciadores" ? (
          <SponsorsSection sp={sp} />
        ) : section === "solicitudes" ? (
          <InquiriesSection sp={sp} />
        ) : section === "usuarios" ? (
          <AccountsSection user={user} />
        ) : section === "actividad" ? (
          <ActivitySection />
        ) : section === "cuenta" ? (
          <OwnAccountSection user={user} />
        ) : section === "anuncio" ? (
          <AnnouncementSection />
        ) : section === "media" ? (
          <MediaSection />
        ) : (
          <NewsSection sp={sp} />
        )}
      </div>
    </>
  );
}

function SectionTitle({ children, action }: { children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b-[3px] border-ink pb-3">
      <h1 className="font-wordmark text-[clamp(2.25rem,6vw,3.5rem)] leading-[0.9] uppercase">{children}</h1>
      {action}
    </div>
  );
}

const primaryLink =
  "inline-flex min-h-12 items-center gap-2 bg-crimson px-6 text-sm font-bold tracking-[0.12em] text-white uppercase shadow-[4px_4px_0_var(--color-ink)] transition hover:-translate-y-0.5";

/* ---------- Noticias ---------- */

async function NewsSection({ sp }: { sp: Search }) {
  if (sp.nuevo !== undefined || sp.edit) {
    const post = sp.edit ? await getPanelPost(sp.edit) : null;
    if (sp.edit && !post) return <p>Esa noticia ya no existe.</p>;
    const body = post ? blocksToPlainText(post.body) : { text: "", rich: false };
    const values: NewsFormValues = {
      id: post?.id ?? "",
      status: post?.status ?? "new",
      title: post?.title ?? "",
      category: post?.category ?? "comunicados",
      publishedAt: isoToPrLocal(post?.publishedAt ?? new Date().toISOString()),
      excerpt: post?.excerpt ?? "",
      text: body.text,
      featured: post?.featured ?? false,
      alt: post?.imageAlt ?? "",
      imageUrl: post?.imageUrl ?? null,
      richBody: body.rich,
      legacyText: Boolean(post?.hasLegacyHtml && !body.text),
    };
    return (
      <>
        <SectionTitle
          action={
            post && post.status !== "draft" ? (
              <Link href={`/noticias/${post.slug}`} target="_blank" className="text-sm font-bold tracking-[0.12em] uppercase underline-offset-4 hover:underline">
                Ver publicada ↗
              </Link>
            ) : null
          }
        >
          {post ? "Editar noticia" : "Nueva noticia"}
        </SectionTitle>
        {post?.status === "changes" ? (
          <p className="mb-6 max-w-3xl border-l-[6px] border-crimson bg-white px-4 py-3 text-sm">
            Estás viendo un <strong>borrador con cambios sin publicar</strong>. El sitio sigue mostrando la versión publicada hasta que toques{" "}
            <strong>Publicar cambios</strong>.
          </p>
        ) : null}
        <div className="max-w-3xl">
          <NewsForm values={values} />
        </div>
      </>
    );
  }

  const q = (sp.q ?? "").trim();
  const page = Math.max(1, Number(sp.p) || 1);
  const { posts, total } = await listPanelPosts({ q, page });
  const pages = Math.max(1, Math.ceil(total / POSTS_PER_PAGE));
  const href = (p: number) => `/publicar?s=noticias${q ? `&q=${encodeURIComponent(q)}` : ""}${p > 1 ? `&p=${p}` : ""}`;

  return (
    <>
      <SectionTitle
        action={
          <Link href="/publicar?s=noticias&nuevo" className={primaryLink}>
            + Nueva noticia
          </Link>
        }
      >
        Noticias
      </SectionTitle>

      <form className="mb-6 flex max-w-xl gap-2" role="search">
        <input type="hidden" name="s" value="noticias" />
        <label htmlFor="q" className="sr-only">
          Buscar por título
        </label>
        <input id="q" name="q" defaultValue={q} placeholder="Buscar por título…" className="min-h-11 flex-1 border-2 border-ink bg-white px-3" />
        <button type="submit" className="min-h-11 border-2 border-ink px-4 text-sm font-bold uppercase hover:bg-ink hover:text-bone">
          Buscar
        </button>
      </form>

      <p className="mb-3 text-sm text-ink/80">
        {total} {total === 1 ? "noticia" : "noticias"}
        {q ? ` con “${q}”` : ""}
      </p>
      <ul className="divide-y divide-ink/20 border-y-[3px] border-ink">
        {posts.map((post) => (
          <li key={post.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3">
            <div className="relative h-12 w-16 shrink-0 overflow-hidden border border-ink bg-[var(--cd-paper-deep)]">
              {post.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element -- staff-only thumbnail of an arbitrary CMS/WordPress URL
                <img src={post.imageUrl} alt="" className="size-full object-cover" loading="lazy" />
              ) : null}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold">
                {post.status === "draft" ? <span className="mr-2 border-2 border-ink px-1.5 text-xs font-bold uppercase">Borrador</span> : null}
                {post.status === "changes" ? (
                  <span className="mr-2 border-2 border-crimson px-1.5 text-xs font-bold text-crimson uppercase">Cambios sin publicar</span>
                ) : null}
                {post.featured ? <span className="mr-2 bg-crimson px-1.5 py-0.5 text-xs font-bold text-white uppercase">Destacada</span> : null}
                {post.title}
              </p>
              <p className="text-sm text-ink/75">
                {fmt(post.publishedAt, { day: "numeric", month: "short", year: "numeric" })} · {CATEGORY_LABEL[post.category] ?? post.category}
              </p>
            </div>
            <div className="flex items-center gap-1">
              <Link href={`/publicar?s=noticias&edit=${encodeURIComponent(post.id)}`} className="inline-flex min-h-11 items-center px-3 text-sm font-bold tracking-[0.12em] uppercase underline-offset-4 hover:underline">
                Editar
              </Link>
              {post.status === "changes" ? <DiscardDraftButton id={post.id} /> : null}
              <DeleteButton action={deletePost} id={post.id} />
            </div>
          </li>
        ))}
        {posts.length === 0 ? <li className="py-8 text-center text-ink/70">No hay noticias{q ? " con esa búsqueda" : ""}.</li> : null}
      </ul>

      {pages > 1 ? (
        <nav aria-label="Páginas" className="mt-6 flex flex-wrap items-center gap-2">
          {page > 1 ? (
            <Link href={href(page - 1)} className="inline-flex min-h-11 items-center border-2 border-ink px-4 text-sm font-bold uppercase">
              ← Anterior
            </Link>
          ) : null}
          <span className="px-2 text-sm">
            Página {page} de {pages}
          </span>
          {page < pages ? (
            <Link href={href(page + 1)} className="inline-flex min-h-11 items-center border-2 border-ink px-4 text-sm font-bold uppercase">
              Siguiente →
            </Link>
          ) : null}
        </nav>
      ) : null}
    </>
  );
}

/* ---------- Juegos ---------- */

async function GamesSection({ sp }: { sp: Search }) {
  const teams = await listPanelTeams();

  if (sp.nuevo !== undefined || sp.edit) {
    const game = sp.edit ? await getPanelGame(sp.edit) : null;
    if (sp.edit && !game) return <p>Ese juego ya no existe.</p>;
    const values: GameFormValues = {
      id: game?._id ?? "",
      opponentId: game?.opponentId ?? "",
      date: isoToPrLocal(game?.date),
      home: game?.home ?? true,
      venue: game?.venue ?? (game ? "" : "Auditorio Juan Pachín Vicéns"),
      phase: game?.phase ?? (game ? "" : "Serie regular"),
      broadcast: game?.broadcast ?? "",
      leonesScore: game?.leonesScore?.toString() ?? "",
      opponentScore: game?.opponentScore?.toString() ?? "",
    };
    return (
      <>
        <SectionTitle>{game ? `${game.home ? "vs" : "@"} ${game.opponentName}` : "Nuevo juego"}</SectionTitle>
        <div className="max-w-3xl">
          <GameForm values={values} teams={teams} />
        </div>
      </>
    );
  }

  const [games, settings] = await Promise.all([listPanelGames(), getPanelSettings()]);
  const label = (g: (typeof games)[number]) =>
    `${fmt(g.date, { weekday: "short", day: "numeric", month: "short" })} · ${g.home ? "vs" : "@"} ${g.opponentName}`;
  const unplayed = games.filter((g) => g.leonesScore == null);

  return (
    <>
      <SectionTitle
        action={
          <Link href="/publicar?s=juegos&nuevo" className={primaryLink}>
            + Nuevo juego
          </Link>
        }
      >
        Juegos
      </SectionTitle>

      <section aria-label="Próximo juego" className="mb-10 max-w-2xl">
        <NextGameForm games={unplayed.map((g) => ({ _id: g._id, label: label(g) }))} current={settings?.nextGameId ?? ""} />
      </section>

      <p className="mb-3 text-sm text-ink/80">
        Toca <strong>Editar</strong> para poner el marcador final después de cada juego. La tabla se actualiza en{" "}
        <Link href="/publicar?s=posiciones" className="font-semibold underline">
          Posiciones
        </Link>
        .
      </p>
      <ul className="divide-y divide-ink/20 border-y-[3px] border-ink">
        {games.map((g) => {
          const played = g.leonesScore != null && g.opponentScore != null;
          const won = played && g.leonesScore! > g.opponentScore!;
          return (
            <li key={g._id} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3">
              <div className="min-w-0 flex-1">
                <p className="font-semibold">
                  {g.home ? "vs" : "@"} {g.opponentName}
                  {settings?.nextGameId === g._id ? <span className="ml-2 bg-ink px-1.5 py-0.5 text-xs font-bold text-bone uppercase">Próximo</span> : null}
                </p>
                <p className="text-sm text-ink/75">{fmt(g.date, { weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit" })}</p>
              </div>
              <p className="font-display text-2xl tabular-nums">
                {played ? (
                  <>
                    <span className={won ? "text-crimson" : undefined}>{won ? "G" : "P"}</span> {g.leonesScore}–{g.opponentScore}
                  </>
                ) : (
                  <span className="font-sans text-sm text-ink/70">Sin marcador</span>
                )}
              </p>
              <div className="flex items-center gap-1">
                <Link href={`/publicar?s=juegos&edit=${encodeURIComponent(g._id)}`} className="inline-flex min-h-11 items-center px-3 text-sm font-bold tracking-[0.12em] uppercase underline-offset-4 hover:underline">
                  Editar
                </Link>
                <DeleteButton action={deleteGame} id={g._id} />
              </div>
            </li>
          );
        })}
        {games.length === 0 ? <li className="py-8 text-center text-ink/70">No hay juegos todavía.</li> : null}
      </ul>
    </>
  );
}

/* ---------- Anuncio ---------- */

async function AnnouncementSection() {
  const settings = await getPanelSettings();
  const a = settings?.announcement;
  return (
    <>
      <SectionTitle>Anuncio</SectionTitle>
      <div className="max-w-2xl">
        <p className="mb-6 text-ink/80">La barra roja en lo alto de todas las páginas. Úsala para ofertas, preventas o avisos importantes.</p>
        <AnnouncementForm text={a?.text ?? ""} href={a?.href ?? ""} enabled={Boolean(a?.text)} />
      </div>
    </>
  );
}

/* ---------- Media ---------- */

async function MediaSection() {
  const items = await listPanelMedia();
  return (
    <>
      <SectionTitle>Media</SectionTitle>
      <div className="grid gap-12 lg:grid-cols-2">
        <div>
          <p className="mb-6 text-ink/80">Fotos y videos de YouTube para la sección “En imágenes” de la portada.</p>
          <MediaForm />
        </div>
        <div>
          <h2 className="mb-3 font-heritage text-xs tracking-[0.2em] uppercase sm:text-[0.8125rem]">Añadidos recientemente</h2>
          <ul className="divide-y divide-ink/20 border-y-[3px] border-ink">
            {items.map((m) => (
              <li key={m._id} className="flex items-center gap-3 py-3">
                <div className="h-12 w-16 shrink-0 overflow-hidden border border-ink bg-[var(--cd-paper-deep)]">
                  {m.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element -- staff-only thumbnail
                    <img src={m.imageUrl} alt="" className="size-full object-cover" loading="lazy" />
                  ) : (
                    <span className="grid size-full place-items-center text-xs font-bold">▶ YT</span>
                  )}
                </div>
                <p className="min-w-0 flex-1 truncate">{m.caption}</p>
                <DeleteButton action={deleteMedia} id={m._id} />
              </li>
            ))}
            {items.length === 0 ? <li className="py-8 text-center text-ink/70">Todavía no hay fotos ni videos.</li> : null}
          </ul>
        </div>
      </div>
    </>
  );
}

/* ---------- Posiciones ---------- */

async function StandingsSection() {
  const [tables, teams] = await Promise.all([listPanelStandings(), listPanelTeams({ includeLeones: true })]);
  return (
    <>
      <SectionTitle>Posiciones</SectionTitle>
      <p className="mb-8 max-w-2xl text-ink/80">
        Pon los equipos en el orden de la tabla y actualiza ganados (G), perdidos (P) y diferencial (Dif). Los cambios salen en el sitio al guardar.
      </p>
      <div className="grid gap-14">
        {tables.map((t) => (
          <StandingsEditor key={t._id} tableId={t._id} name={t.name} rows={t.rows} teams={teams} />
        ))}
        {tables.length === 0 ? <p className="text-ink/70">No hay tablas de posiciones. Crea una en /studio.</p> : null}
      </div>
    </>
  );
}

/* ---------- Roster ---------- */

const rowLink = "inline-flex min-h-11 items-center px-3 text-sm font-bold tracking-[0.12em] uppercase underline-offset-4 hover:underline";

async function RosterSection({ sp }: { sp: Search }) {
  if (sp.nuevo !== undefined || sp.edit) {
    const p = sp.edit ? await getPanelPlayer(sp.edit) : null;
    if (sp.edit && !p) return <p>Ese jugador ya no existe.</p>;
    return (
      <>
        <SectionTitle>{p ? p.name : "Nuevo jugador"}</SectionTitle>
        <div className="max-w-3xl">
          <PlayerForm
            values={{
              id: p?._id ?? "",
              name: p?.name ?? "",
              number: p?.doubleZero ? "00" : (p?.number?.toString() ?? ""),
              position: p?.position ?? "",
              isImport: p?.isImport ?? false,
              active: p?.active ?? true,
              height: p?.height ?? "",
              weight: p?.weight ?? "",
              birthDate: p?.birthDate ?? "",
              hometown: p?.hometown ?? "",
              nationality: p?.nationality ?? "",
              college: p?.college ?? "",
              photoUrl: p?.photoUrl ?? null,
            }}
          />
        </div>
      </>
    );
  }

  const players = await listPanelPlayers();
  return (
    <>
      <SectionTitle
        action={
          <Link href="/publicar?s=plantel&nuevo" className={primaryLink}>
            + Nuevo jugador
          </Link>
        }
      >
        Roster
      </SectionTitle>
      <p className="mb-3 text-sm text-ink/80">Desmarca “En el roster actual” para sacar a un jugador del sitio sin borrar su historial.</p>
      <ul className="divide-y divide-ink/20 border-y-[3px] border-ink">
        {players.map((p) => (
          <li key={p._id} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3">
            <div className={`h-14 w-11 shrink-0 overflow-hidden border border-ink bg-[var(--cd-paper-deep)] ${p.active ? "" : "grayscale"}`}>
              {p.photoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element -- staff-only thumbnail
                <img src={`${p.photoUrl}?w=88&h=112&fit=crop`} alt="" className="size-full object-cover" loading="lazy" />
              ) : null}
            </div>
            <p className="w-12 font-display text-2xl tabular-nums">{p.doubleZero ? "00" : (p.number ?? "—")}</p>
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold">
                {p.name}
                {p.isImport ? <span className="ml-2 border-2 border-ink px-1.5 text-xs font-bold uppercase">Refuerzo</span> : null}
                {!p.active ? <span className="ml-2 text-xs font-bold text-crimson uppercase">Fuera del roster</span> : null}
              </p>
              <p className="text-sm text-ink/75">{p.position ?? "Sin posición"}</p>
            </div>
            <div className="flex items-center gap-1">
              <Link href={`/publicar?s=plantel&edit=${encodeURIComponent(p._id)}`} className={rowLink}>
                Editar
              </Link>
              <DeleteButton action={deletePlayer} id={p._id} />
            </div>
          </li>
        ))}
        {players.length === 0 ? <li className="py-8 text-center text-ink/70">No hay jugadores todavía.</li> : null}
      </ul>
    </>
  );
}

/* ---------- Auspiciadores ---------- */

const TIER_LABEL: Record<string, string> = { principal: "Principal", oficial: "Oficial", aliado: "Aliado" };

async function SponsorsSection({ sp }: { sp: Search }) {
  if (sp.nuevo !== undefined || sp.edit) {
    const a = sp.edit ? await getPanelSponsor(sp.edit) : null;
    if (sp.edit && !a) return <p>Ese auspiciador ya no existe.</p>;
    return (
      <>
        <SectionTitle>{a ? a.name : "Nuevo auspiciador"}</SectionTitle>
        <div className="max-w-2xl">
          <SponsorForm
            values={{
              id: a?._id ?? "",
              name: a?.name ?? "",
              tier: a?.tier ?? "oficial",
              url: a?.url ?? "",
              order: a?.order?.toString() ?? "",
              logoUrl: a?.logoUrl ?? null,
              active: a?.active ?? true,
            }}
          />
        </div>
      </>
    );
  }

  const sponsors = await listPanelSponsors();
  return (
    <>
      <SectionTitle
        action={
          <Link href="/publicar?s=auspiciadores&nuevo" className={primaryLink}>
            + Nuevo auspiciador
          </Link>
        }
      >
        Auspiciadores
      </SectionTitle>
      <p className="mb-3 text-sm text-ink/80">
        Los auspiciadores actuales salen en la barra de todas las páginas y en /auspiciadores, en este orden. Los que están
        fuera del sitio se guardan por si vuelven.
      </p>
      <ul className="divide-y divide-ink/20 border-y-[3px] border-ink">
        {sponsors.map((a) => (
          <li key={a._id} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3">
            <div className="relative grid h-12 w-24 shrink-0 place-items-center overflow-hidden border border-ink bg-white">
              {a.logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element -- staff-only thumbnail
                <img src={a.logoUrl} alt="" className="absolute inset-0 size-full object-contain p-1" loading="lazy" />
              ) : null}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold">{a.name}</p>
              <p className="text-sm text-ink/75">
                {a.active ? null : <strong className="text-crimson">Fuera del sitio · </strong>}
                {TIER_LABEL[a.tier] ?? a.tier}
                {a.order != null ? ` · Orden ${a.order}` : ""}
                {a.logoUrl ? "" : " · Falta el logo"}
              </p>
            </div>
            <div className="flex items-center gap-1">
              <Link href={`/publicar?s=auspiciadores&edit=${encodeURIComponent(a._id)}`} className={rowLink}>
                Editar
              </Link>
              <DeleteButton action={deleteSponsor} id={a._id} />
            </div>
          </li>
        ))}
        {sponsors.length === 0 ? <li className="py-8 text-center text-ink/70">No hay auspiciadores todavía.</li> : null}
      </ul>
    </>
  );
}

/* ---------- Solicitudes ---------- */

const INQUIRY_STATUS: Record<PanelInquiry["status"], { label: string; className: string }> = {
  nuevo: { label: "Nueva", className: "bg-crimson text-white" },
  contactado: { label: "Contactada", className: "border-2 border-ink" },
  cerrado: { label: "Cerrada", className: "bg-ink/15 text-ink" },
};

function InquiryStatusButton({ inquiry, status, k, children }: { inquiry: PanelInquiry; status: PanelInquiry["status"]; k?: string; children: React.ReactNode }) {
  return (
    <form action={setInquiryStatus}>
      <input type="hidden" name="id" value={inquiry._id} />
      <input type="hidden" name="status" value={status} />
      {k ? <input type="hidden" name="k" value={k} /> : null}
      <button type="submit" className={rowLink}>
        {children}
      </button>
    </form>
  );
}

/** Requests from the "¿Quieres ser auspiciador?" and "¿Te interesa ser abonado?" forms. */
async function InquiriesSection({ sp }: { sp: Search }) {
  const kind = sp.k === "sponsor" || sp.k === "season" ? sp.k : undefined;
  const inquiries = await listInquiries(kind);
  const filters = [
    [undefined, "Todas"],
    ["sponsor", "Auspicios"],
    ["season", "Abonados"],
  ] as const;
  const interestLabel = (k: string) => SPONSOR_INTERESTS.find((i) => i.key === k)?.es ?? k;

  return (
    <>
      <SectionTitle>Solicitudes</SectionTitle>
      <p className="mb-4 max-w-3xl text-ink/80">
        Lo que la gente envía desde los formularios de <strong>Auspiciadores</strong> y <strong>Boletos</strong>. Escríbeles o llámalos y marca
        cada solicitud como <strong>Contactada</strong>, y luego <strong>Cerrada</strong> cuando termine. Estos datos son privados: no salen en el
        sitio.
      </p>
      <nav aria-label="Filtrar solicitudes" className="mb-6 flex flex-wrap gap-2">
        {filters.map(([k, label]) => (
          <Link
            key={label}
            href={k ? `/publicar?s=solicitudes&k=${k}` : "/publicar?s=solicitudes"}
            aria-current={kind === k ? "page" : undefined}
            className={
              kind === k
                ? "inline-flex min-h-11 items-center bg-ink px-4 text-sm font-bold tracking-[0.12em] text-bone uppercase"
                : "inline-flex min-h-11 items-center border-2 border-ink px-4 text-sm font-bold tracking-[0.12em] uppercase hover:bg-ink/10"
            }
          >
            {label}
          </Link>
        ))}
      </nav>
      <ul className="divide-y divide-ink/20 border-y-[3px] border-ink">
        {inquiries.map((q) => {
          const st = INQUIRY_STATUS[q.status] ?? INQUIRY_STATUS.nuevo;
          return (
            <li key={q._id} className="grid gap-x-6 gap-y-2 py-5 lg:grid-cols-[minmax(0,1fr)_auto]">
              <div className="min-w-0">
                <p className="flex flex-wrap items-center gap-2 text-sm">
                  <span className={`px-1.5 text-xs font-bold uppercase ${st.className}`}>{st.label}</span>
                  <span className="text-xs font-bold tracking-[0.12em] uppercase">{q.kind === "sponsor" ? "Auspicio" : "Abonado"}</span>
                  <time dateTime={q.createdAt} className="text-ink/75 tabular-nums">
                    {fmt(q.createdAt, { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" })}
                  </time>
                  {q.locale === "en" ? <span className="text-ink/75">· escribió en inglés</span> : null}
                </p>
                <p className="mt-1 text-lg font-semibold">
                  {q.name}
                  {q.company ? <span className="font-normal"> · {q.company}</span> : null}
                  {q.seats ? (
                    <span className="font-normal">
                      {" "}
                      · {q.seats} asiento{q.seats === 1 ? "" : "s"}
                    </span>
                  ) : null}
                </p>
                <p className="mt-1 flex flex-wrap gap-x-5">
                  <a href={`mailto:${q.email}`} className="inline-flex min-h-11 items-center font-semibold break-all underline underline-offset-4">
                    {q.email}
                  </a>
                  {q.phone ? (
                    <a href={`tel:${q.phone.replace(/[^\d+]/g, "")}`} className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4">
                      {q.phone}
                    </a>
                  ) : null}
                </p>
                {q.interests?.length ? <p className="text-sm text-ink/85">Le interesa: {q.interests.map(interestLabel).join(", ")}</p> : null}
                {q.wantsDeck ? <p className="text-sm font-semibold text-crimson">Pide la presentación de auspicios 2027.</p> : null}
                {q.message ? <p className="mt-2 max-w-3xl border-l-[3px] border-ink/30 pl-3 break-words whitespace-pre-line">{q.message}</p> : null}
              </div>
              <div className="flex flex-wrap items-start gap-1 lg:justify-end">
                {q.status !== "contactado" ? (
                  <InquiryStatusButton inquiry={q} status="contactado" k={kind}>
                    Contactada
                  </InquiryStatusButton>
                ) : null}
                {q.status !== "cerrado" ? (
                  <InquiryStatusButton inquiry={q} status="cerrado" k={kind}>
                    Cerrar
                  </InquiryStatusButton>
                ) : (
                  <InquiryStatusButton inquiry={q} status="nuevo" k={kind}>
                    Reabrir
                  </InquiryStatusButton>
                )}
                <DeleteButton action={deleteInquiry} id={q._id} />
              </div>
            </li>
          );
        })}
        {inquiries.length === 0 ? <li className="py-8 text-center text-ink/70">No hay solicitudes todavía.</li> : null}
      </ul>
    </>
  );
}

/* ---------- Usuarios (admins) ---------- */

function AccountOp({ id, op, children }: { id: string; op: string; children: React.ReactNode }) {
  return (
    <form action={updateAccount}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="op" value={op} />
      <button type="submit" className={rowLink}>
        {children}
      </button>
    </form>
  );
}

async function AccountsSection({ user }: { user: PanelUser }) {
  const accounts = await listPanelAccounts();
  return (
    <>
      <SectionTitle>Usuarios</SectionTitle>
      <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,34rem)]">
        <div>
          <ul className="divide-y divide-ink/20 border-y-[3px] border-ink">
            {accounts.map((a) => {
              const self = a._id === user.id;
              return (
                <li key={a._id} className="py-3">
                  <p className="font-semibold">
                    <span className={a.active ? undefined : "text-ink/60 line-through"}>{a.name}</span>
                    {self ? <span className="ml-2 text-xs font-bold uppercase">(tú)</span> : null}
                    <span className={`ml-2 px-1.5 text-xs font-bold uppercase ${a.role === "admin" ? "bg-ink text-bone" : "border-2 border-ink"}`}>
                      {a.role === "admin" ? "Administrador" : "Editor"}
                    </span>
                    {!a.active ? <span className="ml-2 text-xs font-bold text-crimson uppercase">Desactivada</span> : null}
                    {a.active && a.temporaryPassword ? (
                      <span className="ml-2 text-xs font-bold text-crimson uppercase">Contraseña temporal</span>
                    ) : null}
                  </p>
                  <p className="truncate text-sm text-ink/75">{a.email}</p>
                  {self ? null : (
                    <div className="mt-1 flex flex-wrap items-center gap-1">
                      <AccountOp id={a._id} op={a.role === "admin" ? "editor" : "admin"}>
                        {a.role === "admin" ? "Hacer editor" : "Hacer admin"}
                      </AccountOp>
                      <AccountOp id={a._id} op={a.active ? "deactivate" : "activate"}>
                        {a.active ? "Desactivar" : "Activar"}
                      </AccountOp>
                      <ResetPasswordForm id={a._id} name={a.name} />
                      <DeleteButton action={deleteAccount} id={a._id} />
                    </div>
                  )}
                </li>
              );
            })}
            {accounts.length === 0 ? (
              <li className="py-8 text-center text-ink/70">Todavía no hay cuentas. Crea una para cada persona del equipo.</li>
            ) : null}
          </ul>
          <p className="mt-4 text-sm text-ink/75">
            <strong>Editores</strong> publican noticias, juegos, posiciones, roster, anuncio y media. <strong>Administradores</strong> además
            manejan auspiciadores, solicitudes, la actividad y estas cuentas. Desactivar una cuenta la saca del panel al instante, sin borrar su historial.
          </p>
        </div>
        <section aria-labelledby="new-account" className="border-[3px] border-ink bg-white p-5 sm:p-8">
          <h2 id="new-account" className="mb-4 font-wordmark text-3xl uppercase">
            Nueva cuenta
          </h2>
          <CreateAccountForm />
        </section>
      </div>
    </>
  );
}

/* ---------- Actividad ---------- */

async function ActivitySection() {
  const entries = await listActivity(100);
  return (
    <>
      <SectionTitle>Actividad</SectionTitle>
      <p className="mb-3 text-sm text-ink/80">Quién cambió qué en el panel, lo más reciente primero (últimos 100).</p>
      <ol className="divide-y divide-ink/20 border-y-[3px] border-ink">
        {entries.map((e) => (
          <li key={e._id} className="grid gap-x-4 gap-y-0.5 py-3 sm:grid-cols-[11rem_minmax(0,1fr)]">
            <time dateTime={e.at} className="text-sm text-ink/75 tabular-nums">
              {fmt(e.at, { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}
            </time>
            <p className="min-w-0 break-words">
              <strong>{e.userName}</strong> · {e.action}
              {e.target ? <> “{e.target}”</> : null}
            </p>
          </li>
        ))}
        {entries.length === 0 ? <li className="py-8 text-center text-ink/70">Todavía no hay actividad.</li> : null}
      </ol>
    </>
  );
}

/* ---------- Mi cuenta ---------- */

function OwnAccountSection({ user }: { user: PanelUser }) {
  const master = user.id === MASTER_ID;
  return (
    <>
      <SectionTitle>Mi cuenta</SectionTitle>
      <dl className="mb-10 grid max-w-md grid-cols-[7rem_1fr] gap-y-2">
        <dt className="font-heritage text-xs tracking-[0.2em] uppercase">Nombre</dt>
        <dd>{user.name}</dd>
        <dt className="font-heritage text-xs tracking-[0.2em] uppercase">Correo</dt>
        <dd>{user.email ?? "—"}</dd>
        <dt className="font-heritage text-xs tracking-[0.2em] uppercase">Permiso</dt>
        <dd>{user.role === "admin" ? "Administrador" : "Editor"}</dd>
      </dl>
      {master ? (
        <p className="max-w-2xl border-l-[6px] border-crimson bg-white px-4 py-3">
          Entraste con la <strong>clave maestra</strong>. Úsala solo para crear las cuentas del equipo en{" "}
          <Link href="/publicar?s=usuarios" className="font-semibold underline">
            Usuarios
          </Link>{" "}
          o para recuperar el acceso, así la actividad queda a nombre de cada persona.
        </p>
      ) : (
        <>
          <h2 className="mb-4 font-wordmark text-3xl uppercase">Cambiar contraseña</h2>
          <ChangeOwnPasswordForm />
        </>
      )}
    </>
  );
}
