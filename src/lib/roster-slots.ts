// Lays out championship rosters so a player who won more than one title sits in
// the same grid cell every year he appears. Rosters render row-major in a grid,
// so a slot index maps to the same row/column regardless of roster length.

/**
 * The club's roster document spells the same player differently across years
 * (accents, nicknames, middle initials). Keys after normalisation that still
 * differ but are the same person are mapped here. Fathers and sons with the same
 * name ("Joe Hatton" 1966 / "Bobby Joe Hatton" 2002, "Francisco León" /
 * "Francisco León Jr") are deliberately NOT merged.
 */
const ALIASES: Record<string, string> = {
  "jose antonio morales": "jose morales",
  "antonio morales": "jose morales",
  "edwin rodriguez batis": "edwin rodriguez",
  "javier antonio colon": "javier colon",
  "javier antonio colon rodriguez": "javier colon",
  // Shown on the site as "Toñito Colón" (his nickname and last name).
  "tonito colon": "javier colon",
  "keenen jourdon": "keenan jourdon",
  // The records list uses his given name (club bio: Roberto José "Bobby Joe" Hatton Negrón).
  "roberto jose hatton": "bobby joe hatton",
  "roberto jose hatton negron": "bobby joe hatton",
  // Juan "Pachín" Vicéns, written without the quotes (as on the auditorium).
  "juan pachin vicens": "juan vicens",
};

/** Different players whose names only differ by nickname: the nickname stays in their key. */
const KEEP_NICKNAME = new Set(["coco"]);

/** Same player → same key: no accents/case, no "nicknames", no middle initials. */
export function playerKey(name: string): string {
  const key = name
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/["“”]([^"“”]*)["“”]/g, (m, nick: string) => (KEEP_NICKNAME.has(nick.trim()) ? ` ${nick} ` : " "))
    .replace(/\b[a-z]\.(?=\s)/g, " ")
    .replace(/[^a-z\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return ALIASES[key] ?? key;
}

/**
 * Returns, per year, the roster as an array of slots (null = empty cell kept so
 * a returning player can stay in his column). Returning players reclaim the slot
 * from their most recent title; newcomers fill the free slots in document order.
 */
export function rosterSlots(rosters: { year: number; players: string[] }[]): Map<number, (string | null)[]> {
  const out = new Map<number, (string | null)[]>();
  const last = new Map<string, { slot: number; year: number }>();

  for (const { year, players } of [...rosters].sort((a, b) => a.year - b.year)) {
    const slots: (string | null)[] = Array(players.length).fill(null);
    const placed = new Set<string>();

    // Most recent previous title wins a contested slot.
    const returning = players
      .filter((p) => last.has(playerKey(p)))
      .sort((a, b) => last.get(playerKey(b))!.year - last.get(playerKey(a))!.year);
    for (const p of returning) {
      const { slot } = last.get(playerKey(p))!;
      if (slots[slot] != null) continue;
      while (slots.length <= slot) slots.push(null);
      slots[slot] = p;
      placed.add(p);
    }

    // Everyone else, in the document's order, into the first free cells.
    let free = 0;
    for (const p of players) {
      if (placed.has(p)) continue;
      while (slots[free] != null) free++;
      if (free >= slots.length) slots.push(null);
      slots[free] = p;
    }

    // Trailing empties carry no information.
    while (slots.length && slots[slots.length - 1] == null) slots.pop();
    slots.forEach((p, i) => p && last.set(playerKey(p), { slot: i, year }));
    out.set(year, slots);
  }
  return out;
}
