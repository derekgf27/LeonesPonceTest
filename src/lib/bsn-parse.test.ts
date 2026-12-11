import { describe, expect, it } from "vitest";
import {
  bsnIdFrom,
  bsnLogo,
  bsnPhoto,
  bsnTeamAverages,
  gameLeaders,
  leonesView,
  matchBsnRoster,
  parseBsnGame,
  parseBsnPlayer,
  parseBsnPlayerLines,
  parseBsnRecentGames,
  parseBsnRecord,
  parseBsnRoster,
  parseBsnStandings,
  parseBsnTeamSeasonStats,
  parseBsnTeamSeason,
  sliceJson,
} from "./bsn-parse";

const ID = "ed63b22f-ca01-11f0-a33c-a99038a1fbbd";
/** Wraps text the way bsnpr.com embeds it: escaped inside self.__next_f.push chunks, split anywhere. */
const page = (payload: string) => {
  const half = Math.floor(payload.length / 2);
  return [payload.slice(0, half), payload.slice(half)].map((p) => `<script>self.__next_f.push([1,${JSON.stringify(p)}])</script>`).join("");
};

describe("sliceJson", () => {
  it("reads an object and ignores braces inside strings", () => {
    const text = 'x{"a":"}{","b":[1,{"c":2}]}tail';
    expect(sliceJson(text, 1)).toEqual({ a: "}{", b: [1, { c: 2 }] });
  });
});

describe("parseBsnPlayer", () => {
  it("reads season and career numbers, skipping small references to the same id", () => {
    const profile = {
      providerId: ID,
      name: "Jezreel de Jesús",
      avatarUrl: "https://images.dc.connect.sportradar.com/b12pt/abc?size=400",
      seasonsCount: 13,
      firstYear: 2013,
      lastYear: 2026,
      season: { year: 2026, playoffs: false, stats: { games: 29, pointsAvg: 20, reboundsTotalAvg: 2.86, assistsAvg: 4.17 } },
      career: {
        games: 328,
        pointsAvg: 16.408,
        reboundsTotalAvg: 3.119,
        assistsAvg: 3.7497,
        fieldGoalsPercentage: 0.4781,
        threePointersPercentage: 0.36405,
        freeThrowsPercentage: 0.8348,
      },
    };
    const html = page(`1:["$",{"providerId":"${ID}","name":"ref"}]\n2:${JSON.stringify(profile)}`);
    expect(parseBsnPlayer(html, ID)).toEqual({
      photo: "https://images.dc.connect.sportradar.com/b12pt/abc?size=800",
      season: { year: 2026, games: 29, ppg: 20, rpg: 2.9, apg: 4.2 },
      career: { firstYear: 2013, lastYear: 2026, seasons: 13, games: 328, ppg: 16.4, rpg: 3.1, apg: 3.7, fgPct: 47.8, threePct: 36.4, ftPct: 83.5 },
    });
  });

  it("returns null when the profile isn't there", () => {
    expect(parseBsnPlayer("<html></html>", ID)).toBeNull();
  });
});

describe("parseBsnRoster", () => {
  it("reads names, ids and season averages", () => {
    const html = page(`{"roster":[{"name":"Jezreel de Jesús","games":29,"ppg":20,"rpg":2.86,"apg":4.17,"href":"/jugadores/${ID}"}]}`);
    expect(parseBsnRoster(html)).toEqual([{ id: ID, name: "Jezreel de Jesús", games: 29, ppg: 20, rpg: 2.9, apg: 4.2 }]);
  });
});

describe("bsnPhoto", () => {
  it("only accepts BSN's photo host", () => {
    expect(bsnPhoto("https://evil.example.com/x.png")).toBeNull();
    expect(bsnPhoto(null)).toBeNull();
  });
});

describe("bsnIdFrom", () => {
  it("takes the id from a profile link", () => {
    expect(bsnIdFrom(`https://www.bsnpr.com/jugadores/${ID.toUpperCase()}?tab=carrera`)).toBe(ID);
    expect(bsnIdFrom("not a link")).toBeNull();
  });
});

describe("matchBsnRoster", () => {
  const roster = [
    "Jezreel de Jesús",
    "Jalen Bernard Crutcher",
    "Alejandro Vázquez",
    "Christian M. Negron",
    "Fernando Caballero Acevedo",
    "Kenneth Santos Vélez",
    "Jampier Lezcano",
    "Jared Ruiz",
  ].map((name) => ({ name }));

  it.each([
    ["Jezreel De Jesus", "Jezreel de Jesús"],
    ["Jalen Crutcher", "Jalen Bernard Crutcher"],
    ["Alejandro Vasquez", "Alejandro Vázquez"],
    ["Christian Negrón", "Christian M. Negron"],
    ["Fernando Caballero", "Fernando Caballero Acevedo"],
    ["Kenneth Santos", "Kenneth Santos Vélez"],
    ["Janpier Lezcano", "Jampier Lezcano"],
  ])("matches %s to %s", (ours, theirs) => {
    expect(matchBsnRoster(ours, roster)?.name).toBe(theirs);
  });

  it("does not guess when nobody fits", () => {
    expect(matchBsnRoster("Michael Devoe", roster)).toBeNull();
    expect(matchBsnRoster("Jared", roster)).toBeNull();
  });
});

describe("parseBsnTeamSeason / bsnTeamAverages", () => {
  it("reads the latest season's games from its record", () => {
    const html = page(`{"seasons":[{"year":2025,"record":"20–14"},{"year":2026,"team":0,"record":"15–19"}]}`);
    expect(parseBsnTeamSeason(html)).toEqual({ year: 2026, games: 34 });
  });

  it("works out team per-game averages from player lines", () => {
    const roster = [
      { id: "a", name: "A", games: 34, ppg: 20, rpg: 5, apg: 4 },
      { id: "b", name: "B", games: 17, ppg: 10, rpg: 8, apg: null },
    ];
    expect(bsnTeamAverages(roster, 34)).toEqual({ ppg: 25, rpg: 9, apg: 4 });
    expect(bsnTeamAverages([], 34)).toBeNull();
  });
});

describe("parseBsnGame", () => {
  const GAME = "abe8a670-844c-11f1-81cc-210305badeec";
  const LOGO = "https://bucketeer-ae1dd3bd-bbd2-4868-9768-9ee97911ae0e.s3.amazonaws.com/public/team-logos/x/aguada.webp";
  const line = (pts: number, reb: number, ast: number, extra: object = {}) => ({
    __typename: "MatchPlayerBoxscoreType",
    participated: true,
    minutes: 30,
    points: pts,
    reboundsTotal: reb,
    assists: ast,
    fieldGoalsMade: 5,
    fieldGoalsAttempted: 10,
    ...extra,
  });
  const center = {
    __typename: "MatchCenterType",
    providerMatchId: GAME,
    match: {
      startAt: "2026-07-30 00:00:00+00:00",
      status: "COMPLETE",
      uiState: "final",
      homeTeam: { code: "AGU", name: "Santeros de Aguada", nickname: "Santeros", score: "100" },
      visitorTeam: { code: "PON", name: "Leones de Ponce", nickname: "Leones", score: "89" },
      venue: { name: "Coliseo Ismael Chavalillo Delgado" },
    },
    periods: {
      periods: [
        { periodType: "REGULAR", homeTeam: { score: 25 }, visitorTeam: { score: 25 } },
        { periodType: "REGULAR", homeTeam: { score: 27 }, visitorTeam: { score: 23 } },
        { periodType: "REGULAR", homeTeam: { score: 21 }, visitorTeam: { score: 18 } },
        { periodType: "REGULAR", homeTeam: { score: 27 }, visitorTeam: { score: 23 } },
      ],
    },
    teamsBoxscore: { homeTeamBoxscore: { points: 100, pointsInThePaint: 58 }, visitorTeamBoxscore: { points: 89, pointsInThePaint: 46 } },
    homePlayersBoxscore: [{ player: { providerId: ID, fullName: "Joel Soriano", shirtNumber: "25" }, boxscore: line(32, 9, 1) }],
    visitorPlayersBoxscore: [
      { player: { fullName: "Jezreel de Jesús", shirtNumber: "3", playingPosition: "G" }, boxscore: line(24, 3, 7) },
      { player: { fullName: "Ismael Romero", shirtNumber: "8" }, boxscore: line(12, 11, 7) },
      { player: { fullName: "Banco" }, boxscore: { participated: false } },
    ],
    playByPlay: [{ description: "{not}[json]" }],
  };
  const html = page(
    `0:{"teams":[{"code":"AGU","logoUrl":"${LOGO}"},{"code":"PON","logoUrl":"https://evil.example/x.webp"}]}\n` +
      `32:["$","$L39",null,{"providerMatchId":"${GAME}","initialData":${JSON.stringify(center)}}]`,
  );

  it("reads score, periods, totals, players and logos", () => {
    const g = parseBsnGame(html);
    expect(g).toMatchObject({
      id: GAME,
      date: "2026-07-30T00:00:00.000Z",
      final: true,
      venue: "Coliseo Ismael Chavalillo Delgado",
      overtime: [false, false, false, false],
    });
    expect(g?.home).toMatchObject({ code: "AGU", nickname: "Santeros", logo: LOGO, score: 100, periods: [25, 27, 21, 27] });
    expect(g?.home.totals.paint).toBe(58);
    expect(g?.visitor.logo).toBeNull();
    expect(g?.visitor.players.map((p) => [p.name, p.number, p.played, p.line.pts])).toEqual([
      ["Jezreel de Jesús", "3", true, 24],
      ["Ismael Romero", "8", true, 12],
      ["Banco", null, false, 0],
    ]);
    expect(g?.home.players[0].id).toBe(ID);
  });

  it("sees the game from the Leones' side and picks their leaders", () => {
    const g = parseBsnGame(html)!;
    const v = leonesView(g);
    expect(v).toMatchObject({ home: false, result: "L" });
    expect(v?.us.code).toBe("PON");
    expect(gameLeaders(v!.us).map((l) => [l.key, l.player.name])).toEqual([
      ["pts", "Jezreel de Jesús"],
      ["reb", "Ismael Romero"],
      ["ast", "Jezreel de Jesús"],
    ]);
  });

  it("returns null without a match center", () => {
    expect(parseBsnGame(page("nothing here"))).toBeNull();
  });
});

describe("parseBsnRecentGames", () => {
  it("lists recent game ids in page order, once each", () => {
    const a = "abc08f95-844c-11f1-8184-2d2ac9558a27";
    const b = "abc9badb-844c-11f1-8a50-b15647f73d4d";
    expect(parseBsnRecentGames(page(`["$","$L16","recent-calendar-${a}",{}],["$","$L16","recent-calendar-${b}",{}],"recent-calendar-${a}"`))).toEqual([a, b]);
  });
});

describe("bsnLogo", () => {
  it("only accepts BSN's logo bucket", () => {
    expect(bsnLogo("https://bucketeer-ae1dd3bd-bbd2-4868-9768-9ee97911ae0e.s3.amazonaws.com/public/team-logos/a.webp")).not.toBeNull();
    expect(bsnLogo("https://bucketeer-ae1dd3bd-bbd2-4868-9768-9ee97911ae0e.s3.amazonaws.com/private/a.webp")).toBeNull();
    expect(bsnLogo("https://example.com/public/team-logos/a.webp")).toBeNull();
  });
});

describe("parseBsnRecord", () => {
  const strip = (cells: [string, string][]) =>
    `<dl class="x">${cells.map(([dt, dd]) => `<div style="a"><dt style="color:red">${dt}</dt><dd >${dd}</dd></div>`).join("")}</dl>`;

  it("reads the record strip on the team page", () => {
    const html = strip([
      ["Récord", "15-19"],
      ["Grupo B", "4to"],
      ["En casa", "10-7"],
      ["De visita", "5-12"],
      ["Puntos por juego", "92.4"],
    ]);
    expect(parseBsnRecord(html)).toEqual({
      w: 15,
      l: 19,
      home: { w: 10, l: 7 },
      away: { w: 5, l: 12 },
      group: { name: "Grupo B", place: "4to" },
    });
  });
  it("is null without an overall record", () => {
    expect(parseBsnRecord(strip([["En casa", "10-7"]]))).toBeNull();
    expect(parseBsnRecord("<p>Mantenimiento</p>")).toBeNull();
  });
});

describe("parseBsnTeamSeasonStats", () => {
  it("reads BSN's team season averages, percentages as 0–100", () => {
    const json = {
      data: {
        team: {
          seasonStats: {
            pointsAverage: 92.41,
            reboundsTotalAverage: 35.68,
            assistsAverage: 19.44,
            stealsAverage: 5.82,
            blocksAverage: 2.56,
            turnoversAverage: 9.91,
            fieldGoalsPercentage: 0.500657,
            threePointersPercentage: 0.373894,
            freeThrowsPercentage: 0.707819,
            pointsInThePaintAverage: 42.88,
            pointsSecondChanceAverage: 8.38,
            pointsFromBenchAverage: 24.74,
          },
        },
      },
    };
    expect(parseBsnTeamSeasonStats(json)).toEqual({
      ppg: 92.4,
      rpg: 35.7,
      apg: 19.4,
      spg: 5.8,
      bpg: 2.6,
      tov: 9.9,
      fgPct: 50.1,
      tpPct: 37.4,
      ftPct: 70.8,
      paint: 42.9,
      secondChance: 8.4,
      bench: 24.7,
    });
  });
  it("is null for errors or an unknown team", () => {
    expect(parseBsnTeamSeasonStats({ errors: [{ message: "x" }] })).toBeNull();
    expect(parseBsnTeamSeasonStats({ data: { team: null } })).toBeNull();
  });
});

describe("parseBsnPlayerLines", () => {
  const node = (name: string, providerId: string, jerseyNumber: string | null, stats: Record<string, number>) => ({
    node: { providerId, name, avatarUrl: null, seasonRoster: jerseyNumber == null ? null : { jerseyNumber }, stats },
  });
  it("reads each player's season with the team, best scorer first", () => {
    const json = {
      data: {
        teamPlayersStatsConnection: {
          edges: [
            node("Christian M. Negron", "A3BCF688-CA02-11F0-8611-2F7D6DA7CC8D", "22", {
              games: 32,
              minutes: 534.1,
              pointsAvg: 6.34,
              reboundsTotalAvg: 3.59,
              assistsAvg: 0.75,
              stealsAvg: 0.34,
              blocksAvg: 0.78,
              fieldGoalsPercentage: 0.666667,
              threePointersPercentage: 0,
              freeThrowsPercentage: 0.563636,
            }),
            node("Terence Davis", ID, null, { games: 10, minutes: 288.8, pointsAvg: 14.3, reboundsTotalAvg: 5 }),
            node("Never Played", "b3bcf688-ca02-11f0-8611-2f7d6da7cc8d", "9", { games: 0 }),
          ],
        },
      },
    };
    expect(parseBsnPlayerLines(json)).toEqual([
      {
        id: ID,
        name: "Terence Davis",
        number: null,
        photo: null,
        games: 10,
        mpg: 28.9,
        ppg: 14.3,
        rpg: 5,
        apg: null,
        spg: null,
        bpg: null,
        fgPct: null,
        tpPct: null,
        ftPct: null,
      },
      {
        id: "a3bcf688-ca02-11f0-8611-2f7d6da7cc8d",
        name: "Christian M. Negron",
        number: 22,
        photo: null,
        games: 32,
        mpg: 16.7,
        ppg: 6.3,
        rpg: 3.6,
        apg: 0.8,
        spg: 0.3,
        bpg: 0.8,
        fgPct: 66.7,
        tpPct: 0,
        ftPct: 56.4,
      },
    ]);
  });
  it("is empty for errors", () => {
    expect(parseBsnPlayerLines({ errors: [{ message: "Operation name is required." }] })).toEqual([]);
  });
});

describe("parseBsnStandings", () => {
  const row = (code: string, nick: string, won: number | null, lost: number) => ({ team: { name: nick, nick, code }, won, lost, pct: ".500" });
  const standingsPage = (groups: unknown) => page(`["$","$L2e",null,{"id":"standings","groups":${JSON.stringify(groups)},"games":[]}]`);

  it("reads the two groups of 2026 in BSN's order", () => {
    const html = standingsPage([
      { name: "Grupo A", rows: [row("BAY", "Vaqueros", 22, 12)] },
      { name: "Grupo B", rows: [row("SGE", "Atléticos", 21, 13), row("PON", "Leones", 15, 19)] },
    ]);
    expect(parseBsnStandings(html)).toEqual([
      { name: "Grupo A", rows: [{ code: "BAY", nickname: "Vaqueros", w: 22, l: 12 }] },
      {
        name: "Grupo B",
        rows: [
          { code: "SGE", nickname: "Atléticos", w: 21, l: 13 },
          { code: "PON", nickname: "Leones", w: 15, l: 19 },
        ],
      },
    ]);
  });
  it("reads a single table without a name, as from 2027, starting at 0-0", () => {
    const tables = parseBsnStandings(standingsPage([{ name: null, rows: [row("BAY", "Vaqueros", 0, 0), row("PON", "Leones", 0, 0)] }]));
    expect(tables).toHaveLength(1);
    expect(tables[0].rows.map((r) => r.code)).toEqual(["BAY", "PON"]);
  });
  it("is empty when a row is incomplete, the Leones are missing or the page has no table", () => {
    expect(parseBsnStandings(standingsPage([{ name: "", rows: [row("PON", "Leones", 1, 0), row("BAY", "Vaqueros", null, 1)] }]))).toEqual([]);
    expect(parseBsnStandings(standingsPage([{ name: "", rows: [row("BAY", "Vaqueros", 1, 0)] }]))).toEqual([]);
    expect(parseBsnStandings("<p>Mantenimiento</p>")).toEqual([]);
  });
});
