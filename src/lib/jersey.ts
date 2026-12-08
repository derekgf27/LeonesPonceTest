/** Roster order by jersey number: 00 first, then 0, 1, 2…; players without a number last. */
export function jerseyOrder(number: string | null | undefined): number {
  if (number == null || number === "") return 999;
  return number === "00" ? -1 : Number(number);
}
