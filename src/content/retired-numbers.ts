/**
 * The Leones' retired numbers, one entry per legend. To add or change one, edit this file (there is no Panel form).
 * Only numbers the club's ownership has confirmed go here.
 *
 * Sources: the club's archive (HISTORIA.zip: bios, the legends workbook and stat sheets), plus Olympedia, Wikipedia,
 * Noticel and Primera Hora for dates, full names, the #10 ceremony, the coliseum, heights and weights.
 * - Positions are always in English ("Point Guard", "Forward / Center"): see LegendPosition.
 * - Height as printed (feet and inches), weight in pounds. #5 from the club workbook; #8 and #10 from Wikipedia
 *   (Olympedia lists #8 at 80 kg / 176 lb, Wikipedia 170 lb).
 * - Photos are the club's own: #4, #8 and #10 are cut-outs (background removed) of archive photos (#4 is the
 *   red "LEONES 4" photo, "Tonito Colon (9)"; #8 from the color photo with fans in one of the scanned PDFs in his
 *   folder, people behind him removed by hand). #4 and #8 are cut at the knees. #16 is his 1984 portrait. The archive has no photo of #6.
 * - #4: es.wikipedia lists 1.83 m / 82 kg; Olympedia lists 201 cm (taken as an error for a point guard). Retired in 2010
 *   per the club bio. #6: rebounds and assists weren't tracked before 1965, so only seasons, games and points (Ponce
 *   only; his 3,673 career points include Mayagüez). #16: the archive's stats start in 1957, so none are shown; the club
 *   bios disagree on his first season (1946 vs 1947, at 16) and on a 1952 title (he was in the army that year).
 * - Open with ownership: the retirement years of #5, #6, #8 and #16; Pachín's MVP count (the archive says 6, other
 *   sources 4). #9, #11, #13, #14 and #18 are retired but have more than one candidate, so they wait for ownership.
 */
import type { RetiredNumber } from "@/lib/retired-shared";

const none = { retiredYear: null, died: null, cutout: false, threes: null, mvps: null, games: null } as const;

export const RETIRED_NUMBERS: RetiredNumber[] = [
  {
    ...none,
    id: "draft-4",
    number: "4",
    name: "Toñito Colón",
    fullName: "Javier Antonio Colón Rodríguez",
    position: "Point Guard",
    height: "6'0\"",
    weight: 181,
    nickname: null,
    years: "1987–2008",
    born: "1969-06-04",
    hometown: "Ponce",
    photo: "/media/legends/4-tonito-colon.png",
    cutout: true,
    retiredYear: 2010,
    seasons: 21,
    games: 555,
    points: 6849,
    rebounds: 1926,
    assists: 2748,
    threes: 623,
    mvps: 1,
    bio:
      "Nació en el barrio San Antón de Ponce y se formó bajo César Bocachica en la urbanización Constancia. Debutó con los Leones en 1987 y en 1990 ya era regular en el equipo que le devolvió a Ponce el campeonato después de 26 años.\n\n" +
      "Ganó cinco campeonatos con Ponce (1990, 1992, 1993, 2002 y 2004, este último como capitán), fue Jugador Más Valioso de la Serie Final en 1993 y 2004 y Jugador Más Valioso del BSN en 1997. Jugó 21 temporadas con los Leones y es el líder de la franquicia en puntos. Se retiró en 2009 y en 2010, ya como asistente del dirigente Pedro Cintrón, la franquicia retiró su número 4.\n\n" +
      "Representó a Puerto Rico en 14 ocasiones, entre ellas los Juegos Olímpicos de Barcelona 1992 y los Mundiales de 1994 y 1998. Está en la Galería de los Inmortales del Deporte Ponceño (2014).",
  },
  {
    ...none,
    id: "draft-5",
    number: "5",
    name: "Joe Hatton",
    fullName: "José Hatton Gotay",
    position: "Forward / Center",
    height: "6'4\"",
    weight: 200,
    nickname: null,
    years: "1966–1976",
    born: "1948-05-17",
    died: "2022-07-01",
    hometown: "Ponce",
    photo: "/media/legends/5-joe-hatton.jpg",
    seasons: 11,
    games: 234,
    points: 3796,
    rebounds: 1160,
    assists: 543,
    bio:
      "Desde niño fue estrella: formó parte del equipo Biddy de los Ponce Leones que se proclamó campeón y fue escogido All-American en el torneo nacional Biddy de Estados Unidos. Jugó con el Colegio Ponceño de Varones, la Academia Santa María y la Universidad Católica.\n\n" +
      "Desde 1966 jugó once temporadas con los Leones. Anotó en doble dígito en nueve de ellas, con un promedio de por vida de 16.2 puntos por juego y 3,796 puntos. Fue anotador por naturaleza, pero lo que marcó su carrera fue su defensa: fogosidad, pasión y compromiso con Ponce. Una lesión en la rodilla obligó su retiro, y luego dirigió al equipo.\n\n" +
      "Con la Selección Nacional jugó los Juegos Olímpicos de México 1968 y Múnich 1972, ganó plata en los Panamericanos de 1971 y bronce en los Centroamericanos de 1970. Está en la Galería de los Inmortales del Deporte Ponceño (1986) y en el Pabellón de la Fama del Deporte Puertorriqueño.",
  },
  {
    ...none,
    id: "draft-6",
    number: "6",
    name: "Tomás Gutiérrez",
    fullName: "Tomás Gutiérrez Ferrer",
    position: "Shooting Guard",
    height: "6'1\"",
    weight: 165,
    nickname: "Guabina",
    years: "1958–1971",
    born: "1940-12-29",
    died: "2018-02-02",
    hometown: "Guayama",
    photo: null,
    seasons: 14,
    games: 261,
    points: 3483,
    rebounds: null,
    assists: null,
    mvps: 1,
    bio:
      "Nació en Guayama y se crió en el barrio Portugués de Ponce. Llegó a los Leones en 1958 y jugó con Ponce hasta 1971, antes de terminar su carrera con Mayagüez.\n\n" +
      "Ganó cinco campeonatos con los Leones (1960, 1961, 1964, 1965 y 1966) y fue subcampeón en 1958, 1963 y 1967. Fue el Jugador Más Valioso del BSN en 1961. En 1958 jugó la Serie del Caribe.\n\n" +
      "Con Puerto Rico jugó los Juegos Olímpicos de Tokio 1964 y México 1968, ganó oro en los Centroamericanos de 1962 y bronce en los Panamericanos de 1963. Está en la Galería de los Inmortales del Deporte Ponceño (1985).",
  },
  {
    ...none,
    id: "draft-8",
    number: "8",
    name: "Juan Pachín Vicéns",
    fullName: "Juan Vicéns Sastre",
    position: "Point Guard",
    height: "5'9\"",
    weight: 170,
    nickname: "El Jeep",
    years: "1950–1966",
    born: "1934-09-07",
    died: "2007-02-18",
    hometown: "Ciales",
    photo: "/media/legends/8-pachin-vicens.png",
    cutout: true,
    seasons: 17,
    points: 5102,
    rebounds: null,
    assists: null,
    mvps: 6,
    bio:
      "Nació en Ciales y llegó a Ponce a los 16 años para estudiar en el Colegio Ponceño de Varones. Su hermano “Coco”, estrella de los Leones, exigió que lo firmaran; en 1950 los Leones lo firmaron, y en 1952 los condujo a su primer campeonato.\n\n" +
      "Ganó siete campeonatos con Ponce (1952, 1954, 1960, 1961, 1964, 1965 y 1966) y fue Jugador Más Valioso en seis ocasiones. Fue campeón de anotaciones en 1958 y el primer jugador en la historia del BSN en llegar a 5,000 puntos. Los Leones no habían ganado un campeonato hasta que llegó el “Jeep”, y tras su retiro no volvieron a ganar en 24 años.\n\n" +
      "Con Puerto Rico jugó dos Olimpiadas (1960 y 1964), dos Mundiales y fue escogido el Mejor Jugador del Mundo en el Mundial de Chile 1959. Fue All-American con Kansas State, donde llevó al equipo al Sweet Sixteen de la NCAA en 1956, y rechazó una invitación de los New York Knicks para seguir jugando por Puerto Rico. Dirigió a Ponce y a la Selección. Está en el Pabellón de la Fama del Deporte Puertorriqueño (1974) y en la Galería de los Inmortales del Deporte Ponceño (1983). En 1972 los Leones le dieron su nombre a su nuevo coliseo, el Coliseo Juan “Pachín” Vicéns, que sigue siendo la casa del equipo.",
  },
  {
    ...none,
    id: "draft-10",
    number: "10",
    name: "Bobby Joe Hatton",
    fullName: "Roberto José Hatton Negrón",
    position: "Point Guard",
    height: "6'2\"",
    weight: 175,
    nickname: null,
    years: "2001–2007, 2009–2010",
    born: "1976-10-11",
    hometown: "Ponce",
    photo: "/media/legends/10-bobby-joe-hatton.png",
    cutout: true,
    retiredYear: 2017,
    seasons: 9,
    games: 213,
    points: 3180,
    rebounds: 721,
    assists: 1201,
    threes: 239,
    mvps: 1,
    bio:
      "Hijo de la leyenda Joe Hatton, continuó su legado con su gran fuego competitivo. Se formó en la Escuela de Baloncesto de Constancia y jugó en la NCAA División I con Marist. Llegó a los Leones en 2001 mediante un cambio con San Germán.\n\n" +
      "Con Ponce ganó los campeonatos de 2002 y 2004, fue Jugador Más Valioso del BSN en 2005 y campeón de asistencias en 2005 y 2007. En 2007 promedió 9.2 asistencias por juego, récord de la franquicia. Fue capitán del equipo. Luego fue asistente de Nelson Colón en los campeonatos de 2014 y 2015.\n\n" +
      "Con Puerto Rico ganó plata en el Mundial Sub-22 de 1997 y oro en el Centrobasket de 2003. Jugó las Olimpiadas de Atenas 2004, en el equipo que le dio a Estados Unidos su primera derrota olímpica con jugadores de la NBA, y el Mundial de 2006.",
  },
  {
    ...none,
    id: "draft-16",
    number: "16",
    name: "José Antonio Morales",
    fullName: null,
    position: "Guard / Forward",
    height: "6'0\"",
    weight: null,
    nickname: "Toño",
    years: "1947–1962",
    born: "1930-10-21",
    died: "2018-12-13",
    hometown: "Ponce",
    photo: "/media/legends/16-tono-morales.jpg",
    seasons: null,
    points: null,
    rebounds: null,
    assists: null,
    bio:
      "Nació en Ponce y llegó a los Leones con apenas 16 años. Fue uno de los mejores defensores de su época y uno de los primeros en usar el tiro en suspensión a una mano. Jugó con la Universidad de Long Island y en 1952 dejó de jugar para servir en el ejército.\n\n" +
      "Ganó los campeonatos de 1954, 1960 y 1961 con Ponce. Con Puerto Rico jugó el Cuadrangular de Madrid, los Centroamericanos de 1954 y el Mundial de Chile 1959.\n\n" +
      "Está en la Galería de los Inmortales del Deporte Ponceño (1984) y en el Pabellón de la Fama del Deporte Puertorriqueño. Murió en Miami en 2018, a los 88 años.",
  },
];
