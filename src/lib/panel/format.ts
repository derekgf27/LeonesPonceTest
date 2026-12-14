/**
 * Pure helpers for the staff Panel (/publicar): Puerto Rico date inputs and
 * plain-text ⇄ Portable Text conversion. Puerto Rico is UTC−4 all year (no DST).
 */

const PR_OFFSET = "-04:00";

/** `<input type="datetime-local">` value (PR wall time) → ISO string with offset. */
export function prLocalToIso(value: string): string | null {
  const m = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})$/.exec(value.trim());
  if (!m) return null;
  const iso = `${m[1]}T${m[2]}:00${PR_OFFSET}`;
  return Number.isNaN(Date.parse(iso)) ? null : iso;
}

/** ISO date → `datetime-local` value in PR wall time. */
export function isoToPrLocal(iso: string | null | undefined): string {
  if (!iso) return "";
  const t = Date.parse(iso);
  if (Number.isNaN(t)) return "";
  const pr = new Date(t - 4 * 60 * 60 * 1000);
  return pr.toISOString().slice(0, 16);
}

type Span = { _type: "span"; _key: string; text: string; marks: string[] };
export type TextBlock = {
  _type: "block";
  _key: string;
  style: "normal";
  markDefs: never[];
  children: Span[];
};

/** Paragraphs separated by blank lines → Portable Text blocks (single newlines kept). */
export function plainTextToBlocks(text: string, keyPrefix = "p"): TextBlock[] {
  return text
    .replace(/\r\n/g, "\n")
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p, i) => ({
      _type: "block" as const,
      _key: `${keyPrefix}${i}`,
      style: "normal" as const,
      markDefs: [],
      children: [{ _type: "span" as const, _key: `${keyPrefix}${i}s`, text: p, marks: [] }],
    }));
}

/** Portable Text → plain paragraphs. `rich` is true when it holds more than plain paragraphs. */
export function blocksToPlainText(blocks: unknown): { text: string; rich: boolean } {
  if (!Array.isArray(blocks)) return { text: "", rich: false };
  let rich = false;
  const paras: string[] = [];
  for (const b of blocks as { _type?: string; style?: string; children?: { text?: string; marks?: string[] }[] }[]) {
    if (b?._type !== "block") {
      rich = true;
      continue;
    }
    if (b.style && b.style !== "normal") rich = true;
    if (b.children?.some((c) => (c.marks?.length ?? 0) > 0)) rich = true;
    paras.push((b.children ?? []).map((c) => c.text ?? "").join(""));
  }
  return { text: paras.join("\n\n"), rich };
}

/** Score field: empty → null, otherwise a non-negative integer (or NaN when invalid). */
export function parseScore(value: FormDataEntryValue | null): number | null {
  const s = String(value ?? "").trim();
  if (!s) return null;
  const n = Number(s);
  return Number.isInteger(n) && n >= 0 && n < 400 ? n : Number.NaN;
}

type LooseBlock = { _type?: string; _key?: string; style?: string; listItem?: string; children?: { _type?: string; _key?: string; text?: string }[] };

/**
 * Story text typed with single line breaks shows each line as its own paragraph, with the usual space between.
 * Only plain paragraphs are split (not headings, lists or quotes); the saved text is unchanged.
 */
export function splitLineBreaks<T>(blocks: T[]): T[] {
  return blocks.flatMap((raw) => {
    const b = raw as LooseBlock;
    const plain = b?._type === "block" && (b.style ?? "normal") === "normal" && !b.listItem && Array.isArray(b.children);
    if (!plain || !b.children!.some((c) => c?._type === "span" && c.text?.includes("\n"))) return [raw];
    const out: NonNullable<LooseBlock["children"]>[] = [[]];
    b.children!.forEach((c, i) => {
      if (c?._type !== "span" || !c.text?.includes("\n")) {
        out.at(-1)!.push(c);
        return;
      }
      c.text.split(/\n+/).forEach((piece, j) => {
        if (j > 0) out.push([]);
        if (piece) out.at(-1)!.push({ ...c, _key: `${c._key ?? i}-${j}`, text: piece });
      });
    });
    return out
      .map((children) => children.filter((c) => c?._type !== "span" || c.text?.trim()))
      .filter((children) => children.length > 0)
      .map((children, k) => ({ ...b, _key: `${b._key ?? "b"}-${k}`, children }) as T);
  });
}
