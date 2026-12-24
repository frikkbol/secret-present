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
  seasonLabel: "Sommeren 2027",
  plannedWindowPrefix: "En gang mellom",
  plannedWindowRange: "Jun–Sep 2027",
} as const;
