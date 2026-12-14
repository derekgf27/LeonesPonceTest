import { describe, expect, it } from "vitest";
import { readSettingsForm } from "./settings";

const form = (values: Record<string, string>) => (name: string) => values[name] ?? null;

describe("readSettingsForm", () => {
  it("keeps filled fields and removes empty ones", () => {
    const r = readSettingsForm(
      form({
        ticketsUrl: "https://ticketpluspr.com/#/Category",
        contactEmail: " info@leonesponcebsn.com ",
        phone: "787-692-2023",
        address: "Auditorio Juan Pachín Vicéns\r\nPonce, PR",
        instagram: "https://www.instagram.com/leonesponcebsn/",
      }),
      true,
    );
    expect(r).toEqual({
      storeOpen: true,
      set: {
        ticketsUrl: "https://ticketpluspr.com/#/Category",
        contactEmail: "info@leonesponcebsn.com",
        phone: "787-692-2023",
        address: "Auditorio Juan Pachín Vicéns\nPonce, PR",
        instagram: "https://www.instagram.com/leonesponcebsn/",
      },
      unset: ["facebook", "x", "youtube"],
    });
  });

  it("only takes a TicketPlus link for tickets, since /boletos shows it inside the page", () => {
    expect(readSettingsForm(form({ ticketsUrl: "https://evil.example/ticketpluspr.com" }), false)).toEqual({
      error: "El enlace de boletos debe ser de ticketpluspr.com.",
    });
    expect(readSettingsForm(form({ ticketsUrl: "http://ticketpluspr.com/" }), false)).toHaveProperty("error");
    expect(readSettingsForm(form({ ticketsUrl: "https://ticketpluspr.com.evil.example/" }), false)).toHaveProperty("error");
    expect(readSettingsForm(form({ ticketsUrl: "https://www.ticketpluspr.com/evento/1" }), false)).not.toHaveProperty("error");
  });

  it("checks social links, the email and the phone", () => {
    expect(readSettingsForm(form({ facebook: "https://instagram.com/x" }), false)).toHaveProperty("error");
    expect(readSettingsForm(form({ x: "https://twitter.com/leonesponcebsn" }), false)).not.toHaveProperty("error");
    expect(readSettingsForm(form({ contactEmail: "no es email" }), false)).toEqual({ error: "El email no es válido." });
    expect(readSettingsForm(form({ phone: "llámanos" }), false)).toHaveProperty("error");
  });
});
