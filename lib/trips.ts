export type DifficultyLevel = "moderate" | "tough";

export interface TrailPhoto {
  id: string;
  url: string;
  thumbUrl: string;
  caption: string;
  locationLabel: string;
  photographer: string;
  /** Position along the GPX route from 0 (start) to 1 (end) */
  routeProgress: number;
  /** Slight pixel offset [x, y] so hovering cards fan out gracefully */
  offset?: [number, number];
  /** Personal photo (not from UT.no) */
  isPersonal?: boolean;
}

export interface BonusTrail {
  id: string;
  label: string;
  note: string;
  gpxPath: string;
  color: string;
  /** Optional photo shown inside the map callout box and full-size lightbox */
  imageUrl?: string;
  /** Position along the bonus trail from 0 (start) to 1 (end) where the note attaches */
  noteProgress?: number;
}

export interface TripOption {
  id: "preikestolen" | "romsdalseggen" | "kjerag" | "gaustatoppen";
  name: string;
  subtitle: string;
  region: string;
  utUrl: string;
  gpxPath: string;
  /** Hero photo URL */
  heroImage: string;
  /** Short evocative pitch */
  tagline: string;
  /** Detailed Norwegian description */
  description: string;
  /** Special note (e.g. evening hike, shuttle bus, overnight suggestion) */
  specialTip: string;
  /** Required core stats */
  distanceKm: number;
  distanceNote: string;
  durationText: string;
  durationHoursNote: string;
  difficulty: DifficultyLevel;
  difficultyLabel: string;
  difficultyBadgeColor: string;
  driveTimeFromRevetal: string;
  driveDistanceKm: number;
  elevationGainM: number;
  summitElevationM: number;
  routeType: "Tur/retur" | "Fra A til B";
  /** Map overview pin [lon, lat] */
  pinCoords: [number, number];
  /** Cinematic 3D camera config when zoomed in */
  camera: {
    pitch: number;
    bearing: number;
    paddingTop?: number;
  };
  /** Accent hex color for GPX route glow */
  accentColor: string;
  /** Popular photos hovering along the trail */
  photos: TrailPhoto[];
  /** Optional nearby bonus GPX tracks (e.g. personal via ferrata highlight) */
  bonusTrails?: BonusTrail[];
}

const utImg = (uri: string, width = 1200) =>
  `https://res.cloudinary.com/ntb/image/upload/w_${width},q_80,f_auto/v1/${uri}`;

export const TRIPS: TripOption[] = [
  {
    id: "preikestolen",
    name: "Preikestolen",
    subtitle: "Kveldstur tur/retur over Lysefjorden",
    region: "Rogaland · Lysefjorden",
    utUrl: "https://ut.no/turforslag/1111875",
    gpxPath: "/gpx/preikestolen.gpx",
    heroImage: utImg("trips/epys9cordqzfqxb0z0de", 1200),
    tagline:
      "Magisk kveldslys og færre folk på Norges mest ikoniske fjellplatå.",
    description:
      "En klassiker som blir helt spesiell når vi går tur/retur én sommerkveld. Stien fra Preikestolen Fjellstue byr på sherpatrapper, fjellvann og storslått utsikt – før selve platået åpner seg 604 meter loddrett over Lysefjorden.",
    specialTip:
      "Kveldstur-idé: Start utpå ettermiddagen, nyt gyllent kveldslys på platået nesten alene, og gå ned i skumringen (jeg tar med hodelykter!).",
    distanceKm: 8.2,
    distanceNote: "Tur/retur",
    durationText: "2,5–4 t",
    durationHoursNote: "UT.no: 2 t 30 min · rolig kveldstempo ca. 3–4 t",
    difficulty: "moderate",
    difficultyLabel: "Middels (Blå)",
    difficultyBadgeColor: "#38bdf8",
    driveTimeFromRevetal: "ca. 6 t 45 min",
    driveDistanceKm: 385,
    elevationGainM: 369,
    summitElevationM: 604,
    routeType: "Tur/retur",
    pinCoords: [6.1883, 58.9866],
    camera: {
      pitch: 58,
      bearing: 28,
    },
    accentColor: "#38bdf8",
    photos: [
      {
        id: "preik-1",
        url: utImg("trips/xendfrnbnkbrtgst15fo", 1200),
        thumbUrl: utImg("trips/xendfrnbnkbrtgst15fo", 420),
        caption: "Utsikt innover Lysefjorden med Preikestolen i siktet.",
        locationLabel: "Neverdalsfjellet",
        photographer: "John Petter Nordbø",
        routeProgress: 0.25,
        offset: [-18, -28],
      },
      {
        id: "preik-2",
        url: utImg("trips/vwwatj0jk48dfzixnlsj", 1200),
        thumbUrl: utImg("trips/vwwatj0jk48dfzixnlsj", 420),
        caption:
          "På vei ut mot kanten – kveldstur gir roligere stemning enn midt på dagen.",
        locationLabel: "Platåkanten",
        photographer: "Kjell Helle-Olsen",
        routeProgress: 0.56,
        offset: [16, -24],
      },
      {
        id: "preik-3",
        url: utImg("trips/i4glo7ppmvy14nlojopj", 1200),
        thumbUrl: utImg("trips/i4glo7ppmvy14nlojopj", 420),
        caption: "604 meter loddrett over Lysefjorden – et vilt sug i magen.",
        locationLabel: "Over Lysefjorden",
        photographer: "Odd Inge Worsøe",
        routeProgress: 0.8,
        offset: [-20, -26],
      },
      {
        id: "preik-4",
        url: utImg("trips/epys9cordqzfqxb0z0de", 1200),
        thumbUrl: utImg("trips/epys9cordqzfqxb0z0de", 420),
        caption: "Selve Preikestolen – premien på toppen av turen!",
        locationLabel: "Preikestolen (604 moh.)",
        photographer: "Odd-Inge Worsøe",
        routeProgress: 0.98,
        offset: [22, -32],
      },
    ],
  },
  {
    id: "romsdalseggen",
    name: "Romsdalseggen",
    subtitle: "Vengedalen til Åndalsnes over luftige fjellrygger",
    region: "Møre og Romsdal · Åndalsnes",
    utUrl: "https://ut.no/turforslag/115028",
    gpxPath: "/gpx/romsdalseggen.gpx",
    heroImage: utImg("trips/z8c6nhwlcfu1c9yqmm6x", 1200),
    tagline:
      "En av verdens vakreste fjellturer med Trollveggen og Romsdalshorn som kulisse.",
    description:
      "En skikkelig drømmetur fra A til B! Vi tar bussen fra Åndalsnes opp til Vengedalen og går høyt langs eggen over Halsaskaret og Mjølvafjellet, med panoramautsikt mot Romsdalshorn, Trollveggen og fjorden langt der nede.",
    specialTip:
      "Logistikk: Vi parkerer i Åndalsnes sentrum og tar Romsdalseggenbussen opp til start – så ender vi rett nede i byen etterpå!",
    distanceKm: 10.8,
    distanceNote: "Fra A til B",
    durationText: "5–8 t",
    durationHoursNote: "UT.no: ca. 7 timer",
    difficulty: "tough",
    difficultyLabel: "Krevende (Rød)",
    difficultyBadgeColor: "#fb7185",
    driveTimeFromRevetal: "ca. 7 t 30 min",
    driveDistanceKm: 545,
    elevationGainM: 900,
    summitElevationM: 1216,
    routeType: "Fra A til B",
    pinCoords: [7.756, 62.548],
    camera: {
      pitch: 50,
      bearing: 0,
    },
    accentColor: "#34d399",
    photos: [
      {
        id: "roms-1",
        url: utImg("trips/z8c6nhwlcfu1c9yqmm6x", 1200),
        thumbUrl: utImg("trips/z8c6nhwlcfu1c9yqmm6x", 420),
        caption:
          "Romsdalseggen åpner seg – fjell, dal og fjord på alle kanter.",
        locationLabel: "Opp fra Vengedalen",
        photographer: "Line H. Braute",
        routeProgress: 0.18,
        offset: [18, -26],
      },
      {
        id: "roms-2",
        url: utImg("trips/vhfbzlmpbzvcrldi03jx", 1200),
        thumbUrl: utImg("trips/vhfbzlmpbzvcrldi03jx", 420),
        caption:
          "På toppen av Mjølvafjellet etter å ha forsert luftige Halsaskaret.",
        locationLabel: "Mjølvafjellet (1216 moh.)",
        photographer: "Astrid Kipperberg",
        routeProgress: 0.42,
        offset: [-18, -32],
      },
      {
        id: "roms-3",
        url: utImg("trips/lxgjylgfqkordsilcumg", 1200),
        thumbUrl: utImg("trips/lxgjylgfqkordsilcumg", 420),
        caption: "Utsikt mot Romsdalen, Romsdalshorn og selveste Trollveggen.",
        locationLabel: "Langs eggen",
        photographer: "Karin Sætervik",
        routeProgress: 0.65,
        offset: [20, -28],
      },
      {
        id: "roms-4",
        url: utImg("trips/denkzstr2s8yurjlwlh4", 1200),
        thumbUrl: utImg("trips/denkzstr2s8yurjlwlh4", 420),
        caption: "Over tåka på vei ned mot Rampestreken og Åndalsnes.",
        locationLabel: "Ned mot Åndalsnes",
        photographer: "Petter Braute",
        routeProgress: 0.86,
        offset: [-16, -24],
      },
    ],
    bonusTrails: [
      {
        id: "vestveggen-via-ferrata",
        label: "Romsdalsstigen · Vestveggen",
        note: "Her har jeg klatra før!",
        gpxPath: "/gpx/vestveggen-via-ferrata.gpx",
        color: "#f43f5e",
        imageUrl: "/images/vestveggen-klatring.jpg",
        noteProgress: 0.35,
      },
    ],
  },
  {
    id: "kjerag",
    name: "Kjerag & Kjeragbolten",
    subtitle: "Majesteten i Lysefjorden – 1000 m rett ned",
    region: "Rogaland · Lysebotn",
    utUrl: "https://ut.no/turforslag/118458905",
    gpxPath: "/gpx/kjerag.gpx",
    heroImage: utImg("trips/qltxnqqsnegfkv7yjazo", 1200),
    tagline:
      "Rå granitt, kjettinger i bratte partier og verdens villeste fotostopp.",
    description:
      "Fra Øygardstøl går turen over 3 markante fjellrygger og blankskurte granittsva med faste kjettinger i de bratteste partiene. Belønningen er utsikten fra Nesatindene og selveste Kjeragbolten – fastkilt 1000 meter over Lysefjorden.",
    specialTip:
      "Sommerrute: Fjellveien over Suleskard (Fv500) åpner i mai/juni og er en naturopplevelse i seg selv!",
    distanceKm: 9.3,
    distanceNote: "Tur/retur",
    durationText: "5–6 t",
    durationHoursNote: "UT.no: 6 timer",
    difficulty: "tough",
    difficultyLabel: "Krevende (Rød)",
    difficultyBadgeColor: "#fb7185",
    driveTimeFromRevetal: "ca. 5 t 15 min",
    driveDistanceKm: 340,
    elevationGainM: 621,
    summitElevationM: 1020,
    routeType: "Tur/retur",
    pinCoords: [6.5935, 59.0336],
    camera: {
      pitch: 50,
      bearing: 180,
    },
    accentColor: "#f59e0b",
    photos: [
      {
        id: "kjerag-1",
        url: utImg("trips/w8ah5ihyuskbv3pk1yzs", 1200),
        thumbUrl: utImg("trips/w8ah5ihyuskbv3pk1yzs", 420),
        caption: "Utsikt tilbake mot Lysebotn i starten av klatringen.",
        locationLabel: "Start fra Øygardstøl",
        photographer: "Anna Dypvik Sødahl",
        routeProgress: 0.16,
        offset: [18, -26],
      },
      {
        id: "kjerag-2",
        url: utImg("trips/taopjlyapex8vemijm5x", 1200),
        thumbUrl: utImg("trips/taopjlyapex8vemijm5x", 420),
        caption:
          "Faste stålkjettinger hjelper oss trygt opp de bratteste granittsvaene.",
        locationLabel: "Kjettingpartiet",
        photographer: "Anna Dypvik Sødahl",
        routeProgress: 0.44,
        offset: [-16, -26],
      },
      {
        id: "kjerag-3",
        url: utImg("trips/xzum1xijjx2hpq5vlxl0", 1200),
        thumbUrl: utImg("trips/xzum1xijjx2hpq5vlxl0", 420),
        caption: "Svimlende utsikt over Lysefjorden fra Nesatindene.",
        locationLabel: "Nesatindene",
        photographer: "Odd Inge Worsøe",
        routeProgress: 0.74,
        offset: [18, -30],
      },
      {
        id: "kjerag-4",
        url: utImg("trips/qltxnqqsnegfkv7yjazo", 1200),
        thumbUrl: utImg("trips/qltxnqqsnegfkv7yjazo", 420),
        caption: "Tør vi å gå ut på Kjeragbolten? 1000 høydemeter rett ned!",
        locationLabel: "Kjeragbolten",
        photographer: "Kjell Helle-Olsen",
        routeProgress: 0.98,
        offset: [-20, -32],
      },
    ],
  },
  {
    id: "gaustatoppen",
    name: "Gaustatoppen",
    subtitle: "Fra Stavsro til toppen av Telemark (1883 moh.)",
    region: "Telemark · Rjukan",
    utUrl: "https://ut.no/turforslag/115067",
    gpxPath: "/gpx/gaustatoppen.gpx",
    heroImage: utImg("trips/tb6ncr2ssxkyd1bf3t8r", 1200),
    tagline: "Kortest kjøretur fra Revetal – og utsikt over 1/6 av hele Norge.",
    description:
      "Av mange kalt Norges vakreste fjell. Fra Stavsro (1172 moh.) slynger den tydelige steinstien seg jevnt oppover mot Gaustatoppen Turisthytte på 1883 moh., der ferske vafler og panoramautsikt over Sør-Norge venter.",
    specialTip:
      "Nær og fleksibel: Bare knappe 3 timer fra Revetal – enkelt å ta som en solid dagstur.",
    distanceKm: 9.3,
    distanceNote: "Tur/retur",
    durationText: "4–5 t",
    durationHoursNote: "UT.no: 5 timer",
    difficulty: "tough",
    difficultyLabel: "Krevende (Rød)",
    difficultyBadgeColor: "#fb7185",
    driveTimeFromRevetal: "ca. 2 t 45 min",
    driveDistanceKm: 160,
    elevationGainM: 655,
    summitElevationM: 1883,
    routeType: "Tur/retur",
    pinCoords: [8.6558, 59.8503],
    camera: {
      pitch: 52,
      bearing: 180,
    },
    accentColor: "#e07a5f",
    photos: [
      {
        id: "gausta-1",
        url: utImg("trips/obwduibk1wanujibhjz0", 1200),
        thumbUrl: utImg("trips/obwduibk1wanujibhjz0", 420),
        caption: "På vei oppover den karakteristiske steinstien fra Stavsro.",
        locationLabel: "Stien fra Stavsro",
        photographer: "Michell Langerhorst",
        routeProgress: 0.24,
        offset: [-18, -26],
      },
      {
        id: "gausta-2",
        url: utImg("trips/rfcep71c2lfbwebpxc7a", 1200),
        thumbUrl: utImg("trips/rfcep71c2lfbwebpxc7a", 420),
        caption: "På godværsdager ser du over 1/6 av hele fastlands-Norge.",
        locationLabel: "Langs ryggen",
        photographer: "Michell Langerhorst",
        routeProgress: 0.56,
        offset: [20, -28],
      },
      {
        id: "gausta-3",
        url: utImg("trips/uwtz0drlitqxzdo85ojm", 1200),
        thumbUrl: utImg("trips/uwtz0drlitqxzdo85ojm", 420),
        caption: "Gaustatoppen Turisthytte – vel fortjent pause og vafler!",
        locationLabel: "Turisthytta (1830 moh.)",
        photographer: "Michell Langerhorst",
        routeProgress: 0.84,
        offset: [-18, -28],
      },
      {
        id: "gausta-4",
        url: utImg("trips/bxys7cm0k5lhieijmasr", 1200),
        thumbUrl: utImg("trips/bxys7cm0k5lhieijmasr", 420),
        caption: "Magiske solnedganger fra Telemarks tak på 1883 moh.",
        locationLabel: "Gaustatoppen (1883 moh.)",
        photographer: "Michell Langerhorst",
        routeProgress: 0.99,
        offset: [20, -32],
      },
    ],
  },
];
