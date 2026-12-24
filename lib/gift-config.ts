/**
 * Personlig tilpasning av julegaven til Marco.
 * Rediger disse feltene før du publiserer siden!
 */
export const GIFT_CONFIG = {
  recipientName: "Marco",
  // Bytt ut med ditt eget navn (f.eks. "Frik") før publisering
  senderName: "Frikk",
  // Valgfritt telefonnummer for direkte SMS-knapp (f.eks. "+4799999999"). La stå tomt for å bruke mobilens delingsmeny / velg mottaker i SMS.
  senderPhone: "",
  // Avreisested for beregning av kjøretid
  departurePlace: "Revetal",
  departureCoords: [10.2564, 59.3694] as [number, number],
  // Personlig julehilsen som vises på forsiden
  holidayBadge: "Til Marco",
  headline: "Sommerens fjelltur",
  personalMessage:
    "I år ville jeg gi deg en opplevelse vi kan glede oss til sammen. Her er 4 forslag til fjelltur i sommer – klikk deg rundt på kartet og se hva som frister mest.",
  nonBindingNote:
    "Ingen forpliktelser! Å klikke på en tur betyr bare at du utforsker den – vi planlegger dato, rute og detaljer sammen når sommeren nærmer seg.",
  gearHeadline: "Utstyr? Jeg stiller med det meste!",
  gearSummary:
    "Skulle turen kreve ekstra utstyr, har jeg telt, primus, liggeunderlag og nødvendig turutstyr hvis vi trenger det.",
  seasonLabel: "Sommeren 2027",
  plannedWindowPrefix: "En gang mellom",
  plannedWindowRange: "Jun–Sep 2027",
} as const;

export interface GearItem {
  name: string;
  detail: string;
  category: "provided" | "bring";
}

export const GEAR_LIST: GearItem[] = [
  {
    name: "Telt",
    detail:
      "Fjelltelt som tåler norsk sommervær – jeg har det tilgjengelig hvis vi skulle trenge det.",
    category: "provided",
  },
  {
    name: "Primus & kokeutstyr",
    detail:
      "Brenner, gass, kjele og det vi trenger til varm turmat på fjellet.",
    category: "provided",
  },
  {
    name: "Liggeunderlag",
    detail: "Gode og isolerende liggeunderlag hvis det skulle bli behov.",
    category: "provided",
  },
  {
    name: "Nødvendig turutstyr",
    detail:
      "Førstehjelpsutstyr, hodelykter (supert til kveldstur!), kart/kompass og ekstra småutstyr.",
    category: "provided",
  },
  {
    name: "Gode fjellsko",
    detail:
      "Inngåtte sko med godt grep – spesielt viktig i steinete og bratt terreng.",
    category: "bring",
  },
  {
    name: "Dagstursekk & drikkeflaske",
    detail:
      "En komfortabel sekk på ca. 25–35 L med plass til mat, vann og ekstra lag.",
    category: "bring",
  },
  {
    name: "Vind- og vanntett lag",
    detail:
      "Norsk fjellvær skifter fort – skalljakke og en varm genser/ulltrøye er gull.",
    category: "bring",
  },
  {
    name: "Godt humør",
    detail:
      "Mangler du noe utstyr? Bare si ifra – vi låner eller ordner det meste før avreise!",
    category: "bring",
  },
];
