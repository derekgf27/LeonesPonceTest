/**
 * Privacy policy for /privacidad, in Spanish and English. It describes what the site actually does:
 * update it whenever a form, a cookie, an embed or an outside service changes.
 * Contact details (email, phone, address) come from the site settings, not from here.
 */

export const PRIVACY_UPDATED = "2026-12-07";

type Text = { es: string; en: string };
/** Shown in this order: paragraphs, then the list, then the closing paragraphs. */
export type PrivacySection = { id: string; title: Text; paragraphs?: Text[]; items?: Text[]; after?: Text[] };

export const PRIVACY_INTRO: Text = {
  es: "Los Leones de Ponce respetan tu privacidad. Esta política explica qué datos recoge este sitio, para qué los usamos y con quién los compartimos.",
  en: "The Leones de Ponce respect your privacy. This policy explains what data this site collects, what we use it for and who we share it with.",
};

export const PRIVACY_SECTIONS: PrivacySection[] = [
  {
    id: "datos",
    title: { es: "Lo que recogemos", en: "What we collect" },
    paragraphs: [
      {
        es: "Solo recogemos los datos que tú nos das en los formularios del sitio:",
        en: "We only collect the information you give us in the site's forms:",
      },
    ],
    items: [
      {
        es: "Auspicios (/auspiciadores): tu nombre, empresa, email, teléfono (opcional), lo que te interesa y tu mensaje.",
        en: "Sponsorships (/auspiciadores): your name, company, email, phone (optional), what you're interested in and your message.",
      },
      {
        es: "Abonados (/boletos): tu nombre, email, teléfono (opcional), cuántos asientos buscas y tu mensaje.",
        en: "Season tickets (/boletos): your name, email, phone (optional), how many seats you want and your message.",
      },
      {
        es: "Boletín: tu email, si te suscribes.",
        en: "Newsletter: your email, if you sign up.",
      },
    ],
  },
  {
    id: "uso",
    title: { es: "Para qué los usamos", en: "How we use it" },
    items: [
      {
        es: "Para contestarte sobre tu solicitud de auspicio o de abonado.",
        en: "To reply to your sponsorship or season-ticket request.",
      },
      {
        es: "Para enviarte el boletín, si te suscribiste. Cada email trae un enlace para darte de baja.",
        en: "To send you the newsletter, if you signed up. Every email has a link to unsubscribe.",
      },
    ],
    after: [
      {
        es: "No vendemos tus datos ni los usamos para anuncios.",
        en: "We don't sell your data or use it for advertising.",
      },
    ],
  },
  {
    id: "compartir",
    title: { es: "Con quién los compartimos", en: "Who we share it with" },
    paragraphs: [
      {
        es: "Solo con los servicios que hacen funcionar el sitio, y solo para lo que se explica arriba:",
        en: "Only with the services that run the site, and only for the purposes above:",
      },
    ],
    items: [
      {
        es: "Sanity, donde se guardan las solicitudes de forma privada para el personal del equipo.",
        en: "Sanity, where requests are stored privately for team staff.",
      },
      {
        es: "Nuestro servicio de email, que avisa al personal de cada solicitud nueva.",
        en: "Our email service, which notifies staff of each new request.",
      },
      {
        es: "Mailchimp, que envía el boletín.",
        en: "Mailchimp, which sends the newsletter.",
      },
      {
        es: "El proveedor de hosting del sitio.",
        en: "The site's hosting provider.",
      },
    ],
  },
  {
    id: "compras",
    title: { es: "Boletos y compras", en: "Tickets and purchases" },
    paragraphs: [
      {
        es: "Los boletos los vende TicketPlusPR, los jerseys y la ropa oficial los vende AC Sports, y el merch lo vende Printify. Aunque se muestren dentro de este sitio, los datos de pago y de envío los recoge cada uno de ellos, bajo su propia política de privacidad. Los Leones no ven ni guardan los datos de tu tarjeta.",
        en: "Tickets are sold by TicketPlusPR, official jerseys and gear by AC Sports, and merch by Printify. Even when they appear inside this site, payment and shipping details are collected by each of them under their own privacy policy. The Leones never see or store your card details.",
      },
    ],
  },
  {
    id: "cookies",
    title: { es: "Cookies y almacenamiento", en: "Cookies and storage" },
    paragraphs: [
      {
        es: "El sitio no usa cookies de publicidad ni de rastreo. En tu navegador solo guarda:",
        en: "The site doesn't use advertising or tracking cookies. It only stores in your browser:",
      },
    ],
    items: [
      { es: "El idioma que escoges (español o inglés).", en: "The language you choose (Spanish or English)." },
      { es: "Si cerraste el aviso de la parte de arriba.", en: "Whether you closed the notice at the top." },
      {
        es: "Una cookie de inicio de sesión, solo para el personal que entra al Panel.",
        en: "A sign-in cookie, only for staff who use the Panel.",
      },
    ],
  },
  {
    id: "terceros",
    title: { es: "Contenido de otros sitios", en: "Content from other sites" },
    paragraphs: [
      {
        es: "Algunas páginas muestran contenido de otros servicios: videos de YouTube (en su modo de privacidad mejorada), el mapa de Google Maps en Contacto y las tiendas de boletos y ropa. Esos servicios pueden recoger datos según sus propias políticas cuando los usas.",
        en: "Some pages show content from other services: YouTube videos (in privacy-enhanced mode), the Google Maps map on Contact, and the ticket and gear stores. Those services may collect data under their own policies when you use them.",
      },
      {
        es: "Para evitar abusos, usamos tu dirección IP por unos minutos para limitar cuántas solicitudes se envían seguidas. No la guardamos.",
        en: "To prevent abuse, we use your IP address for a few minutes to limit how many requests are sent in a row. We don't store it.",
      },
    ],
  },
  {
    id: "tiempo",
    title: { es: "Cuánto tiempo los guardamos", en: "How long we keep it" },
    paragraphs: [
      {
        es: "Guardamos las solicitudes mientras las atendemos y por el tiempo razonable después para darles seguimiento. El email del boletín se guarda hasta que te des de baja.",
        en: "We keep requests while we handle them and for a reasonable time afterwards to follow up. Your newsletter email is kept until you unsubscribe.",
      },
    ],
  },
  {
    id: "derechos",
    title: { es: "Tus opciones", en: "Your choices" },
    paragraphs: [
      {
        es: "Puedes pedirnos ver, corregir o borrar los datos que nos diste. Escríbenos o llámanos con los datos de abajo y lo haremos.",
        en: "You can ask us to show, correct or delete the information you gave us. Contact us using the details below and we'll take care of it.",
      },
      {
        es: "Este sitio no está dirigido a menores de 13 años y no recogemos a sabiendas datos de menores.",
        en: "This site isn't directed at children under 13, and we don't knowingly collect data from children.",
      },
    ],
  },
  {
    id: "cambios",
    title: { es: "Cambios a esta política", en: "Changes to this policy" },
    paragraphs: [
      {
        es: "Si cambiamos esta política, publicaremos la nueva versión en esta página con su fecha.",
        en: "If we change this policy, we'll post the new version on this page with its date.",
      },
    ],
  },
];
