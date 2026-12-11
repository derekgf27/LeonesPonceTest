/** The five positions, always in English on the site, in the Panel and in /studio. */
export const POSITIONS = ["Point Guard", "Shooting Guard", "Small Forward", "Power Forward", "Center"] as const;

export const isPosition = (value: string) => (POSITIONS as readonly string[]).includes(value);
