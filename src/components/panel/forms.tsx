"use client";

import Link from "next/link";
import { PanelAlert } from "@/components/panel/Alert";
import { useActionState, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import {
  addMedia,
  changeOwnPassword,
  createAccount,
  discardDraft,
  login,
  resetAccountPassword,
  saveAnnouncement,
  saveBannersPhoto,
  saveGame,
  savePlayer,
  savePost,
  saveSiteSettings,
  saveSponsor,
  saveStandings,
  setNextGame,
  type FormState,
} from "@/app/publicar/actions";
import { POSITIONS } from "@/lib/positions";

const INITIAL: FormState = { error: null };

export const inputCls =
  "min-h-11 w-full border-2 border-ink bg-white px-3 py-2 text-base text-ink placeholder:text-ink/50 focus-visible:outline-offset-2";
export const labelCls = "mb-1.5 block font-heritage text-xs tracking-[0.2em] uppercase sm:text-[0.8125rem]";

export function SubmitButton({
  children,
  pendingText = "Guardando…",
  name,
  value,
  secondary = false,
}: {
  children: React.ReactNode;
  pendingText?: string;
  name?: string;
  value?: string;
  secondary?: boolean;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      name={name}
      value={value}
      disabled={pending}
      className={
        secondary
          ? "inline-flex min-h-12 items-center justify-center gap-2 border-2 border-ink px-6 text-sm font-bold tracking-[0.12em] uppercase transition hover:bg-ink hover:text-bone disabled:opacity-60"
          : "inline-flex min-h-12 items-center justify-center gap-2 bg-ink px-7 text-sm font-bold tracking-[0.12em] text-bone uppercase shadow-[4px_4px_0_var(--color-crimson)] transition hover:-translate-y-0.5 disabled:translate-y-0 disabled:opacity-60"
      }
    >
      {pending ? pendingText : children}
    </button>
  );
}

/** Form error: crimson banner that fades in and stays until the next submit. */
function ErrorNote({ error }: { error: string | null }) {
  return (
    <div aria-live="polite">
      {error ? (
        <PanelAlert key={error} tone="alert">
          {error}
        </PanelAlert>
      ) : null}
    </div>
  );
}

/** Two-step delete: no browser confirm() (unreliable on phones), just a second button. */
export function DeleteButton({ action, id, label = "Borrar" }: { action: (f: FormData) => Promise<void>; id: string; label?: string }) {
  const [confirming, setConfirming] = useState(false);
  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="inline-flex min-h-11 items-center px-3 text-sm font-bold tracking-[0.12em] text-crimson uppercase underline-offset-4 hover:underline"
      >
        {label}
      </button>
    );
  }
  return (
    <form action={action} className="inline-flex items-center gap-2">
      <input type="hidden" name="id" value={id} />
      <span className="text-sm font-semibold">¿Seguro?</span>
      <button type="submit" className="inline-flex min-h-11 items-center bg-crimson px-3 text-sm font-bold tracking-[0.12em] text-white uppercase">
        Sí, borrar
      </button>
      <button
        type="button"
        onClick={() => setConfirming(false)}
        className="inline-flex min-h-11 items-center px-3 text-sm font-bold tracking-[0.12em] uppercase underline-offset-4 hover:underline"
      >
        Cancelar
      </button>
    </form>
  );
}

/* ---------- login ---------- */

/**
 * Each staff member signs in with their own account (email + password). Set to true to go back
 * to one shared password (the master key, PUBLICAR_SECRET); accounts keep working either way.
 */
const SHARED_PASSWORD_LOGIN = false;

export function LoginForm() {
  const [state, action] = useActionState(login, INITIAL);
  return (
    <form action={action} className="mx-auto mt-8 grid max-w-sm gap-4 text-left">
      {SHARED_PASSWORD_LOGIN ? null : (
        <div>
          <label htmlFor="email" className={labelCls}>
            Correo
          </label>
          <input id="email" name="email" type="email" autoComplete="username" className={inputCls} />
        </div>
      )}
      <div>
        <label htmlFor="pw" className={labelCls}>
          {SHARED_PASSWORD_LOGIN ? "Contraseña de staff" : "Contraseña"}
        </label>
        <input id="pw" name="password" type="password" autoComplete="current-password" required className={inputCls} />
      </div>
      <div className="mt-2">
        <ErrorNote error={state.error} />
      </div>
      <div className="mt-2">
        <SubmitButton pendingText="Entrando…">Entrar</SubmitButton>
      </div>
    </form>
  );
}

/* ---------- news ---------- */

export type NewsFormValues = {
  id: string;
  title: string;
  category: string;
  publishedAt: string;
  excerpt: string;
  text: string;
  featured: boolean;
  alt: string;
  imageUrl: string | null;
  richBody: boolean;
  legacyText: boolean;
  status: "new" | "published" | "draft" | "changes";
};

const CATEGORY_OPTIONS = [
  ["fichajes", "Fichajes"],
  ["juegos", "Juegos"],
  ["comunicados", "Comunicados"],
  ["comunidad", "Comunidad"],
] as const;

export function NewsForm({ values }: { values: NewsFormValues }) {
  const [state, action] = useActionState(savePost, INITIAL);
  const isNew = !values.id;
  return (
    <form action={action} className="grid gap-6">
      <input type="hidden" name="id" value={values.id} />
      <input type="hidden" name="originalText" value={values.text} />

      <div>
        <label htmlFor="title" className={labelCls}>
          Título
        </label>
        <input id="title" name="title" defaultValue={values.title} required className={`${inputCls} font-wordmark text-xl`} />
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="category" className={labelCls}>
            Categoría
          </label>
          <select id="category" name="category" defaultValue={values.category} className={inputCls}>
            {CATEGORY_OPTIONS.map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="publishedAt" className={labelCls}>
            Fecha y hora (Puerto Rico)
          </label>
          <input id="publishedAt" name="publishedAt" type="datetime-local" defaultValue={values.publishedAt} required className={inputCls} />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-[10rem_1fr] sm:items-end">
        <div className="relative aspect-[3/2] w-40 overflow-hidden border-2 border-ink bg-[var(--cd-paper-deep)]">
          {values.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element -- staff-only preview of an arbitrary CMS/WordPress URL
            <img src={values.imageUrl} alt="" className="size-full object-cover" />
          ) : (
            <span className="grid size-full place-items-center px-2 text-center text-xs text-ink/70">Sin foto</span>
          )}
        </div>
        <div className="grid gap-4">
          <div>
            <label htmlFor="image" className={labelCls}>
              {isNew ? "Foto principal (obligatoria para publicar)" : "Cambiar foto (opcional)"}
            </label>
            <input id="image" name="image" type="file" accept="image/*" className="block w-full text-sm file:mr-3 file:min-h-11 file:border-2 file:border-ink file:bg-bone file:px-4 file:font-bold file:uppercase" />
          </div>
          <div>
            <label htmlFor="alt" className={labelCls}>
              Descripción de la foto (para lectores de pantalla)
            </label>
            <input id="alt" name="alt" defaultValue={values.alt} placeholder="Ej.: Jordan Murphy celebra un triple" className={inputCls} />
          </div>
        </div>
      </div>

      <div>
        <label htmlFor="excerpt" className={labelCls}>
          Resumen (aparece en las tarjetas y como primer párrafo)
        </label>
        <textarea id="excerpt" name="excerpt" defaultValue={values.excerpt} rows={3} className={inputCls} />
      </div>

      <div>
        <label htmlFor="text" className={labelCls}>
          Texto completo
        </label>
        {values.legacyText ? (
          <p className="mb-2 border-l-4 border-gold bg-white/60 p-3 text-sm">
            Esta noticia viene del sitio anterior y su texto se mantiene tal cual. Escribe aquí solo si quieres
            <strong> reemplazarlo</strong> por completo.
          </p>
        ) : values.richBody ? (
          <p className="mb-2 border-l-4 border-gold bg-white/60 p-3 text-sm">
            Este texto tiene subtítulos, fotos o negritas. Si lo cambias aquí se guardará como texto simple, sin ese formato.
          </p>
        ) : null}
        <textarea
          id="text"
          name="text"
          defaultValue={values.text}
          rows={12}
          placeholder="Escribe la noticia. Deja una línea en blanco entre párrafos."
          className={inputCls}
        />
      </div>

      <label className="flex min-h-11 items-center gap-3">
        <input type="checkbox" name="featured" defaultChecked={values.featured} className="size-5 accent-crimson" />
        <span className="font-semibold">Destacada (noticia principal en la portada)</span>
      </label>

      <ErrorNote error={state.error} />
      <div className="flex flex-wrap items-center gap-3">
        <SubmitButton name="intent" value="publish" pendingText="Publicando…">
          {values.status === "published" || values.status === "changes" ? "Publicar cambios" : "Publicar"}
        </SubmitButton>
        <SubmitButton name="intent" value="draft" secondary>
          Guardar borrador
        </SubmitButton>
        {values.id ? (
          <Link
            href={`/publicar/vista-previa/${encodeURIComponent(values.id)}`}
            target="_blank"
            className="inline-flex min-h-11 items-center px-2 text-sm font-bold tracking-[0.12em] uppercase underline-offset-4 hover:underline"
          >
            Vista previa ↗
          </Link>
        ) : null}
        <Link href="/publicar?s=noticias" className="inline-flex min-h-11 items-center px-2 text-sm font-bold tracking-[0.12em] uppercase underline-offset-4 hover:underline">
          Cancelar
        </Link>
      </div>
      <p className="text-sm text-ink/75">
        <strong>Guardar borrador</strong> no cambia el sitio. La vista previa muestra la última versión guardada.
      </p>
    </form>
  );
}

/** Shown on a post with unpublished changes: throw the draft away and keep the live version. */
export function DiscardDraftButton({ id }: { id: string }) {
  return <DeleteButton action={discardDraft} id={id} label="Descartar borrador" />;
}

/* ---------- games ---------- */

export type GameFormValues = {
  id: string;
  opponentId: string;
  date: string;
  home: boolean;
  venue: string;
  phase: string;
  broadcast: string;
  leonesScore: string;
  opponentScore: string;
};

export function GameForm({ values, teams }: { values: GameFormValues; teams: { _id: string; name: string }[] }) {
  const [state, action] = useActionState(saveGame, INITIAL);
  return (
    <form action={action} className="grid gap-6">
      <input type="hidden" name="id" value={values.id} />
      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="opponentId" className={labelCls}>
            Rival
          </label>
          <select id="opponentId" name="opponentId" defaultValue={values.opponentId} required className={inputCls}>
            <option value="">Escoge un equipo…</option>
            {teams.map((t) => (
              <option key={t._id} value={t._id}>
                {t.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="date" className={labelCls}>
            Fecha y hora (Puerto Rico)
          </label>
          <input id="date" name="date" type="datetime-local" defaultValue={values.date} required className={inputCls} />
        </div>
      </div>

      <fieldset>
        <legend className={labelCls}>¿Dónde?</legend>
        <div className="flex flex-wrap gap-6">
          <label className="flex min-h-11 items-center gap-2">
            <input type="radio" name="home" value="home" defaultChecked={values.home} className="size-5 accent-crimson" />
            En casa (vs)
          </label>
          <label className="flex min-h-11 items-center gap-2">
            <input type="radio" name="home" value="away" defaultChecked={!values.home} className="size-5 accent-crimson" />
            Visitante (@)
          </label>
        </div>
      </fieldset>

      <div className="grid gap-6 sm:grid-cols-3">
        <div>
          <label htmlFor="venue" className={labelCls}>
            Cancha
          </label>
          <input id="venue" name="venue" defaultValue={values.venue} placeholder="Auditorio Juan Pachín Vicéns" className={inputCls} />
        </div>
        <div>
          <label htmlFor="phase" className={labelCls}>
            Fase
          </label>
          <input id="phase" name="phase" defaultValue={values.phase} placeholder="Serie regular" className={inputCls} />
        </div>
        <div>
          <label htmlFor="broadcast" className={labelCls}>
            Transmisión (TV)
          </label>
          <input id="broadcast" name="broadcast" defaultValue={values.broadcast} className={inputCls} />
        </div>
      </div>

      <fieldset className="border-t-[3px] border-ink pt-4">
        <legend className="sr-only">Marcador final</legend>
        <p className={labelCls}>Marcador final (déjalo vacío si no se ha jugado)</p>
        <div className="grid max-w-md grid-cols-2 gap-6">
          <div>
            <label htmlFor="leonesScore" className="mb-1 block text-sm font-semibold">
              Leones
            </label>
            <input id="leonesScore" name="leonesScore" inputMode="numeric" defaultValue={values.leonesScore} className={`${inputCls} font-display text-3xl`} />
          </div>
          <div>
            <label htmlFor="opponentScore" className="mb-1 block text-sm font-semibold">
              Rival
            </label>
            <input id="opponentScore" name="opponentScore" inputMode="numeric" defaultValue={values.opponentScore} className={`${inputCls} font-display text-3xl`} />
          </div>
        </div>
      </fieldset>

      <ErrorNote error={state.error} />
      <div className="flex flex-wrap items-center gap-4">
        <SubmitButton>{values.id ? "Guardar juego" : "Añadir juego"}</SubmitButton>
        <a href="/publicar?s=juegos" className="inline-flex min-h-11 items-center text-sm font-bold tracking-[0.12em] uppercase underline-offset-4 hover:underline">
          Cancelar
        </a>
      </div>
    </form>
  );
}

export function NextGameForm({ games, current }: { games: { _id: string; label: string }[]; current: string }) {
  const [state, action] = useActionState(setNextGame, INITIAL);
  return (
    <form action={action} className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
      <div>
        <label htmlFor="nextGameId" className={labelCls}>
          Próximo juego en la portada
        </label>
        <select id="nextGameId" name="nextGameId" defaultValue={current} className={inputCls}>
          <option value="">Automático (el próximo del calendario)</option>
          {games.map((g) => (
            <option key={g._id} value={g._id}>
              {g.label}
            </option>
          ))}
        </select>
      </div>
      <SubmitButton>Guardar</SubmitButton>
      <div className="sm:col-span-2">
        <ErrorNote error={state.error} />
      </div>
    </form>
  );
}

/* ---------- announcement ---------- */

export function AnnouncementForm({ text, href, enabled }: { text: string; href: string; enabled: boolean }) {
  const [state, action] = useActionState(saveAnnouncement, INITIAL);
  const [on, setOn] = useState(enabled);
  const [preview, setPreview] = useState(text);
  return (
    <form action={action} className="grid gap-6">
      <label className="flex min-h-11 items-center gap-3">
        <input type="checkbox" name="enabled" checked={on} onChange={(e) => setOn(e.target.checked)} className="size-5 accent-crimson" />
        <span className="font-semibold">Mostrar la barra de anuncio arriba del sitio</span>
      </label>
      <div>
        <label htmlFor="text" className={labelCls}>
          Texto
        </label>
        <input id="text" name="text" defaultValue={text} onChange={(e) => setPreview(e.target.value)} disabled={!on} maxLength={120} className={inputCls} />
      </div>
      <div>
        <label htmlFor="href" className={labelCls}>
          Enlace dentro del sitio (opcional)
        </label>
        <input id="href" name="href" defaultValue={href} disabled={!on} placeholder="/tienda o /boletos" className={inputCls} />
      </div>
      <div>
        <p className={labelCls}>Vista previa</p>
        {on && preview.trim() ? (
          <div className="cd-crimson bg-crimson px-4 py-3 text-center text-xs font-bold tracking-[0.12em] text-white uppercase sm:text-sm">{preview}</div>
        ) : (
          <p className="border-2 border-dashed border-ink/30 px-4 py-3 text-center text-sm text-ink/70">La barra no se mostrará.</p>
        )}
      </div>
      <ErrorNote error={state.error} />
      <div>
        <SubmitButton>Guardar anuncio</SubmitButton>
      </div>
    </form>
  );
}

/* ---------- site settings ---------- */

export type SiteSettingsValues = {
  storeOpen: boolean;
  ticketsUrl: string;
  contactEmail: string;
  phone: string;
  address: string;
  facebook: string;
  instagram: string;
  x: string;
  youtube: string;
};

export function SiteSettingsForm({ values }: { values: SiteSettingsValues }) {
  const [state, action] = useActionState(saveSiteSettings, INITIAL);
  const [open, setOpen] = useState(values.storeOpen);
  const field = (id: keyof SiteSettingsValues, label: string, opts: { type?: string; placeholder?: string; hint?: string } = {}) => (
    <div>
      <label htmlFor={`cfg-${id}`} className={labelCls}>{label}</label>
      <input
        id={`cfg-${id}`}
        name={id}
        type={opts.type ?? "text"}
        defaultValue={String(values[id])}
        placeholder={opts.placeholder}
        className={inputCls}
      />
      {opts.hint ? <p className="mt-1.5 text-sm text-ink/75">{opts.hint}</p> : null}
    </div>
  );
  const group = "grid gap-6 border-t-[3px] border-ink pt-5";
  const heading = "font-wordmark text-3xl uppercase";
  return (
    <form action={action} className="grid gap-12">
      <fieldset className={group}>
        <legend className={`${heading} float-left mb-1 w-full`}>Tienda</legend>
        <label className="flex min-h-11 items-center gap-3">
          <input type="checkbox" name="storeOpen" checked={open} onChange={(e) => setOpen(e.target.checked)} className="size-5 accent-crimson" />
          <span className="font-semibold">Tienda abierta</span>
        </label>
        <p className={`border-l-[6px] px-4 py-3 text-sm ${open ? "border-crimson bg-white" : "border-ink/30 bg-white/60"}`}>
          {open
            ? "Abierta: /tienda muestra los productos y el sitio enseña las camisetas y los enlaces de compra. Solo se pueden comprar los productos que AC Sports tenga publicados."
            : "Cerrada: /tienda dice \"Muy pronto\" y el sitio esconde los productos, las camisetas y los enlaces de compra."}
        </p>
      </fieldset>

      <fieldset className={group}>
        <legend className={`${heading} float-left mb-1 w-full`}>Boletos</legend>
        {field("ticketsUrl", "Enlace de TicketPlus", {
          type: "url",
          placeholder: "https://ticketpluspr.com/…",
          hint: "La página Boletos muestra esta página de TicketPlus. Solo acepta enlaces de ticketpluspr.com.",
        })}
      </fieldset>

      <fieldset className={group}>
        <legend className={`${heading} float-left mb-1 w-full`}>Contacto</legend>
        <div className="grid gap-6 sm:grid-cols-2">
          {field("contactEmail", "Email", { type: "email", hint: "Vacío: no se muestra ningún email." })}
          {field("phone", "Teléfono", { type: "tel" })}
        </div>
        <div>
          <label htmlFor="cfg-address" className={labelCls}>Dirección</label>
          <textarea id="cfg-address" name="address" rows={2} defaultValue={values.address} className={inputCls} />
        </div>
      </fieldset>

      <fieldset className={group}>
        <legend className={`${heading} float-left mb-1 w-full`}>Redes sociales</legend>
        <div className="grid gap-6 sm:grid-cols-2">
          {field("instagram", "Instagram", { type: "url" })}
          {field("facebook", "Facebook", { type: "url" })}
          {field("x", "X", { type: "url" })}
          {field("youtube", "YouTube", { type: "url" })}
        </div>
        <p className="text-sm text-ink/75">Si dejas el teléfono, la dirección o una red vacíos, el sitio usa los datos de siempre del club.</p>
      </fieldset>

      <ErrorNote error={state.error} />
      <div>
        <SubmitButton>Guardar configuración</SubmitButton>
      </div>
    </form>
  );
}

/* ---------- media ---------- */

export function MediaForm() {
  const [state, action] = useActionState(addMedia, INITIAL);
  return (
    <form action={action} className="grid gap-6">
      <div>
        <label htmlFor="caption" className={labelCls}>
          Título o pie de foto
        </label>
        <input id="caption" name="caption" required className={inputCls} />
      </div>
      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="image" className={labelCls}>
            Foto
          </label>
          <input id="image" name="image" type="file" accept="image/*" className="block w-full text-sm file:mr-3 file:min-h-11 file:border-2 file:border-ink file:bg-bone file:px-4 file:font-bold file:uppercase" />
        </div>
        <div>
          <label htmlFor="youtubeUrl" className={labelCls}>
            …o enlace de YouTube
          </label>
          <input id="youtubeUrl" name="youtubeUrl" type="url" placeholder="https://youtu.be/…" className={inputCls} />
        </div>
      </div>
      <ErrorNote error={state.error} />
      <div>
        <SubmitButton>Añadir a Media</SubmitButton>
      </div>
    </form>
  );
}

/* ---------- standings ---------- */

/** `uid` is a stable React key so a dragged row keeps its DOM node (and focus); it isn't saved. */
type Row = { uid: number; teamId: string; w: string; l: string; diff: string };

let nextUid = 0;

export function StandingsEditor({
  tableId,
  name,
  rows: initial,
  teams,
}: {
  tableId: string;
  name: string;
  rows: { teamId: string | null; w: number; l: number; diff: number }[];
  teams: { _id: string; name: string }[];
}) {
  const [state, action] = useActionState(saveStandings, INITIAL);
  const [rows, setRows] = useState<Row[]>(() =>
    initial.map((r) => ({ uid: nextUid++, teamId: r.teamId ?? "", w: String(r.w), l: String(r.l), diff: String(r.diff) })),
  );
  const [dragging, setDragging] = useState<number | null>(null);
  const [announce, setAnnounce] = useState("");
  const [confirming, setConfirming] = useState<number | null>(null);
  const tbody = useRef<HTMLTableSectionElement>(null);
  const update = (i: number, patch: Partial<Row>) => setRows((rs) => rs.map((r, j) => (j === i ? { ...r, ...patch } : r)));
  const teamName = (id: string) => teams.find((t) => t._id === id)?.name ?? "Equipo";
  const moveTo = (from: number, to: number) => {
    if (to < 0 || to >= rows.length || to === from) return;
    setRows((rs) => {
      const next = [...rs];
      const [row] = next.splice(from, 1);
      next.splice(to, 0, row!);
      return next;
    });
    setAnnounce(`${teamName(rows[from]!.teamId)}, posición ${to + 1} de ${rows.length}`);
  };

  /* Drag with pointer events so it works with mouse and touch alike; the row follows the finger live. */
  const onPointerDown = (uid: number) => (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(uid);
  };
  const onPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (dragging == null || !tbody.current) return;
    const trs = [...tbody.current.querySelectorAll<HTMLTableRowElement>("tr[data-row]")];
    const from = rows.findIndex((r) => r.uid === dragging);
    // Target = the row whose vertical middle the pointer has passed.
    let to = trs.findIndex((tr) => {
      const b = tr.getBoundingClientRect();
      return e.clientY < b.top + b.height / 2;
    });
    if (to === -1) to = trs.length - 1;
    else if (to > from) to -= 1;
    moveTo(from, to);
  };
  const endDrag = () => setDragging(null);

  const num = "min-h-11 w-full sm:w-16 border-2 border-ink bg-white px-2 text-center font-display text-xl tabular-nums";

  return (
    <form action={action} className="min-w-0 border-t-[3px] border-ink pt-4">
      <input type="hidden" name="tableId" value={tableId} />
      <input type="hidden" name="rows" value={JSON.stringify(rows.map(({ teamId, w, l, diff }) => ({ teamId, w, l, diff })))} />
      <p aria-live="polite" className="sr-only">
        {announce}
      </p>
      <h2 className="mb-3 font-wordmark text-3xl uppercase">{name}</h2>
      <div className="overflow-x-auto">
        {/* Phones: each team takes two lines (team, then G / P / Dif), so nothing runs off the screen. */}
        <table className="w-full border-collapse text-left max-sm:block sm:min-w-[34rem]">
          <thead className="max-sm:hidden">
            <tr className="border-b-[3px] border-ink text-xs font-bold tracking-[0.14em] uppercase">
              <th scope="col" className="w-24 py-2">#</th>
              <th scope="col" className="py-2">Equipo</th>
              <th scope="col" className="w-20 py-2 text-center">G</th>
              <th scope="col" className="w-20 py-2 text-center">P</th>
              <th scope="col" className="w-20 py-2 text-center">Dif</th>
              <th scope="col" className="w-14 py-2"><span className="sr-only">Quitar</span></th>
            </tr>
          </thead>
          <tbody ref={tbody} className="max-sm:block max-sm:border-t-[3px] max-sm:border-ink">
            {rows.map((r, i) => (
              <tr
                key={r.uid}
                data-row
                className={`border-b border-ink/20 max-sm:grid max-sm:grid-cols-[4.25rem_1fr_1fr_1fr_2.75rem] max-sm:gap-2 max-sm:py-3 ${
                  dragging === r.uid ? "relative z-10 bg-white shadow-[4px_4px_0_var(--color-crimson)] outline-2 outline-ink" : ""
                }`}
              >
                <td className="py-2 max-sm:py-0">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onPointerDown={onPointerDown(r.uid)}
                      onPointerMove={onPointerMove}
                      onPointerUp={endDrag}
                      onPointerCancel={endDrag}
                      onKeyDown={(e) => {
                        if (e.key === "ArrowUp" || e.key === "ArrowDown") {
                          e.preventDefault();
                          moveTo(i, i + (e.key === "ArrowUp" ? -1 : 1));
                        }
                      }}
                      aria-label={`Mover ${teamName(r.teamId)}, posición ${i + 1}. Arrastra, o usa las flechas ↑ ↓ del teclado.`}
                      title="Arrastra para ordenar"
                      className={`grid h-11 w-9 touch-none place-items-center text-ink/60 select-none hover:text-ink ${dragging === r.uid ? "cursor-grabbing text-ink" : "cursor-grab"}`}
                    >
                      <svg aria-hidden="true" viewBox="0 0 10 16" className="h-5 w-3 fill-current">
                        {[2, 8, 14].flatMap((y) => [<circle key={`a${y}`} cx="2" cy={y} r="1.6" />, <circle key={`b${y}`} cx="8" cy={y} r="1.6" />])}
                      </svg>
                    </button>
                    <span className="font-display text-xl tabular-nums">{i + 1}</span>
                  </div>
                </td>
                <td className="py-2 pr-2 max-sm:col-span-3 max-sm:py-0 max-sm:pr-0">
                  <label className="sr-only" htmlFor={`${tableId}-t${i}`}>Equipo en posición {i + 1}</label>
                  <select id={`${tableId}-t${i}`} value={r.teamId} onChange={(e) => update(i, { teamId: e.target.value })} className={inputCls}>
                    <option value="">Escoge…</option>
                    {teams.map((t) => (
                      <option key={t._id} value={t._id}>{t.name}</option>
                    ))}
                  </select>
                </td>
                {(["w", "l", "diff"] as const).map((k) => (
                  <td
                    key={k}
                    className={`py-2 text-center max-sm:row-start-2 max-sm:py-0 ${k === "w" ? "max-sm:col-start-2" : k === "l" ? "max-sm:col-start-3" : "max-sm:col-start-4"}`}
                  >
                    <span aria-hidden className="mb-0.5 block text-xs font-bold uppercase sm:hidden">
                      {k === "w" ? "G" : k === "l" ? "P" : "Dif"}
                    </span>
                    <label className="sr-only" htmlFor={`${tableId}-${k}${i}`}>
                      {k === "w" ? "Ganados" : k === "l" ? "Perdidos" : "Diferencial"}, fila {i + 1}
                    </label>
                    <input id={`${tableId}-${k}${i}`} inputMode="numeric" value={r[k]} onChange={(e) => update(i, { [k]: e.target.value })} className={num} />
                  </td>
                ))}
                <td className={`py-2 max-sm:py-0 ${confirming === r.uid ? "max-sm:col-span-full max-sm:row-start-3" : "max-sm:col-start-5 max-sm:row-start-1"}`}>
                  {confirming === r.uid ? (
                    <div role="group" aria-label={`Confirmar quitar ${teamName(r.teamId)}`} className="flex items-center justify-end gap-1 whitespace-nowrap pl-2">
                      <span className="text-sm font-semibold">¿Quitar?</span>
                      <button
                        type="button"
                        autoFocus
                        onClick={() => {
                          setRows((rs) => rs.filter((x) => x.uid !== r.uid));
                          setConfirming(null);
                          setAnnounce(`${teamName(r.teamId)} quitado de la tabla. Guarda para confirmar el cambio.`);
                        }}
                        className="inline-flex min-h-11 items-center bg-crimson px-3 text-sm font-bold uppercase text-white"
                      >
                        Sí
                      </button>
                      <button type="button" onClick={() => setConfirming(null)} className="inline-flex min-h-11 items-center px-2 text-sm font-bold uppercase underline-offset-4 hover:underline">
                        No
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-end">
                      <button type="button" onClick={() => setConfirming(r.uid)} aria-label={`Quitar ${teamName(r.teamId)}`} className="grid size-11 place-items-center text-crimson">✕</button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => setRows((rs) => [...rs, { uid: nextUid++, teamId: "", w: "0", l: "0", diff: "0" }])}
          className="inline-flex min-h-11 items-center border-2 border-ink px-4 text-sm font-bold uppercase"
        >
          + Añadir equipo
        </button>
        <SubmitButton>Guardar {name}</SubmitButton>
      </div>
      <div className="mt-3">
        <ErrorNote error={state.error} />
      </div>
    </form>
  );
}

/* ---------- roster ---------- */

export type PlayerFormValues = {
  id: string;
  name: string;
  number: string;
  position: string;
  isImport: boolean;
  active: boolean;
  height: string;
  weight: string;
  birthDate: string;
  hometown: string;
  nationality: string;
  photoUrl: string | null;
};

const fileCls =
  "block w-full text-sm file:mr-3 file:min-h-11 file:border-2 file:border-ink file:bg-bone file:px-4 file:font-bold file:uppercase";

export function PlayerForm({ values }: { values: PlayerFormValues }) {
  const [state, action] = useActionState(savePlayer, INITIAL);
  const text = (id: keyof PlayerFormValues, label: string, placeholder?: string, required?: boolean) => (
    <div>
      <label htmlFor={id} className={labelCls}>{label}</label>
      <input id={id} name={id} defaultValue={String(values[id] ?? "")} placeholder={placeholder} required={required} className={inputCls} />
    </div>
  );
  return (
    <form action={action} className="grid gap-6">
      <input type="hidden" name="id" value={values.id} />
      <div className="grid gap-6 sm:grid-cols-[1fr_8rem]">
        {text("name", "Nombre completo", undefined, true)}
        <div>
          <label htmlFor="number" className={labelCls}>Número</label>
          <input id="number" name="number" inputMode="numeric" defaultValue={values.number} className={`${inputCls} font-display text-2xl`} />
        </div>
      </div>
      <div className="grid gap-6 sm:grid-cols-3">
        <div>
          <label htmlFor="position" className={labelCls}>Posición</label>
          <select id="position" name="position" defaultValue={values.position} className={inputCls}>
            <option value="">Escoge…</option>
            {POSITIONS.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </div>
        {text("height", "Estatura", "6'4\"")}
        {text("weight", "Peso", "210 lbs")}
      </div>
      <div className="grid gap-6 sm:grid-cols-2">
        {text("hometown", "Natural de", "Ponce, PR")}
        {text("nationality", "Nacionalidad", "Puerto Rico")}
      </div>
      <div className="grid gap-6 sm:grid-cols-[1fr_1fr]">
        <div>
          <label htmlFor="birthDate" className={labelCls}>Fecha de nacimiento</label>
          <input id="birthDate" name="birthDate" type="date" defaultValue={values.birthDate} className={inputCls} />
        </div>
        <div className="flex items-end gap-4">
          {values.photoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element -- staff-only preview
            <img src={`${values.photoUrl}?w=120&h=150&fit=crop`} alt="" className="h-[75px] w-[60px] shrink-0 border-2 border-ink object-cover" />
          ) : null}
          <div className="min-w-0 flex-1">
            <label htmlFor="photo" className={labelCls}>{values.photoUrl ? "Cambiar foto" : "Foto"}</label>
            <input id="photo" name="photo" type="file" accept="image/*" className={fileCls} />
          </div>
        </div>
      </div>
      <div className="flex flex-wrap gap-6">
        <label className="flex min-h-11 items-center gap-3">
          <input type="checkbox" name="active" defaultChecked={values.active} className="size-5 accent-crimson" />
          <span className="font-semibold">En el roster actual</span>
        </label>
        <label className="flex min-h-11 items-center gap-3">
          <input type="checkbox" name="isImport" defaultChecked={values.isImport} className="size-5 accent-crimson" />
          <span className="font-semibold">Refuerzo</span>
        </label>
      </div>
      <ErrorNote error={state.error} />
      <div className="flex flex-wrap items-center gap-4">
        <SubmitButton>{values.id ? "Guardar jugador" : "Añadir jugador"}</SubmitButton>
        <Link href="/publicar?s=plantel" className="inline-flex min-h-11 items-center text-sm font-bold tracking-[0.12em] uppercase underline-offset-4 hover:underline">
          Cancelar
        </Link>
      </div>
    </form>
  );
}

/* ---------- historia ---------- */

export function BannersPhotoForm({ photoUrl }: { photoUrl: string | null }) {
  const [state, action] = useActionState(saveBannersPhoto, INITIAL);
  return (
    <form action={action} className="grid gap-5">
      <div className="relative aspect-[21/9] w-full max-w-xl overflow-hidden border-2 border-ink bg-[var(--cd-paper-deep)]">
        {photoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- staff-only preview
          <img src={`${photoUrl}?w=1200`} alt="" className="absolute inset-0 size-full object-cover" />
        ) : (
          <span className="absolute inset-0 grid place-items-center px-4 text-center text-sm text-ink/70">
            Sin foto: el sitio muestra solo las banderas dibujadas.
          </span>
        )}
      </div>
      <div>
        <label htmlFor="banners-photo" className={labelCls}>{photoUrl ? "Cambiar foto" : "Foto"}</label>
        <input id="banners-photo" name="photo" type="file" accept="image/*" className={fileCls} />
        <p className="mt-1.5 text-sm text-ink/75">
          Una foto ancha (horizontal) de las banderas de campeonato colgadas en el Pachín. Usa una foto del equipo, no de internet.
        </p>
      </div>
      {photoUrl ? (
        <label className="flex min-h-11 items-center gap-3">
          <input type="checkbox" name="remove" className="size-5 accent-crimson" />
          <span className="font-semibold">Quitar la foto</span>
        </label>
      ) : null}
      <ErrorNote error={state.error} />
      <div>
        <SubmitButton>Guardar foto</SubmitButton>
      </div>
    </form>
  );
}

export type SponsorFormValues = {
  id: string;
  name: string;
  tier: string;
  url: string;
  order: string;
  logoUrl: string | null;
  active: boolean;
};

export function SponsorForm({ values }: { values: SponsorFormValues }) {
  const [state, action] = useActionState(saveSponsor, INITIAL);
  return (
    <form action={action} className="grid gap-6">
      <input type="hidden" name="id" value={values.id} />
      <div>
        <label htmlFor="name" className={labelCls}>Nombre</label>
        <input id="name" name="name" defaultValue={values.name} required className={inputCls} />
      </div>
      <div className="grid gap-6 sm:grid-cols-[1fr_8rem]">
        <div>
          <label htmlFor="tier" className={labelCls}>Nivel</label>
          <select id="tier" name="tier" defaultValue={values.tier} className={inputCls}>
            <option value="principal">Principal (más grande en la barra)</option>
            <option value="oficial">Oficial</option>
            <option value="aliado">Aliado</option>
          </select>
        </div>
        <div>
          <label htmlFor="order" className={labelCls}>Orden</label>
          <input id="order" name="order" inputMode="numeric" defaultValue={values.order} className={inputCls} />
        </div>
      </div>
      <div>
        <label htmlFor="url" className={labelCls}>Sitio web (opcional)</label>
        <input id="url" name="url" type="url" defaultValue={values.url} placeholder="https://" className={inputCls} />
      </div>
      <div className="grid gap-4 sm:grid-cols-[10rem_1fr] sm:items-end">
        <div className="relative grid h-20 w-40 place-items-center overflow-hidden border-2 border-ink bg-white">
          {values.logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element -- staff-only preview
            <img src={values.logoUrl} alt="" className="absolute inset-0 size-full object-contain p-2" />
          ) : (
            <span className="text-xs text-ink/70">Sin logo</span>
          )}
        </div>
        <div>
          <label htmlFor="logo" className={labelCls}>{values.id ? "Cambiar logo" : "Logo (obligatorio)"}</label>
          <input id="logo" name="logo" type="file" accept="image/*" required={!values.id} className={fileCls} />
        </div>
      </div>
      <label className="flex min-h-11 items-center gap-3">
        <input type="checkbox" name="active" defaultChecked={values.active} className="size-5 accent-crimson" />
        <span className="font-semibold">Auspiciador actual (se ve en el sitio)</span>
      </label>
      <ErrorNote error={state.error} />
      <div className="flex flex-wrap items-center gap-4">
        <SubmitButton>{values.id ? "Guardar auspiciador" : "Añadir auspiciador"}</SubmitButton>
        <Link href="/publicar?s=auspiciadores" className="inline-flex min-h-11 items-center text-sm font-bold tracking-[0.12em] uppercase underline-offset-4 hover:underline">
          Cancelar
        </Link>
      </div>
    </form>
  );
}

/* ---------- accounts ---------- */

export function CreateAccountForm() {
  const [state, action] = useActionState(createAccount, INITIAL);
  return (
    <form action={action} className="grid gap-5">
      {/* One field per row: the box is narrow and the labels and role names are long. */}
      <div>
        <label htmlFor="acc-name" className={labelCls}>Nombre</label>
        <input id="acc-name" name="name" required className={inputCls} />
      </div>
      <div>
        <label htmlFor="acc-email" className={labelCls}>Correo</label>
        <input id="acc-email" name="email" type="email" required autoComplete="off" className={inputCls} />
      </div>
      <div>
        <label htmlFor="acc-pw" className={labelCls}>Contraseña temporal</label>
        <input id="acc-pw" name="password" type="password" required minLength={10} autoComplete="new-password" aria-describedby="acc-pw-hint" className={inputCls} />
        <p id="acc-pw-hint" className="mt-1.5 text-sm text-ink/75">Mínimo 10 caracteres. La persona creará la suya al entrar por primera vez.</p>
      </div>
      <div>
        <label htmlFor="acc-role" className={labelCls}>Permiso</label>
        <select id="acc-role" name="role" defaultValue="editor" className={inputCls}>
          <option value="editor">Editor (publica contenido)</option>
          <option value="admin">Administrador (también juegos, posiciones, auspiciadores, solicitudes y cuentas)</option>
        </select>
      </div>
      <ErrorNote error={state.error} />
      <div>
        <SubmitButton>Crear cuenta</SubmitButton>
      </div>
    </form>
  );
}

export function ResetPasswordForm({ id, name }: { id: string; name: string }) {
  const [state, action] = useActionState(resetAccountPassword, INITIAL);
  const [open, setOpen] = useState(false);
  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex min-h-11 items-center px-3 text-sm font-bold tracking-[0.12em] uppercase underline-offset-4 hover:underline"
      >
        Contraseña temporal
      </button>
    );
  }
  return (
    <form action={action} className="flex w-full flex-wrap items-end gap-2">
      <input type="hidden" name="id" value={id} />
      <div className="min-w-0 flex-1">
        <label htmlFor={`rp-${id}`} className="sr-only">Contraseña temporal para {name}</label>
        <input
          id={`rp-${id}`}
          name="password"
          type="password"
          minLength={10}
          required
          autoComplete="new-password"
          placeholder={`Contraseña temporal para ${name}`}
          className={inputCls}
        />
      </div>
      <SubmitButton>Guardar</SubmitButton>
      <button type="button" onClick={() => setOpen(false)} className="inline-flex min-h-11 items-center px-3 text-sm font-bold uppercase">
        Cancelar
      </button>
      <div className="w-full">
        <ErrorNote error={state.error} />
      </div>
    </form>
  );
}

/** temporary: first sign-in with a password an admin gave them. */
export function ChangeOwnPasswordForm({ temporary = false }: { temporary?: boolean }) {
  const [state, action] = useActionState(changeOwnPassword, INITIAL);
  return (
    <form action={action} className="grid max-w-md gap-4">
      <div>
        <label htmlFor="cur" className={labelCls}>{temporary ? "Contraseña temporal" : "Contraseña actual"}</label>
        <input id="cur" name="current" type="password" required autoComplete="current-password" className={inputCls} />
      </div>
      <div>
        <label htmlFor="new" className={labelCls}>{temporary ? "Tu nueva contraseña" : "Nueva contraseña"}</label>
        <input id="new" name="next" type="password" required minLength={10} autoComplete="new-password" aria-describedby="new-hint" className={inputCls} />
        <p id="new-hint" className="mt-1.5 text-sm text-ink/75">Mínimo 10 caracteres. Solo tú la sabrás.</p>
      </div>
      <ErrorNote error={state.error} />
      <div>
        <SubmitButton>{temporary ? "Guardar y entrar" : "Cambiar contraseña"}</SubmitButton>
      </div>
    </form>
  );
}
