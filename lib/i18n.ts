export const LOCALES = ["de", "en", "pt", "es", "fr", "it"] as const;
export type Locale = (typeof LOCALES)[number];

export function isLocale(value: string | null | undefined): value is Locale {
  return Boolean(value && (LOCALES as readonly string[]).includes(value));
}

export type LegalBlock =
  | { kind: "h2"; text: string }
  | { kind: "p"; text: string }
  | { kind: "list"; items: string[] };

export type Dictionary = {
  language: string;
  theme: string;
  light: string;
  dark: string;
  nav: { main: string; home: string; cladogram: string; legal: string; impressum: string; privacy: string; skip: string };
  footer: { about: string; sister: string };
  home: {
    eyebrow: string;
    compass: string;
    headline: string;
    title: string;
    lead1: string;
    lead2: string;
    open: string;
    stepsTitle: string;
    stepsLead: string;
    cards: { title: string; text: string }[];
    tiles: {
      cladogramLead: string;
      cladogramAccent: string;
      cladogramText: string;
      lexiconLead: string;
      lexiconAccent: string;
      lexiconText: string;
      graftLead: string;
      graftAccent: string;
      graftText: string;
      sisterLead: string;
      sisterAccent: string;
      sisterText: string;
    };
    heroLabel: string;
    past: string;
    today: string;
    land: string;
    moss: string;
    vascular: string;
    ferns: string;
    seeds: string;
    gymno: string;
  };
  meta: { home: string; cladogram: string; lexicon: string; grafting: string; impressum: string; privacy: string };
  grafting: {
    eyebrow: string;
    title: string;
    lead: string;
    searchLabel: string;
    searchPlaceholder: string;
    searchButton: string;
    methods: string;
    furtherTitle: string;
    furtherText: string;
    more: string;
    glossary: string;
    jump: string;
    letterGroup: string;
    emptyMethods: string;
    emptyGlossary: string;
    close: string;
    modalLabel: string;
    difficulty: string;
    season: string;
    plants: string;
    why: string;
    point: string;
    pitfalls: string;
    tools: string;
    steps: string;
    aftercare: string;
    related: string;
    note: string;
    noMatch: string;
    source: string;
    levels: { easy: string; medium: string; demanding: string };
  };
  lexicon: {
    eyebrow: string;
    title: string;
    lead: string;
    searchLabel: string;
    searchPlaceholder: string;
    searchButton: string;
    directory: string;
    jump: string;
    openDetails: string;
    expand: string;
    collapse: string;
    close: string;
    modalLabel: string;
    loading: string;
    analyzing: string;
    error: string;
    noKey: string;
    sourceLexicon: string;
    sourceModel: string;
    imageLabel: string;
    note: string;
    letterGroup: string;
    sections: { definition: string; context: string; meaning: string; placement: string; examples: string; related: string };
    dossier: {
      profile: string;
      summary: string;
      family: string;
      accepted: string;
      distribution: string;
      size: string;
      species: string;
      filter: string;
      empty: string;
      sources: string;
      gallery: string;
    };
    groups: { title: string; entries: { term: string; text: string }[] }[];
  };
  shortcuts: {
    embryophyta: string;
    myrtaceae: string;
    myrteae: string;
    pliniinae: string;
    pimentinae: string;
    syzygium: string;
    eugenia: string;
  };
  cladogram: {
    back: string;
    backShort: string;
    title: string;
    range: string;
    zoomOut: string;
    zoomIn: string;
    reset: string;
    globe: string;
    tree: string;
    viewMode: string;
    globeLabel: string;
    searchLabel: string;
    searchPlaceholder: string;
    noHit: string;
    searchButton: string;
    graftOnly: string;
    svgLabel: string;
    cancel: string;
    skip: string;
    baseTitle: string;
    baseText: string;
    today: string;
    species: string;
    groups: string;
  };
  panel: {
    close: string;
    collapse: string;
    expand: string;
    tabs: string;
    overview: string;
    graft: string;
    speciesOne: string;
    speciesMany: string;
    names: string;
    synonyms: string;
    origin: string;
    growth: string;
    cold: string;
    fruit: string;
    living: string;
    age: string;
    empty: string;
    dwcTitle: string;
    dwcName: string;
    dwcAuthor: string;
    dwcStatus: string;
    dwcAccepted: string;
    dwcId: string;
    dwcCode: string;
    accepted: string;
    synonym: string;
    rootstocks: string;
    noRootstock: string;
    scions: string;
    noScion: string;
    relatives: string;
    noRelatives: string;
    disclaimer: string;
  };
  ranks: Record<string, string>;
  graftStatus: Record<string, string>;
  vigor: Record<string, string>;
  legal: {
    kicker: string;
    impressumTitle: string;
    privacyTitle: string;
    updated: string;
    impressum: LegalBlock[];
    privacy: LegalBlock[];
  };
};

const provider = {
  name: "Exoteninsel",
  person: "Frau Simone Thomas",
  street: "Rosenstr. 15",
  city: "01723 Wilsdruff",
  country: "Germany",
  email1: "post@exoteninsel.com",
  email2: "info@exoteninsel.com",
  site: "https://www.exoteninsel.com",
  tax: "210/299/31868",
  vat: "DE355374089",
  dispute: "Universalschlichtungsstelle des Bundes, Straßburger Straße 8, 77694 Kehl am Rhein, www.verbraucher-schlichter.de",
  authority: "www.saechsdsb.de",
  vercel: "https://vercel.com/legal/privacy-policy",
};

function de(): Dictionary {
  return {
    language: "Sprache",
    theme: "Darstellung",
    light: "Hell",
    dark: "Dunkel",
    nav: {
      main: "Hauptnavigation",
      home: "Startseite",
      cladogram: "Kladogramm",
      legal: "Rechtliches",
      impressum: "Impressum",
      privacy: "Datenschutz",
      skip: "Zum Inhalt",
    },
    footer: {
      about: `Informationsangebot der Exoteninsel, ${provider.person}, ${provider.street}, ${provider.city}, ${provider.country}.`,
      sister: "Schwesterprojekt zum Entdecken und Kartieren von Pflanzen:",
    },
    home: {
      eyebrow: "Landpflanzen · Myrtaceae · Zeit",
      compass: "Botanischer Atlas",
      headline: "Dein Botanischer Atlas",
      title: "Vom ersten Landgang bis zur Familie der Myrtengewächse (Myrtaceae).",
      lead1:
        "Eine Klade ist eine Abstammungsgemeinschaft: ein Vorfahre und alle Lebewesen, die aus ihm hervorgegangen sind. Im Kladogramm sitzt dieser Vorfahre an einer Verzweigung. Alles, was darüber liegt, gehört zusammen.",
      lead2:
        "Die Ansicht beginnt bei den Landpflanzen und steigt bis in die Myrtengewächse. Dort liegen unter anderem Eugenia, Plinia, Myrciaria, Psidium, Campomanesia und Syzygium. Ziehen Sie die Fläche, um sie zu verschieben. Mit dem Mausrad, zwei Fingern oder den Tasten + und − zoomen Sie hinein und wieder heraus.",
      open: "Kladogramm öffnen",
      stepsTitle: "Drei Schritte in die Darstellung",
      stepsLead:
        "Das Kladogramm ist ein Ausschnitt zum Lernen, keine vollständige Systematik. Die Zeitachse läuft von unten, der Basis, nach oben in die Gegenwart.",
      cards: [
        {
          title: "Ursprung bei den Landpflanzen",
          text: "Die Basis unten sind die Landpflanzen. Von diesem gemeinsamen Ursprung führen die Linien nach oben, in Richtung der Gegenwart.",
        },
        {
          title: "Verzweigungen entdecken",
          text: "Jede Gabelung trennt zwei Linien mit einem gemeinsamen Vorfahren. Zoomen Sie hinein, um aus großen Gruppen Familien und Gattungen zu lesen.",
        },
        {
          title: "Verwandtschaften verstehen",
          text: "Je enger zwei Zweige an einer gemeinsamen Gabelung sitzen, desto näher sind sie verwandt. In den Myrtengewächsen liegen Eugenia, Plinia, Myrciaria, Psidium, Campomanesia und Syzygium nebeneinander.",
        },
      ],
      tiles: {
        cladogramLead: "Klado",
        cladogramAccent: "Gramm",
        cladogramText: "Vom Landgang bis zu den Myrtengewächsen.",
        lexiconLead: "Botanik",
        lexiconAccent: "Lexikon",
        lexiconText: "Kladen, Taxonomie und Veredelung.",
        graftLead: "Pflanzen",
        graftAccent: "Veredelung",
        graftText: "Techniken & Anleitungen",
        sisterLead: "Flora",
        sisterAccent: "Spotter",
        sisterText: "Pflanzen entdecken und kartieren.",
      },
      heroLabel: "Stilisiertes Kladogramm von den Landpflanzen bis zu den Myrtengewächsen",
      past: "VERGANGENHEIT",
      today: "HEUTE",
      land: "Landpflanzen",
      moss: "Moose",
      vascular: "Gefäßpflanzen",
      ferns: "Farne",
      seeds: "Samenpflanzen",
      gymno: "Nacktsamer",
    },
    meta: {
      home: "exotimap — Kladogramm der Landpflanzen und Myrtengewächse",
      cladogram: "Kladogramm — exotimap",
      lexicon: "Lexikon — exotimap",
      grafting: "Veredeln — exotimap",
      impressum: "Impressum — exotimap",
      privacy: "Datenschutz — exotimap",
    },
    grafting: {
      eyebrow: "Werkstatt",
      title: "Veredeln von Pflanzen",
      lead: "Techniken und Anleitungen. Die Suche filtert die Methoden und das Glossar. Eine freie Suche öffnet die Erklärung mit Schritten, Utensilien und Nachsorge.",
      searchLabel: "Veredelung suchen",
      searchPlaceholder: "Methode oder Begriff suchen …",
      searchButton: "Suchen",
      methods: "Wichtige Methoden",
      furtherTitle: "Weitere Veredlungsarten",
      furtherText: "Neben diesen acht Beispielen gibt es noch etliche weitere Veredlungsarten, zum Beispiel Kopulation, Geißfußpfropfung, Rindenpfropfen, Sattelschäften, Triebspitzenveredlung (Apical Graft), Brückenveredlung oder Okulation in verschiedenen Varianten.",
      more: "Mehr erfahren →",
      glossary: "Veredelungs-Lexikon von A bis Z",
      jump: "Buchstaben",
      letterGroup: "Begriffe mit {letter}",
      emptyMethods: "Keine Methode passt zur Suche.",
      emptyGlossary: "Kein Begriff passt zur Suche.",
      close: "Schließen",
      modalLabel: "Veredelung",
      difficulty: "Schwierigkeit",
      season: "Beste Phase",
      plants: "Typische Pflanzen",
      why: "Wozu gut?",
      point: "Worauf es ankommt",
      pitfalls: "Häufige Fehler",
      tools: "Utensilien",
      steps: "Schritt für Schritt",
      aftercare: "Nachsorge",
      related: "Siehe auch",
      note: "Lehrtext für die Werkstatt. Ob eine Stelle anwächst, hängt von Art, Zeitpunkt, Schnitt und Sauberkeit ab.",
      noMatch: "Dazu gibt es hier keinen eigenen Eintrag. Diese Grundsätze gelten für fast jede Veredelung.",
      source: "Quelle",
      levels: { easy: "Leicht", medium: "Mittel", demanding: "Anspruchsvoll" },
    },
    lexicon: {
      eyebrow: "Begriffe",
      title: "Lexikon der Botanik",
      lead: "Suche einen Begriff oder blättere von A bis Z. Die Erklärungen folgen dem Kladogramm: Abstammung, Namen, Veredelung und die Pflanze selbst.",
      searchLabel: "Begriff suchen",
      searchPlaceholder: "Botanischen Begriff suchen …",
      searchButton: "Suchen",
      directory: "Verzeichnis von A bis Z",
      jump: "Buchstaben",
      openDetails: "Ausführlich",
      expand: "Kurztext anzeigen",
      collapse: "Kurztext einklappen",
      close: "Schließen",
      modalLabel: "Begriffserklärung",
      loading: "Erklärung wird zusammengestellt …",
      analyzing: "Botanische Analyse läuft …",
      error: "Die botanische Analyse ist fehlgeschlagen. Es wird kein Ersatztext angezeigt.",
      noKey: "Für diese Erklärung wird ein Sprachmodell gebraucht. Es ist kein API-Schlüssel hinterlegt (DEEPSEEK_API_KEY oder OPENAI_API_KEY).",
      sourceLexicon: "Aus dem Lexikon",
      sourceModel: "Sprachmodell",
      imageLabel: "Abbildung",
      note: "Vereinfachte Einordnung für das Kladogramm, keine Kulturanleitung.",
      letterGroup: "Begriffe mit {letter}",
      sections: {
        definition: "Erklärung",
        context: "Entstehung, Funktion, Zusammenhang",
        meaning: "Bedeutung und Herkunft",
        placement: "Botanische Einordnung",
        examples: "Beispiele",
        related: "Verwandte Begriffe",
      },
      dossier: {
        profile: "Steckbrief",
        summary: "Kurzfassung",
        family: "Familie",
        accepted: "Akzeptierte Arten",
        distribution: "Verbreitung",
        size: "Wuchs",
        species: "Arten von A bis Z",
        filter: "Arten filtern",
        empty: "Kein Artname passt zum Filter.",
        sources: "Quellen",
        gallery: "Weitere Abbildungen",
      },
      groups: [
        {
          title: "Kladen",
          entries: [
            { term: "Klade", text: "Eine Abstammungsgemeinschaft: ein Vorfahre und alle Nachkommen, die aus ihm hervorgegangen sind." },
            { term: "Kladogramm", text: "Eine Verzweigungszeichnung dieser Gemeinschaften. In exotimap liegt die Basis unten, die Gegenwart oben. Auf dem Globus liegt die Basis am Südpol." },
            { term: "Schwestergruppe", text: "Zwei Linien, die an derselben Gabelung auseinandergehen. Sie sind näher miteinander verwandt als mit den Zweigen daneben." },
            { term: "Ast", text: "Ein Abschnitt zwischen zwei Knoten. Einklappbare Äste fassen die Arten zusammen, die dahinter liegen." },
          ],
        },
        {
          title: "Taxonomie",
          entries: [
            { term: "Taxon", text: "Eine benannte Einheit der Systematik, zum Beispiel eine Familie, eine Gattung oder eine Art." },
            { term: "Rang", text: "Die Stufe eines Taxons. In diesem Kladogramm reichen die Ränge von den Landpflanzen bis zur Art." },
            { term: "Wissenschaftlicher Name", text: "Der zweiteilige Name einer Art, etwa Eugenia uniflora. Gattungs- und Artnamen stehen kursiv." },
            { term: "Synonym", text: "Ein älterer oder abweichender Name für dasselbe Taxon. Die Suche findet auch Synonyme." },
            { term: "Darwin Core", text: "Ein verbreitetes Schema für taxonomische Angaben: wissenschaftlicher Name, Autorenschaft, Status und eine Kennung." },
          ],
        },
        {
          title: "Veredelung",
          entries: [
            { term: "Veredelung", text: "Das Verbinden eines Edelreises mit einer Unterlage, damit beide zu einer Pflanze verwachsen." },
            { term: "Unterlage", text: "Der bewurzelte Teil. Er trägt das Edelreis und beeinflusst Wuchs und Standort." },
            { term: "Edelreis", text: "Der aufgesetzte Trieb der Sorte, deren Früchte geerntet werden sollen." },
            { term: "Kompatibilität", text: "Wie verlässlich zwei Pflanzen zusammen verwachsen. Die Angaben im Kladogramm sind lokale Beispiele, keine Kulturanleitung." },
          ],
        },
        {
          title: "Frucht und Pflanze",
          entries: [
            { term: "Frucht", text: "Die Struktur, die nach der Blüte die Samen umschließt. Bei vielen Myrtengewächsen ist das eine Beere." },
            { term: "Samen", text: "Der von der Mutterpflanze mit Nährgewebe ausgestattete Ausgang der nächsten Generation." },
            { term: "Herkunft", text: "Die Region, in der eine Linie wild vorkommt. Viele Myrtengewächse stammen aus den Tropen." },
            { term: "Wuchs", text: "Die Gestalt der Pflanze: Baum oder Strauch, immergrün oder laubwerfend." },
          ],
        },
      ],
    },
    shortcuts: {
      embryophyta: "Landpflanzen",
      myrtaceae: "Myrtaceae",
      myrteae: "Tribus Myrteae",
      pliniinae: "Plinia & Myrciaria",
      pimentinae: "Psidium & Campomanesia",
      syzygium: "Syzygium",
      eugenia: "Eugenia",
    },
    cladogram: {
      back: "Zurück zur Startseite",
      backShort: "Start",
      title: "Kladogramm",
      range: "Landpflanzen bis Myrtaceae",
      zoomOut: "Verkleinern",
      zoomIn: "Vergrößern",
      reset: "Ansicht zurücksetzen",
      globe: "Globus",
      tree: "Baum-Ansicht",
      viewMode: "Ansicht",
      globeLabel: "Drehbarer Kladogramm-Globus. Die Basis liegt am Südpol, die Arten weiter nördlich. Ziehen zum Drehen, Mausrad oder zwei Finger zum Zoomen.",
      searchLabel: "Taxon suchen",
      searchPlaceholder: "Familie, Gattung oder Artname suchen …",
      noHit: "Kein Treffer im Beispielkladogramm.",
      searchButton: "Jetzt suchen",
      graftOnly: "Nur Arten mit Veredelungsdaten",
      svgLabel:
        "Interaktives Kladogramm. Unten die Basis, oben die Gegenwart. Ziehen zum Verschieben, Mausrad oder zwei Finger zum Zoomen.",
      cancel: "Abbrechen",
      skip: "Überspringen",
      baseTitle: "Basis der Landpflanzen",
      baseText:
        "Unten der Ursprung vor etwa 475 Mio. Jahren, oben die Gegenwart. Ziehen, zoomen oder einen Namen antippen. „Jetzt suchen“ fährt den Weg als grüne Straße nach oben.",
      today: "Heute",
      species: "+{n} Arten",
      groups: "+{n} Zweige",
    },
    panel: {
      close: "Schließen",
      collapse: "Ast einklappen",
      expand: "Ast ausklappen",
      tabs: "Angaben zum Taxon",
      overview: "Übersicht",
      graft: "Veredelung",
      speciesOne: "{n} Art in dieser Klade",
      speciesMany: "{n} Arten in dieser Klade",
      names: "Trivialnamen",
      synonyms: "Synonyme",
      origin: "Herkunft",
      growth: "Wuchs",
      cold: "Kältetoleranz",
      fruit: "Frucht und Samen",
      living: "Heute lebende Gruppe",
      age: "vor rund {n} Mio. Jahren",
      empty: "Für diesen Knoten sind noch keine weiteren Angaben hinterlegt.",
      dwcTitle: "Taxonomische Metadaten (Darwin Core)",
      dwcName: "Wissenschaftlicher Name",
      dwcAuthor: "Autor",
      dwcStatus: "Status",
      dwcAccepted: "Akzeptierter Name",
      dwcId: "Referenz-ID",
      dwcCode: "Nomenklatur-Code",
      accepted: "Akzeptiert",
      synonym: "Synonym",
      rootstocks: "Geeignete Unterlagen (Edelreis auf …)",
      noRootstock: "Keine direkte Unterlage im Datenmodell.",
      scions: "Bewährt als Unterlage für …",
      noScion: "Kein Edelreis verweist auf diesen Knoten.",
      relatives: "Nahe Verwandte (Kladen-Kandidaten)",
      noRelatives:
        "Keine weiteren Geschwister ohne direkte Veredelungsangabe. Neue Testpartner lassen sich im Datenmodell ergänzen.",
      disclaimer: "Vereinfachtes Beispielkladogramm. Veredelungsangaben sind lokale Beispiele, keine Kulturanleitung.",
    },
    ranks: {
      domain: "Domäne",
      kingdom: "Reich",
      phylum: "Stamm",
      class: "Klasse",
      order: "Ordnung",
      family: "Familie",
      subfamily: "Unterfamilie",
      tribe: "Tribus",
      subtribe: "Subtribus",
      genus: "Gattung",
      subgenus: "Untergattung",
      section: "Sektion",
      clade: "Klade",
      species: "Art",
    },
    graftStatus: { proven: "erprobt", experimental: "Versuch", incompatible: "ungeeignet" },
    vigor: { dwarfing: "schwacher Wuchs", neutral: "neutraler Wuchs", vigorous: "starker Wuchs" },
    legal: {
      kicker: "Rechtliches",
      impressumTitle: "Impressum",
      privacyTitle: "Datenschutz",
      updated: "Stand: Dezember 2026 · Exoteninsel / exotimap",
      impressum: [
        {
          kind: "p",
          text: "Informationspflichten gemäß § 5 Digitale-Dienste-Gesetz (DDG) für den digitalen Dienst exotimap (exotimap.com).",
        },
        { kind: "h2", text: "Dienstanbieter" },
        { kind: "p", text: `Name / Firma: ${provider.name}` },
        { kind: "p", text: `Vertretungsberechtigte Person: ${provider.person}` },
        { kind: "p", text: `Vollständige Anschrift (kein Postfach): ${provider.street}, ${provider.city}, ${provider.country}` },
        { kind: "h2", text: "Kontaktdaten" },
        {
          kind: "p",
          text: `E-Mail: ${provider.email1}. E-Mail: ${provider.email2}. Telefon: Bitte kontaktieren Sie uns zunächst per E-Mail; wir melden uns zeitnah zurück und nennen auf Wunsch eine Telefonnummer für die unmittelbare Kommunikation. Website: ${provider.site}`,
        },
        { kind: "h2", text: "Umsatzsteuer-Identifikationsnummer" },
        {
          kind: "p",
          text: `Steuernummer: ${provider.tax}. Umsatzsteuer-Identifikationsnummer gemäß § 27a Umsatzsteuergesetz (UStG): ${provider.vat}`,
        },
        { kind: "h2", text: "Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV" },
        { kind: "p", text: `${provider.person}, ${provider.street}, ${provider.city}, ${provider.country}` },
        { kind: "h2", text: "EU-Streitbeilegung / Verbraucherstreitbeilegung" },
        {
          kind: "p",
          text: "Die europäische Plattform zur Online-Streitbeilegung wurde zum 20. Juli 2025 eingestellt. Unsere E-Mail-Adresse finden Sie oben im Impressum.",
        },
        {
          kind: "p",
          text: `Wir sind bereit, an einem außergerichtlichen Schlichtungsverfahren teilzunehmen. Zuständige Verbraucherschlichtungsstelle: ${provider.dispute}.`,
        },
        { kind: "h2", text: "Haftung für Inhalte" },
        {
          kind: "p",
          text: "Als Diensteanbieter sind wir gemäß § 7 Abs. 1 DDG für eigene Inhalte auf diesen Seiten nach den allgemeinen Gesetzen verantwortlich. Nach §§ 8 bis 10 DDG sind wir als Diensteanbieter jedoch nicht verpflichtet, übermittelte oder gespeicherte fremde Informationen zu überwachen oder nach Umständen zu forschen, die auf eine rechtswidrige Tätigkeit hinweisen. Verpflichtungen zur Entfernung oder Sperrung der Nutzung von Informationen nach den allgemeinen Gesetzen bleiben hiervon unberührt.",
        },
        { kind: "h2", text: "Haftung für Links" },
        {
          kind: "p",
          text: "Unser Angebot enthält Links zu externen Websites Dritter, auf deren Inhalte wir keinen Einfluss haben. Deshalb können wir für diese fremden Inhalte auch keine Gewähr übernehmen. Für die Inhalte der verlinkten Seiten ist stets der jeweilige Anbieter oder Betreiber verantwortlich.",
        },
      ],
      privacy: [
        {
          kind: "p",
          text: "Der Schutz Ihrer personenbezogenen Daten ist uns wichtig. Mit dieser Datenschutzerklärung informieren wir Sie gemäß Art. 13 und 14 DSGVO über die Verarbeitung personenbezogener Daten bei Nutzung der Website exotimap.com.",
        },
        { kind: "h2", text: "1. Verantwortlicher" },
        {
          kind: "p",
          text: `${provider.name}, ${provider.person}, ${provider.street}, ${provider.city}, ${provider.country}. E-Mail: ${provider.email1}. E-Mail: ${provider.email2}. Telefon: Bitte kontaktieren Sie uns zunächst per E-Mail; wir melden uns zeitnah zurück und nennen auf Wunsch eine Telefonnummer für die unmittelbare Kommunikation. Website: ${provider.site}`,
        },
        {
          kind: "p",
          text: `Steuernummer: ${provider.tax}. Umsatzsteuer-Identifikationsnummer gemäß § 27a Umsatzsteuergesetz (UStG): ${provider.vat}.`,
        },
        {
          kind: "p",
          text: `Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV: ${provider.person}, ${provider.street}, ${provider.city}, ${provider.country}.`,
        },
        { kind: "h2", text: "2. Welche Daten wir verarbeiten" },
        {
          kind: "p",
          text: "exotimap.com ist ein statisches Informationsangebot mit einem im Browser dargestellten Kladogramm. Es gibt kein Nutzerkonto, keine Anmeldung, kein Kontaktformular, keine eigene Datenbank mit Besucherdaten, keine Zahlungs- oder Abo-Funktion, keinen KI-Bildscanner, keine Standortabfrage und keine App-Store-Analyse.",
        },
        { kind: "p", text: "Beim Aufruf der Seiten können technisch notwendige Verbindungsdaten anfallen:" },
        {
          kind: "list",
          items: [
            "IP-Adresse,",
            "Datum und Uhrzeit des Abrufs,",
            "aufgerufene Adresse (URL),",
            "Browsertyp und Betriebssystem (User-Agent),",
            "Referrer, soweit der Browser ihn übermittelt.",
          ],
        },
        {
          kind: "p",
          text: "Die Website setzt keine Tracking-Cookies und legt kein Besucherprofil an. Die Sprache wird nur lokal im Browser gespeichert (localStorage) und nicht an uns übermittelt.",
        },
        {
          kind: "p",
          text: "Die Lexikon-Suche übermittelt den eingegebenen Begriff und die gewählte Sprache an den Server dieser Website, um eine Erklärung zu erstellen. Ist dort ein Zugang zum Sprachmodell DeepSeek eingerichtet, werden Begriff und Sprache an DeepSeek weitergegeben. Ohne diesen Zugang bleibt die Antwort auf dem Server und stammt aus dem lokalen Lexikon. Für Abbildung, Auszug und Einordnung kann der Begriff an die Wikipedia-Schnittstelle der Wikimedia Foundation gesendet werden. Bei einem wissenschaftlichen Namen kann er zusätzlich an die taxonomische Schnittstelle von GBIF und, soweit erreichbar, an Plants of the World Online (Kew) gehen. Aus der Suche wird kein Besucherprofil gebildet.",
        },
        { kind: "h2", text: "3. Zwecke und Rechtsgrundlagen" },
        {
          kind: "list",
          items: [
            "Bereitstellung der aufgerufenen Seite und Auslieferung der Inhalte: Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse an einem erreichbaren Informationsangebot).",
            "Beantwortung einer Lexikon-Suche (Begriff und Sprache): Art. 6 Abs. 1 lit. f DSGVO (verständliche botanische Erläuterung). Ist ein Sprachmodell eingerichtet, wird die Anfrage an den jeweiligen Anbieter übermittelt.",
            "Betriebssicherheit, Fehleranalyse und Missbrauchsprävention anhand von Server-Logfiles: Art. 6 Abs. 1 lit. f DSGVO.",
          ],
        },
        { kind: "h2", text: "4. Server-Logfiles und Hosting (Vercel)" },
        {
          kind: "p",
          text: `Die Website exotimap.com wird bei Vercel Inc. (USA/EU-Regionen je nach Konfiguration) gehostet. Dabei können Zugriffsdaten (z. B. IP-Adresse, Zeitpunkt, aufgerufene URL, User-Agent) in Server-Logfiles verarbeitet werden. Die Verarbeitung erfolgt auf Grundlage von Art. 6 Abs. 1 lit. f DSGVO (sicherer und effizienter Betrieb). Mit Vercel besteht eine Auftragsverarbeitungsbeziehung; bei Übermittlungen in Drittländer stützen wir uns auf geeignete Garantien (insbesondere Standardvertragsklauseln gemäß Art. 46 DSGVO). Weitere Informationen: ${provider.vercel}.`,
        },
        {
          kind: "p",
          text: "Eine Weitergabe dieser Logfiles zu Werbezwecken oder an Analyse-Dienste von App-Stores erfolgt nicht. Es werden keine Konten, Zahlungsdaten, Standortdaten oder hochgeladenen Bilder verarbeitet, weil exotimap.com diese Funktionen nicht anbietet.",
        },
        { kind: "h2", text: "5. Speicherdauer" },
        {
          kind: "p",
          text: "Server-Logfiles werden nur so lange gespeichert, wie es für den sicheren Betrieb, die Fehleranalyse und die Abwehr von Missbrauch erforderlich ist, und anschließend gelöscht oder anonymisiert, sofern keine längere gesetzliche Pflicht entgegensteht. Da keine Nutzerkonten geführt werden, fallen darüber hinaus keine Kontodaten an, die wir löschen könnten.",
        },
        { kind: "h2", text: "6. Rechte der Betroffenen" },
        { kind: "p", text: "Sie haben gegenüber dem Verantwortlichen insbesondere folgende Rechte:" },
        {
          kind: "list",
          items: [
            "Auskunft (Art. 15 DSGVO) über die Sie betreffenden Daten,",
            "Berichtigung (Art. 16 DSGVO),",
            "Löschung (Art. 17 DSGVO),",
            "Einschränkung der Verarbeitung (Art. 18 DSGVO),",
            "Datenübertragbarkeit (Art. 20 DSGVO),",
            "Widerspruch gegen Verarbeitungen auf Grundlage von Art. 6 Abs. 1 lit. f DSGVO (Art. 21 DSGVO),",
            "Widerruf erteilter Einwilligungen mit Wirkung für die Zukunft (Art. 7 Abs. 3 DSGVO), soweit eine Einwilligung eingeholt wurde.",
          ],
        },
        { kind: "p", text: `Zur Ausübung Ihrer Rechte genügt eine formlose Nachricht an ${provider.email1}.` },
        {
          kind: "p",
          text: `Beschwerderecht: Sie können sich bei einer Datenschutz-Aufsichtsbehörde beschweren, insbesondere in dem Mitgliedstaat Ihres gewöhnlichen Aufenthalts, Ihres Arbeitsplatzes oder des Orts des mutmaßlichen Verstoßes. Für Sachsen ist u. a. der Sächsische Datenschutzbeauftragte zuständig (${provider.authority}).`,
        },
        { kind: "h2", text: "7. Stand" },
        { kind: "p", text: "Dezember 2026 · Exoteninsel / exotimap" },
      ],
    },
  };
}

function en(): Dictionary {
  const base = de();
  return {
    ...base,
    language: "Language",
    theme: "Appearance",
    light: "Light",
    dark: "Dark",
    nav: { main: "Main", home: "Home", cladogram: "Cladogram", legal: "Legal", impressum: "Legal notice", privacy: "Privacy", skip: "Skip to content" },
    footer: { about: `Information site of Exoteninsel, ${provider.person}, ${provider.street}, ${provider.city}, ${provider.country}.`, sister: "Sister project for discovering and mapping plants:" },
    home: {
      eyebrow: "Land plants · Myrtaceae · Time",
      compass: "Botanical Atlas",
      headline: "Your Botanical Atlas",
      title: "From the first plants on land to the myrtle family (Myrtaceae).",
      lead1:
        "A clade is a group of common descent: an ancestor and every living thing that came from it. In the cladogram that ancestor sits at a branch point. Everything above it belongs together.",
      lead2:
        "The view starts with the land plants and climbs into the myrtle family. There you will find Eugenia, Plinia, Myrciaria, Psidium, Campomanesia and Syzygium, among others. Drag the canvas to move it. Use the mouse wheel, two fingers, or the + and − buttons to zoom in and out.",
      open: "Open the cladogram",
      stepsTitle: "Three steps into the diagram",
      stepsLead:
        "The cladogram is a teaching excerpt, not a complete classification. The time axis runs from the base at the bottom up toward the present.",
      cards: [
        { title: "Origin among the land plants", text: "The base at the bottom is the land plants. From that shared origin the lines run upward, toward the present." },
        { title: "Reading the branches", text: "Each fork separates two lines that share an ancestor. Zoom in to read families and genera out of the larger groups." },
        { title: "Seeing relatedness", text: "The closer two branches sit to a shared fork, the more closely they are related. Within the myrtle family, Eugenia, Plinia, Myrciaria, Psidium, Campomanesia and Syzygium sit side by side." },
      ],
      tiles: {
        cladogramLead: "Clado",
        cladogramAccent: "Gram",
        cladogramText: "From land plants to the myrtle family.",
        lexiconLead: "Botany ",
        lexiconAccent: "Lexicon",
        lexiconText: "Clades, taxonomy and grafting.",
        graftLead: "Plant ",
        graftAccent: "Grafting",
        graftText: "Techniques & guides",
        sisterLead: "Flora",
        sisterAccent: "Spotter",
        sisterText: "Discover and map plants.",
      },
      heroLabel: "Stylised cladogram from the land plants to the myrtle family",
      past: "PAST",
      today: "TODAY",
      land: "Land plants",
      moss: "Mosses",
      vascular: "Vascular plants",
      ferns: "Ferns",
      seeds: "Seed plants",
      gymno: "Gymnosperms",
    },
    meta: {
      home: "exotimap — cladogram of land plants and the myrtle family",
      cladogram: "Cladogram — exotimap",
      lexicon: "Lexicon — exotimap",
      grafting: "Grafting — exotimap",
      impressum: "Legal notice — exotimap",
      privacy: "Privacy — exotimap",
    },
    grafting: {
      eyebrow: "Workshop",
      title: "Grafting plants",
      lead: "Techniques and guides. The search filters the methods and the glossary. A free search opens the explanation with steps, tools and aftercare.",
      searchLabel: "Search grafting",
      searchPlaceholder: "Search for a method or a term …",
      searchButton: "Search",
      methods: "Main methods",
      furtherTitle: "Further kinds of grafting",
      furtherText: "Besides these eight examples there are quite a few other kinds of grafting, for example copulation, the side-wedge graft, bark grafting, saddle grafting, apical grafting, bridge grafting, or budding in several forms.",
      more: "Learn more →",
      glossary: "Grafting lexicon from A to Z",
      jump: "Letters",
      letterGroup: "Terms with {letter}",
      emptyMethods: "No method matches the search.",
      emptyGlossary: "No term matches the search.",
      close: "Close",
      modalLabel: "Grafting",
      difficulty: "Difficulty",
      season: "Best phase",
      plants: "Typical plants",
      why: "What it is for",
      point: "What matters",
      pitfalls: "Common mistakes",
      tools: "Tools",
      steps: "Step by step",
      aftercare: "Aftercare",
      related: "See also",
      note: "A workshop text. Whether a union takes depends on the species, the timing, the cut and cleanliness.",
      noMatch: "There is no separate entry for that. These principles apply to almost every graft.",
      source: "Source",
      levels: { easy: "Easy", medium: "Moderate", demanding: "Demanding" },
    },
    lexicon: {
      eyebrow: "Terms",
      title: "Lexicon of botany",
      lead: "Search for a term or browse from A to Z. The notes follow the cladogram: descent, names, grafting, and the plant itself.",
      searchLabel: "Search for a term",
      searchPlaceholder: "Search for a botanical term …",
      searchButton: "Search",
      directory: "A to Z directory",
      jump: "Letters",
      openDetails: "In detail",
      expand: "Show the short note",
      collapse: "Hide the short note",
      close: "Close",
      modalLabel: "Definition",
      loading: "The explanation is being prepared …",
      analyzing: "Botanical analysis is running …",
      error: "The botanical analysis failed. No substitute text is shown.",
      noKey: "This explanation needs a language model. No API key is set (DEEPSEEK_API_KEY or OPENAI_API_KEY).",
      sourceLexicon: "From the lexicon",
      sourceModel: "Language model",
      imageLabel: "Illustration",
      note: "A simplified note for the cladogram, not growing instructions.",
      letterGroup: "Terms starting with {letter}",
      sections: {
        definition: "Definition",
        context: "Origin, function, context",
        meaning: "Meaning and origin",
        placement: "Botanical placement",
        examples: "Examples",
        related: "Related terms",
      },
      dossier: {
        profile: "Profile",
        summary: "Summary",
        family: "Family",
        accepted: "Accepted species",
        distribution: "Distribution",
        size: "Growth",
        species: "Species A–Z",
        filter: "Filter species",
        empty: "No species name matches the filter.",
        sources: "Sources",
        gallery: "Further images",
      },
      groups: [
        {
          title: "Clades",
          entries: [
            { term: "Clade", text: "A group of common descent: an ancestor and every descendant that came from it." },
            { term: "Cladogram", text: "A branching diagram of those groups. In exotimap the base is at the bottom and the present at the top. On the globe the base sits at the south pole." },
            { term: "Sister group", text: "Two lines that split at the same fork. They are more closely related to each other than to the branches beside them." },
            { term: "Branch", text: "A stretch between two nodes. Branches that can be collapsed gather the species that lie beyond them." },
          ],
        },
        {
          title: "Taxonomy",
          entries: [
            { term: "Taxon", text: "A named unit of classification, for example a family, a genus, or a species." },
            { term: "Rank", text: "The level of a taxon. In this cladogram the ranks run from the land plants down to the species." },
            { term: "Scientific name", text: "The two-part name of a species, such as Eugenia uniflora. Genus and species names are set in italics." },
            { term: "Synonym", text: "An older or alternative name for the same taxon. Search also matches synonyms." },
            { term: "Darwin Core", text: "A widely used set of taxonomic fields: scientific name, authorship, status, and an identifier." },
          ],
        },
        {
          title: "Grafting",
          entries: [
            { term: "Grafting", text: "Joining a scion to a rootstock so the two grow together as one plant." },
            { term: "Rootstock", text: "The rooted part. It carries the scion and influences growth and site." },
            { term: "Scion", text: "The shoot of the variety whose fruit is to be harvested." },
            { term: "Compatibility", text: "How reliably two plants grow together. The notes in the cladogram are local examples, not growing instructions." },
          ],
        },
        {
          title: "Fruit and plant",
          entries: [
            { term: "Fruit", text: "The structure that encloses the seeds after flowering. In many myrtles it is a berry." },
            { term: "Seed", text: "The start of the next generation, supplied with food tissue by the parent plant." },
            { term: "Origin", text: "The region where a lineage grows wild. Many myrtles come from the tropics." },
            { term: "Growth", text: "The form of the plant: tree or shrub, evergreen or deciduous." },
          ],
        },
      ],
    },
    shortcuts: { ...base.shortcuts, embryophyta: "Land plants", myrteae: "Tribe Myrteae" },
    cladogram: {
      back: "Back to the home page",
      backShort: "Home",
      title: "Cladogram",
      range: "Land plants to Myrtaceae",
      zoomOut: "Zoom out",
      zoomIn: "Zoom in",
      reset: "Reset the view",
      globe: "Globe",
      tree: "Tree view",
      viewMode: "View",
      globeLabel: "Rotatable cladogram globe. The base is at the south pole, species lie further north. Drag to rotate, use the wheel or two fingers to zoom.",
      searchLabel: "Search for a taxon",
      searchPlaceholder: "Search for a family, genus or species …",
      noHit: "No match in this sample cladogram.",
      searchButton: "Search now",
      graftOnly: "Only species with grafting notes",
      svgLabel: "Interactive cladogram. The base is at the bottom, the present at the top. Drag to pan, use the wheel or two fingers to zoom.",
      cancel: "Cancel",
      skip: "Skip",
      baseTitle: "Base of the land plants",
      baseText: "The origin, about 475 million years ago, is at the bottom; the present is at the top. Drag, zoom, or tap a name. “Search now” travels the path upward as a green street.",
      today: "Today",
      species: "+{n} species",
      groups: "+{n} branches",
    },
    panel: {
      close: "Close",
      collapse: "Collapse branch",
      expand: "Expand branch",
      tabs: "Taxon details",
      overview: "Overview",
      graft: "Grafting",
      speciesOne: "{n} species in this clade",
      speciesMany: "{n} species in this clade",
      names: "Common names",
      synonyms: "Synonyms",
      origin: "Origin",
      growth: "Growth",
      cold: "Cold tolerance",
      fruit: "Fruit and seed",
      living: "Living group",
      age: "about {n} million years ago",
      empty: "No further notes are stored for this node yet.",
      dwcTitle: "Taxonomic metadata (Darwin Core)",
      dwcName: "Scientific name",
      dwcAuthor: "Authorship",
      dwcStatus: "Status",
      dwcAccepted: "Accepted name",
      dwcId: "Reference ID",
      dwcCode: "Nomenclatural code",
      accepted: "Accepted",
      synonym: "Synonym",
      rootstocks: "Suitable rootstocks (scion onto …)",
      noRootstock: "No direct rootstock in the data.",
      scions: "Used as a rootstock for …",
      noScion: "No scion points to this node.",
      relatives: "Close relatives (clade candidates)",
      noRelatives: "No further siblings without a direct grafting note. Further test partners can be added in the data.",
      disclaimer: "A simplified sample cladogram. Grafting notes are local examples, not growing advice.",
    },
    ranks: { domain: "Domain", kingdom: "Kingdom", phylum: "Phylum", class: "Class", order: "Order", family: "Family", subfamily: "Subfamily", tribe: "Tribe", subtribe: "Subtribe", genus: "Genus", subgenus: "Subgenus", section: "Section", clade: "Clade", species: "Species" },
    graftStatus: { proven: "proven", experimental: "trial", incompatible: "incompatible" },
    vigor: { dwarfing: "dwarfing", neutral: "neutral vigour", vigorous: "vigorous" },
    legal: {
      kicker: "Legal",
      impressumTitle: "Legal notice",
      privacyTitle: "Privacy",
      updated: "As of December 2026 · Exoteninsel / exotimap",
      impressum: [
        { kind: "p", text: "Information duties under § 5 of the German Digital Services Act (DDG) for the digital service exotimap (exotimap.com)." },
        { kind: "h2", text: "Service provider" },
        { kind: "p", text: `Name / business: ${provider.name}` },
        { kind: "p", text: `Person authorised to represent: ${provider.person}` },
        { kind: "p", text: `Full address (no post-office box): ${provider.street}, ${provider.city}, ${provider.country}` },
        { kind: "h2", text: "Contact" },
        { kind: "p", text: `Email: ${provider.email1}. Email: ${provider.email2}. Telephone: Please contact us by email first; we will reply promptly and, on request, give a telephone number for direct communication. Website: ${provider.site}` },
        { kind: "h2", text: "VAT identification number" },
        { kind: "p", text: `Tax number: ${provider.tax}. VAT identification number under § 27a of the German VAT Act (UStG): ${provider.vat}` },
        { kind: "h2", text: "Responsible for the content under § 18 (2) MStV" },
        { kind: "p", text: `${provider.person}, ${provider.street}, ${provider.city}, ${provider.country}` },
        { kind: "h2", text: "EU dispute resolution / consumer dispute resolution" },
        { kind: "p", text: "The European online dispute resolution platform was discontinued on 20 July 2025. Our email address is given above." },
        { kind: "p", text: `We are willing to take part in an out-of-court conciliation procedure. Competent consumer conciliation body: ${provider.dispute}.` },
        { kind: "h2", text: "Liability for content" },
        { kind: "p", text: "As a service provider we are responsible for our own content on these pages under the general laws, pursuant to § 7 (1) DDG. Under §§ 8 to 10 DDG we are not obliged to monitor transmitted or stored third-party information or to investigate circumstances that indicate illegal activity. Obligations to remove or block the use of information under the general laws remain unaffected." },
        { kind: "h2", text: "Liability for links" },
        { kind: "p", text: "Our site contains links to external third-party websites whose content we do not control. We therefore cannot accept responsibility for that third-party content. The respective provider or operator is always responsible for the content of the linked pages." },
      ],
      privacy: [
        { kind: "p", text: "Protecting your personal data matters to us. This notice informs you, under Articles 13 and 14 GDPR, about the processing of personal data when you use the website exotimap.com." },
        { kind: "h2", text: "1. Controller" },
        { kind: "p", text: `${provider.name}, ${provider.person}, ${provider.street}, ${provider.city}, ${provider.country}. Email: ${provider.email1}. Email: ${provider.email2}. Telephone: Please contact us by email first; we will reply promptly and, on request, give a telephone number for direct communication. Website: ${provider.site}` },
        { kind: "p", text: `Tax number: ${provider.tax}. VAT identification number under § 27a of the German VAT Act (UStG): ${provider.vat}.` },
        { kind: "p", text: `Responsible for the content under § 18 (2) MStV: ${provider.person}, ${provider.street}, ${provider.city}, ${provider.country}.` },
        { kind: "h2", text: "2. Data we process" },
        { kind: "p", text: "exotimap.com is a static information site with a cladogram drawn in the browser. There is no user account, no sign-in, no contact form, no visitor database of our own, no payment or subscription function, no AI image scanner, no location request and no app-store analytics." },
        { kind: "p", text: "When a page is requested, technically necessary connection data may arise:" },
        { kind: "list", items: ["IP address,", "date and time of the request,", "address requested (URL),", "browser type and operating system (user agent),", "referrer, if the browser sends it."] },
        { kind: "p", text: "The site does not set tracking cookies and does not build a visitor profile. The language is stored only locally in the browser (localStorage) and is not sent to us." },
        { kind: "p", text: "The lexicon search sends the term you enter and the selected language to this website’s server in order to prepare an explanation. If access to the DeepSeek language model is configured there, the term and the language are forwarded to DeepSeek. Without that access the answer stays on the server and comes from the local lexicon. For an illustration, an extract and the placement, the term may also be sent to the Wikipedia interface of the Wikimedia Foundation. A scientific name may also be sent to the GBIF taxonomic interface and, when it can be reached, to Plants of the World Online (Kew). The search is not used to build a visitor profile." },
        { kind: "h2", text: "3. Purposes and legal bases" },
        { kind: "list", items: ["Delivery of the requested page and its content: Article 6 (1) (f) GDPR (legitimate interest in an available information site).", "Answering a lexicon search (term and language): Article 6 (1) (f) GDPR (a clear botanical explanation). If a language model is configured, the request is forwarded to that provider.", "Operational security, fault analysis and prevention of misuse on the basis of server log files: Article 6 (1) (f) GDPR."] },
        { kind: "h2", text: "4. Server log files and hosting (Vercel)" },
        { kind: "p", text: `The website exotimap.com is hosted by Vercel Inc. (US/EU regions depending on configuration). Access data (for example IP address, time, URL requested, user agent) may be processed in server log files. Processing is based on Article 6 (1) (f) GDPR (secure and efficient operation). A processing agreement exists with Vercel; for transfers to third countries we rely on appropriate safeguards (in particular standard contractual clauses under Article 46 GDPR). Further information: ${provider.vercel}.` },
        { kind: "p", text: "These log files are not passed on for advertising or to app-store analytics services. No accounts, payment data, location data or uploaded images are processed, because exotimap.com does not offer those functions." },
        { kind: "h2", text: "5. Storage period" },
        { kind: "p", text: "Server log files are kept only for as long as secure operation, fault analysis and the prevention of misuse require, and are then deleted or anonymised, unless a longer statutory duty applies. Because no user accounts are kept, there are no further account data for us to delete." },
        { kind: "h2", text: "6. Rights of data subjects" },
        { kind: "p", text: "You have in particular the following rights against the controller:" },
        { kind: "list", items: ["Access (Article 15 GDPR) to the data concerning you,", "rectification (Article 16 GDPR),", "erasure (Article 17 GDPR),", "restriction of processing (Article 18 GDPR),", "data portability (Article 20 GDPR),", "objection to processing based on Article 6 (1) (f) GDPR (Article 21 GDPR),", "withdrawal of consent with effect for the future (Article 7 (3) GDPR), where consent was obtained."] },
        { kind: "p", text: `An informal message to ${provider.email1} is enough to exercise your rights.` },
        { kind: "p", text: `Right to lodge a complaint: you may complain to a data-protection supervisory authority, in particular in the member state of your habitual residence, your place of work or the place of the alleged infringement. For Saxony, the Saxon data protection commissioner is among those competent (${provider.authority}).` },
        { kind: "h2", text: "7. Status" },
        { kind: "p", text: "December 2026 · Exoteninsel / exotimap" },
      ],
    },
  };
}

function pt(): Dictionary {
  const base = en();
  return {
    ...base,
    language: "Idioma",
    theme: "Aparência",
    light: "Claro",
    dark: "Escuro",
    nav: { main: "Principal", home: "Início", cladogram: "Cladograma", legal: "Informação legal", impressum: "Aviso legal", privacy: "Privacidade", skip: "Ir para o conteúdo" },
    footer: { about: `Sítio informativo da Exoteninsel, ${provider.person}, ${provider.street}, ${provider.city}, ${provider.country}.`, sister: "Projeto irmão para descobrir e mapear plantas:" },
    home: {
      eyebrow: "Plantas terrestres · Myrtaceae · Tempo",
      compass: "Atlas Botânico",
      headline: "Seu Atlas Botânico",
      title: "Da primeira ida para terra até à família das mirtáceas (Myrtaceae).",
      lead1: "Um clado é uma comunidade de descendência: um antepassado e todos os seres que dele provêm. No cladograma esse antepassado fica numa bifurcação. Tudo o que está acima pertence ao mesmo grupo.",
      lead2: "A vista começa nas plantas terrestres e sobe até às mirtáceas. Aí estão, entre outras, Eugenia, Plinia, Myrciaria, Psidium, Campomanesia e Syzygium. Arraste a área para a deslocar. Com a roda do rato, dois dedos ou os botões + e − aproxima e afasta.",
      open: "Abrir o cladograma",
      stepsTitle: "Três passos na figura",
      stepsLead: "O cladograma é um recorte para aprender, não uma sistemática completa. O eixo do tempo corre da base, em baixo, para o presente, em cima.",
      cards: [
        { title: "Origem nas plantas terrestres", text: "A base, em baixo, são as plantas terrestres. Dessa origem comum as linhas sobem em direção ao presente." },
        { title: "Ler as ramificações", text: "Cada bifurcação separa duas linhas com um antepassado comum. Aproxime para ler famílias e géneros dentro dos grupos maiores." },
        { title: "Ver o parentesco", text: "Quanto mais perto dois ramos estão de uma bifurcação comum, mais próximos são. Nas mirtáceas, Eugenia, Plinia, Myrciaria, Psidium, Campomanesia e Syzygium ficam lado a lado." },
      ],
      tiles: {
        cladogramLead: "Clado",
        cladogramAccent: "Grama",
        cladogramText: "Das plantas terrestres às mirtáceas.",
        lexiconLead: "Botânica ",
        lexiconAccent: "Léxico",
        lexiconText: "Clados, taxonomia e enxertia.",
        graftLead: "Enxertia de ",
        graftAccent: "Plantas",
        graftText: "Técnicas e instruções",
        sisterLead: "Flora",
        sisterAccent: "Spotter",
        sisterText: "Descobrir e mapear plantas.",
      },
      heroLabel: "Cladograma estilizado das plantas terrestres até às mirtáceas",
      past: "PASSADO",
      today: "HOJE",
      land: "Plantas terrestres",
      moss: "Musgos",
      vascular: "Plantas vasculares",
      ferns: "Fetos",
      seeds: "Plantas com semente",
      gymno: "Gimnospérmicas",
    },
    meta: { home: "exotimap — cladograma das plantas terrestres e das mirtáceas", cladogram: "Cladograma — exotimap", lexicon: "Léxico — exotimap", grafting: "Enxertia — exotimap", impressum: "Aviso legal — exotimap", privacy: "Privacidade — exotimap" },
    grafting: {
      eyebrow: "Oficina",
      title: "Enxertia de plantas",
      lead: "Técnicas e instruções. A pesquisa filtra os métodos e o glossário. Uma pesquisa livre abre a explicação com passos, utensílios e cuidados.",
      searchLabel: "Procurar enxertia",
      searchPlaceholder: "Procurar um método ou um termo …",
      searchButton: "Procurar",
      methods: "Métodos principais",
      furtherTitle: "Outros tipos de enxertia",
      furtherText: "Além destes oito exemplos há ainda vários outros tipos de enxertia, por exemplo a cópula, a enxertia de cunha lateral, a enxertia de casca, a enxertia de sela, a enxertia apical, a enxertia de ponte ou a borbulhia em várias formas.",
      more: "Saiba mais →",
      glossary: "Léxico de enxertia de A a Z",
      jump: "Letras",
      letterGroup: "Termos com {letter}",
      emptyMethods: "Nenhum método corresponde à pesquisa.",
      emptyGlossary: "Nenhum termo corresponde à pesquisa.",
      close: "Fechar",
      modalLabel: "Enxertia",
      difficulty: "Dificuldade",
      season: "Melhor fase",
      plants: "Plantas típicas",
      why: "Para que serve?",
      point: "O que importa",
      pitfalls: "Erros frequentes",
      tools: "Utensílios",
      steps: "Passo a passo",
      aftercare: "Cuidados",
      related: "Ver também",
      note: "Texto de oficina. Se a união pega, depende da espécie, do momento, do corte e da limpeza.",
      noMatch: "Não há uma entrada própria para isso. Estes princípios valem para quase toda a enxertia.",
      source: "Fonte",
      levels: { easy: "Fácil", medium: "Média", demanding: "Exigente" },
    },
    lexicon: {
      eyebrow: "Termos",
      title: "Léxico de botânica",
      lead: "Procure um termo ou percorra de A a Z. As explicações seguem o cladograma: descendência, nomes, enxertia e a própria planta.",
      searchLabel: "Procurar um termo",
      searchPlaceholder: "Procurar um termo botânico …",
      searchButton: "Procurar",
      directory: "Diretório de A a Z",
      jump: "Letras",
      openDetails: "Em detalhe",
      expand: "Mostrar a nota breve",
      collapse: "Ocultar a nota breve",
      close: "Fechar",
      modalLabel: "Explicação do termo",
      loading: "A explicação está a ser preparada …",
      analyzing: "A análise botânica está a decorrer …",
      error: "A análise botânica falhou. Não é mostrado um texto de substituição.",
      noKey: "Esta explicação precisa de um modelo de linguagem. Não há chave de API (DEEPSEEK_API_KEY ou OPENAI_API_KEY).",
      sourceLexicon: "Do léxico",
      sourceModel: "Modelo de linguagem",
      imageLabel: "Ilustração",
      note: "Nota simplificada para o cladograma, não é um guia de cultivo.",
      letterGroup: "Termos com {letter}",
      sections: {
        definition: "Explicação",
        context: "Origem, função, contexto",
        meaning: "Significado e origem",
        placement: "Enquadramento botânico",
        examples: "Exemplos",
        related: "Termos relacionados",
      },
      dossier: {
        profile: "Ficha",
        summary: "Resumo",
        family: "Família",
        accepted: "Espécies aceites",
        distribution: "Distribuição",
        size: "Porte",
        species: "Espécies de A a Z",
        filter: "Filtrar espécies",
        empty: "Nenhum nome de espécie corresponde ao filtro.",
        sources: "Fontes",
        gallery: "Mais imagens",
      },
      groups: [
        {
          title: "Clados",
          entries: [
            { term: "Clado", text: "Uma comunidade de descendência: um antepassado e todos os descendentes que dele provêm." },
            { term: "Cladograma", text: "Um desenho ramificado dessas comunidades. No exotimap a base fica em baixo e o presente em cima. No globo a base está no polo sul." },
            { term: "Grupo-irmão", text: "Duas linhas que se separam na mesma bifurcação. São mais próximas entre si do que dos ramos ao lado." },
            { term: "Ramo", text: "Um troço entre dois nós. Os ramos que se podem recolher reúnem as espécies que ficam para lá deles." },
          ],
        },
        {
          title: "Taxonomia",
          entries: [
            { term: "Táxon", text: "Uma unidade nomeada da sistemática, por exemplo uma família, um género ou uma espécie." },
            { term: "Categoria", text: "O nível de um táxon. Neste cladograma as categorias vão das plantas terrestres até à espécie." },
            { term: "Nome científico", text: "O nome de duas partes de uma espécie, como Eugenia uniflora. Género e espécie vão em itálico." },
            { term: "Sinónimo", text: "Um nome mais antigo ou alternativo para o mesmo táxon. A pesquisa também encontra sinónimos." },
            { term: "Darwin Core", text: "Um conjunto muito usado de campos taxonómicos: nome científico, autoria, estatuto e um identificador." },
          ],
        },
        {
          title: "Enxertia",
          entries: [
            { term: "Enxertia", text: "Unir um garfo a um porta-enxerto para que os dois cresçam como uma só planta." },
            { term: "Porta-enxerto", text: "A parte enraizada. Sustenta o garfo e influencia o porte e o lugar." },
            { term: "Garfo", text: "O lançamento da variedade cujos frutos se querem colher." },
            { term: "Compatibilidade", text: "A fiabilidade com que duas plantas crescem juntas. As notas do cladograma são exemplos locais, não um guia de cultivo." },
          ],
        },
        {
          title: "Fruto e planta",
          entries: [
            { term: "Fruto", text: "A estrutura que, depois da flor, envolve as sementes. Em muitas mirtáceas é uma baga." },
            { term: "Semente", text: "O início da geração seguinte, provido de tecido nutritivo pela planta-mãe." },
            { term: "Origem", text: "A região onde uma linha cresce em estado selvagem. Muitas mirtáceas vêm dos trópicos." },
            { term: "Porte", text: "A forma da planta: árvore ou arbusto, perene ou de folha caduca." },
          ],
        },
      ],
    },
    shortcuts: { ...base.shortcuts, embryophyta: "Plantas terrestres", myrteae: "Tribo Myrteae" },
    cladogram: {
      back: "Voltar à página inicial",
      backShort: "Início",
      title: "Cladograma",
      range: "Plantas terrestres até Myrtaceae",
      zoomOut: "Afastar",
      zoomIn: "Aproximar",
      reset: "Repor a vista",
      globe: "Globo",
      tree: "Vista de árvore",
      viewMode: "Vista",
      globeLabel: "Globo cladístico rotativo. A base fica no polo sul e as espécies mais a norte. Arraste para rodar, use a roda ou dois dedos para ampliar.",
      searchLabel: "Procurar um táxon",
      searchPlaceholder: "Procurar família, género ou espécie …",
      noHit: "Nenhuma correspondência neste cladograma de exemplo.",
      searchButton: "Procurar agora",
      graftOnly: "Só espécies com dados de enxertia",
      svgLabel: "Cladograma interativo. A base está em baixo e o presente em cima. Arraste para mover; use a roda ou dois dedos para ampliar.",
      cancel: "Cancelar",
      skip: "Saltar",
      baseTitle: "Base das plantas terrestres",
      baseText: "Em baixo a origem, há cerca de 475 milhões de anos; em cima o presente. Arraste, amplie ou toque num nome. «Procurar agora» percorre o caminho para cima como uma rua verde.",
      today: "Hoje",
      species: "+{n} espécies",
      groups: "+{n} ramos",
    },
    panel: {
      close: "Fechar",
      collapse: "Recolher o ramo",
      expand: "Expandir o ramo",
      tabs: "Dados do táxon",
      overview: "Visão geral",
      graft: "Enxertia",
      speciesOne: "{n} espécie neste clado",
      speciesMany: "{n} espécies neste clado",
      names: "Nomes comuns",
      synonyms: "Sinónimos",
      origin: "Origem",
      growth: "Porte",
      cold: "Tolerância ao frio",
      fruit: "Fruto e semente",
      living: "Grupo vivente",
      age: "há cerca de {n} milhões de anos",
      empty: "Ainda não há mais dados para este nó.",
      dwcTitle: "Metadados taxonómicos (Darwin Core)",
      dwcName: "Nome científico",
      dwcAuthor: "Autor",
      dwcStatus: "Estado",
      dwcAccepted: "Nome aceite",
      dwcId: "ID de referência",
      dwcCode: "Código de nomenclatura",
      accepted: "Aceite",
      synonym: "Sinónimo",
      rootstocks: "Porta-enxertos adequados (garfo em …)",
      noRootstock: "Nenhum porta-enxerto direto no modelo.",
      scions: "Usado como porta-enxerto para …",
      noScion: "Nenhum garfo aponta para este nó.",
      relatives: "Parentes próximos (candidatos de clado)",
      noRelatives: "Não há mais irmãos sem nota direta de enxertia. Novos parceiros de ensaio podem ser acrescentados aos dados.",
      disclaimer: "Cladograma de exemplo simplificado. As notas de enxertia são exemplos locais, não um guia de cultivo.",
    },
    ranks: { domain: "Domínio", kingdom: "Reino", phylum: "Filo", class: "Classe", order: "Ordem", family: "Família", subfamily: "Subfamília", tribe: "Tribo", subtribe: "Subtribo", genus: "Género", subgenus: "Subgénero", section: "Secção", clade: "Clado", species: "Espécie" },
    graftStatus: { proven: "provado", experimental: "ensaio", incompatible: "incompatível" },
    vigor: { dwarfing: "vigor fraco", neutral: "vigor neutro", vigorous: "vigor forte" },
    legal: {
      kicker: "Informação legal",
      impressumTitle: "Aviso legal",
      privacyTitle: "Privacidade",
      updated: "Estado: dezembro de 2026 · Exoteninsel / exotimap",
      impressum: [
        { kind: "p", text: "Deveres de informação nos termos do § 5 da lei alemã dos serviços digitais (DDG) para o serviço digital exotimap (exotimap.com)." },
        { kind: "h2", text: "Prestador do serviço" },
        { kind: "p", text: `Nome / firma: ${provider.name}` },
        { kind: "p", text: `Pessoa com poderes de representação: ${provider.person}` },
        { kind: "p", text: `Morada completa (sem apartado): ${provider.street}, ${provider.city}, ${provider.country}` },
        { kind: "h2", text: "Contacto" },
        { kind: "p", text: `E-mail: ${provider.email1}. E-mail: ${provider.email2}. Telefone: contacte-nos primeiro por e-mail; respondemos em breve e, se o pedir, indicamos um número para comunicação direta. Sítio: ${provider.site}` },
        { kind: "h2", text: "Número de identificação de IVA" },
        { kind: "p", text: `Número fiscal: ${provider.tax}. Número de identificação de IVA nos termos do § 27a da lei alemã do IVA (UStG): ${provider.vat}` },
        { kind: "h2", text: "Responsável pelo conteúdo nos termos do § 18, n.º 2, MStV" },
        { kind: "p", text: `${provider.person}, ${provider.street}, ${provider.city}, ${provider.country}` },
        { kind: "h2", text: "Resolução de litígios na UE / litígios de consumo" },
        { kind: "p", text: "A plataforma europeia de resolução de litígios em linha foi encerrada em 20 de julho de 2025. O nosso endereço de e-mail está acima." },
        { kind: "p", text: `Estamos dispostos a participar num procedimento extrajudicial de conciliação. Entidade competente: ${provider.dispute}.` },
        { kind: "h2", text: "Responsabilidade pelos conteúdos" },
        { kind: "p", text: "Como prestadores do serviço somos responsáveis, nos termos do § 7, n.º 1, DDG, pelos conteúdos próprios destas páginas segundo as leis gerais. Nos termos dos §§ 8 a 10 DDG não somos obrigados a vigiar informações de terceiros transmitidas ou armazenadas nem a investigar circunstâncias que indiquem uma atividade ilícita. Mantêm-se as obrigações de remover ou bloquear a utilização de informações segundo as leis gerais." },
        { kind: "h2", text: "Responsabilidade por ligações" },
        { kind: "p", text: "A nossa oferta contém ligações para sítios externos de terceiros, sobre cujo conteúdo não temos influência. Por isso não podemos garantir esses conteúdos alheios. O prestador ou operador respetivo é sempre responsável pelo conteúdo das páginas ligadas." },
      ],
      privacy: [
        { kind: "p", text: "A proteção dos seus dados pessoais é importante para nós. Com esta declaração informamo-lo, nos termos dos artigos 13 e 14 do RGPD, sobre o tratamento de dados pessoais na utilização do sítio exotimap.com." },
        { kind: "h2", text: "1. Responsável" },
        { kind: "p", text: `${provider.name}, ${provider.person}, ${provider.street}, ${provider.city}, ${provider.country}. E-mail: ${provider.email1}. E-mail: ${provider.email2}. Telefone: contacte-nos primeiro por e-mail; respondemos em breve e, se o pedir, indicamos um número para comunicação direta. Sítio: ${provider.site}` },
        { kind: "p", text: `Número fiscal: ${provider.tax}. Número de identificação de IVA nos termos do § 27a da lei alemã do IVA (UStG): ${provider.vat}.` },
        { kind: "p", text: `Responsável pelo conteúdo nos termos do § 18, n.º 2, MStV: ${provider.person}, ${provider.street}, ${provider.city}, ${provider.country}.` },
        { kind: "h2", text: "2. Que dados tratamos" },
        { kind: "p", text: "exotimap.com é uma oferta informativa estática com um cladograma desenhado no navegador. Não há conta de utilizador, início de sessão, formulário de contacto, base de dados própria de visitantes, função de pagamento ou assinatura, scanner de imagens por IA, pedido de localização nem análise de lojas de aplicações." },
        { kind: "p", text: "Ao abrir as páginas podem surgir dados de ligação tecnicamente necessários:" },
        { kind: "list", items: ["endereço IP,", "data e hora do acesso,", "endereço consultado (URL),", "tipo de navegador e sistema operativo (user agent),", "referenciador, se o navegador o enviar."] },
        { kind: "p", text: "O sítio não define cookies de rastreio nem cria um perfil de visitante. O idioma fica apenas guardado localmente no navegador (localStorage) e não nos é enviado." },
        { kind: "p", text: "A pesquisa do léxico envia o termo introduzido e o idioma escolhido ao servidor deste sítio, para preparar uma explicação. Se estiver configurado o acesso ao modelo de linguagem DeepSeek, o termo e o idioma são reencaminhados para a DeepSeek. Sem esse acesso a resposta fica no servidor e vem do léxico local. Para ilustração, excerto e enquadramento, o termo pode ainda ser enviado à interface da Wikipédia da Wikimedia Foundation. Um nome científico pode também seguir para a interface taxonómica do GBIF e, quando alcançável, para o Plants of the World Online (Kew). A pesquisa não serve para criar um perfil de visitante." },
        { kind: "h2", text: "3. Finalidades e bases jurídicas" },
        { kind: "list", items: ["Disponibilização da página pedida e dos conteúdos: artigo 6.º, n.º 1, alínea f), do RGPD (interesse legítimo numa oferta informativa acessível).", "Resposta a uma pesquisa do léxico (termo e idioma): artigo 6.º, n.º 1, alínea f), do RGPD (explicação botânica compreensível). Se um modelo de linguagem estiver configurado, o pedido é reencaminhado para esse fornecedor.", "Segurança do funcionamento, análise de erros e prevenção de abusos com base em ficheiros de registo do servidor: artigo 6.º, n.º 1, alínea f), do RGPD."] },
        { kind: "h2", text: "4. Ficheiros de registo e alojamento (Vercel)" },
        { kind: "p", text: `O sítio exotimap.com é alojado na Vercel Inc. (regiões EUA/UE conforme a configuração). Dados de acesso (por exemplo endereço IP, momento, URL, user agent) podem ser tratados em ficheiros de registo. O tratamento assenta no artigo 6.º, n.º 1, alínea f), do RGPD (funcionamento seguro e eficiente). Existe um contrato de subcontratante com a Vercel; para transferências para países terceiros apoiámo-nos em garantias adequadas (em especial cláusulas contratuais-tipo nos termos do artigo 46.º do RGPD). Mais informações: ${provider.vercel}.` },
        { kind: "p", text: "Estes registos não são transmitidos para publicidade nem para serviços de análise de lojas de aplicações. Não são tratados contas, dados de pagamento, dados de localização nem imagens carregadas, porque exotimap.com não oferece essas funções." },
        { kind: "h2", text: "5. Prazo de conservação" },
        { kind: "p", text: "Os ficheiros de registo são conservados apenas pelo tempo necessário ao funcionamento seguro, à análise de erros e à prevenção de abusos e, depois, apagados ou anonimizados, salvo dever legal mais longo. Como não há contas de utilizador, não existem outros dados de conta que possamos apagar." },
        { kind: "h2", text: "6. Direitos dos titulares" },
        { kind: "p", text: "Perante o responsável tem, em especial, os seguintes direitos:" },
        { kind: "list", items: ["acesso (artigo 15.º do RGPD) aos dados que lhe digam respeito,", "retificação (artigo 16.º do RGPD),", "apagamento (artigo 17.º do RGPD),", "limitação do tratamento (artigo 18.º do RGPD),", "portabilidade (artigo 20.º do RGPD),", "oposição a tratamentos baseados no artigo 6.º, n.º 1, alínea f), do RGPD (artigo 21.º do RGPD),", "revogação de consentimentos com efeito para o futuro (artigo 7.º, n.º 3, do RGPD), quando um consentimento tenha sido recolhido."] },
        { kind: "p", text: `Para exercer os seus direitos basta uma mensagem informal para ${provider.email1}.` },
        { kind: "p", text: `Direito de reclamação: pode reclamar junto de uma autoridade de controlo, em especial no Estado-Membro da sua residência habitual, do seu local de trabalho ou do local da alegada infração. Para a Saxónia é competente, entre outras, a autoridade saxónica de proteção de dados (${provider.authority}).` },
        { kind: "h2", text: "7. Estado" },
        { kind: "p", text: "Dezembro de 2026 · Exoteninsel / exotimap" },
      ],
    },
  };
}

function es(): Dictionary {
  const base = en();
  return {
    ...base,
    language: "Idioma",
    theme: "Apariencia",
    light: "Claro",
    dark: "Oscuro",
    nav: { main: "Principal", home: "Inicio", cladogram: "Cladograma", legal: "Información legal", impressum: "Aviso legal", privacy: "Privacidad", skip: "Ir al contenido" },
    footer: { about: `Sitio informativo de Exoteninsel, ${provider.person}, ${provider.street}, ${provider.city}, ${provider.country}.`, sister: "Proyecto hermano para descubrir y cartografiar plantas:" },
    home: {
      eyebrow: "Plantas terrestres · Myrtaceae · Tiempo",
      compass: "Atlas Botánico",
      headline: "Tu Atlas Botánico",
      title: "Del primer paso a tierra hasta la familia de las mirtáceas (Myrtaceae).",
      lead1: "Un clado es una comunidad de descendencia: un antepasado y todos los seres que proceden de él. En el cladograma ese antepasado está en una bifurcación. Todo lo que queda por encima pertenece al mismo grupo.",
      lead2: "La vista empieza en las plantas terrestres y sube hasta las mirtáceas. Allí están, entre otras, Eugenia, Plinia, Myrciaria, Psidium, Campomanesia y Syzygium. Arrastre el lienzo para moverlo. Con la rueda, dos dedos o los botones + y − acerca y aleja.",
      open: "Abrir el cladograma",
      stepsTitle: "Tres pasos en la figura",
      stepsLead: "El cladograma es un recorte para aprender, no una sistemática completa. El eje temporal va de la base, abajo, hacia el presente, arriba.",
      cards: [
        { title: "Origen en las plantas terrestres", text: "La base, abajo, son las plantas terrestres. Desde ese origen común las líneas suben hacia el presente." },
        { title: "Leer las ramificaciones", text: "Cada bifurcación separa dos líneas con un antepasado común. Acerque la vista para leer familias y géneros dentro de los grupos grandes." },
        { title: "Ver el parentesco", text: "Cuanto más cerca están dos ramas de una bifurcación común, más emparentadas están. En las mirtáceas, Eugenia, Plinia, Myrciaria, Psidium, Campomanesia y Syzygium quedan una junto a otra." },
      ],
      tiles: {
        cladogramLead: "Clado",
        cladogramAccent: "Grama",
        cladogramText: "De las plantas terrestres a las mirtáceas.",
        lexiconLead: "Botánica ",
        lexiconAccent: "Léxico",
        lexiconText: "Clados, taxonomía e injerto.",
        graftLead: "Injerto de ",
        graftAccent: "Plantas",
        graftText: "Técnicas e instrucciones",
        sisterLead: "Flora",
        sisterAccent: "Spotter",
        sisterText: "Descubrir y cartografiar plantas.",
      },
      heroLabel: "Cladograma estilizado desde las plantas terrestres hasta las mirtáceas",
      past: "PASADO",
      today: "HOY",
      land: "Plantas terrestres",
      moss: "Musgos",
      vascular: "Plantas vasculares",
      ferns: "Helechos",
      seeds: "Plantas con semilla",
      gymno: "Gimnospermas",
    },
    meta: { home: "exotimap — cladograma de las plantas terrestres y las mirtáceas", cladogram: "Cladograma — exotimap", lexicon: "Léxico — exotimap", grafting: "Injerto — exotimap", impressum: "Aviso legal — exotimap", privacy: "Privacidad — exotimap" },
    grafting: {
      eyebrow: "Taller",
      title: "Injerto de plantas",
      lead: "Técnicas e instrucciones. La búsqueda filtra los métodos y el glosario. Una búsqueda libre abre la explicación con pasos, útiles y cuidados.",
      searchLabel: "Buscar injerto",
      searchPlaceholder: "Buscar un método o un término …",
      searchButton: "Buscar",
      methods: "Métodos principales",
      furtherTitle: "Otros tipos de injerto",
      furtherText: "Además de estos ocho ejemplos hay bastantes otros tipos de injerto, por ejemplo la cópula, el injerto de cuña lateral, el injerto de corteza, el injerto de silla, el injerto apical, el injerto de puente o el injerto de yema en varias formas.",
      more: "Saber más →",
      glossary: "Léxico de injerto de la A a la Z",
      jump: "Letras",
      letterGroup: "Términos con {letter}",
      emptyMethods: "Ningún método coincide con la búsqueda.",
      emptyGlossary: "Ningún término coincide con la búsqueda.",
      close: "Cerrar",
      modalLabel: "Injerto",
      difficulty: "Dificultad",
      season: "Mejor fase",
      plants: "Plantas típicas",
      why: "¿Para qué sirve?",
      point: "En qué hay que fijarse",
      pitfalls: "Errores frecuentes",
      tools: "Útiles",
      steps: "Paso a paso",
      aftercare: "Cuidados",
      related: "Véase también",
      note: "Texto de taller. Que la unión prenda depende de la especie, el momento, el corte y la limpieza.",
      noMatch: "No hay una entrada propia para eso. Estos principios valen para casi todo injerto.",
      source: "Fuente",
      levels: { easy: "Fácil", medium: "Media", demanding: "Exigente" },
    },
    lexicon: {
      eyebrow: "Términos",
      title: "Léxico de botánica",
      lead: "Busca un término o recorre de la A a la Z. Las explicaciones siguen el cladograma: descendencia, nombres, injerto y la planta misma.",
      searchLabel: "Buscar un término",
      searchPlaceholder: "Buscar un término botánico …",
      searchButton: "Buscar",
      directory: "Directorio de la A a la Z",
      jump: "Letras",
      openDetails: "En detalle",
      expand: "Mostrar la nota breve",
      collapse: "Ocultar la nota breve",
      close: "Cerrar",
      modalLabel: "Explicación del término",
      loading: "Se está preparando la explicación …",
      analyzing: "El análisis botánico está en curso …",
      error: "El análisis botánico ha fallado. No se muestra un texto de sustitución.",
      noKey: "Esta explicación necesita un modelo de lenguaje. No hay una clave de API (DEEPSEEK_API_KEY u OPENAI_API_KEY).",
      sourceLexicon: "Del léxico",
      sourceModel: "Modelo de lenguaje",
      imageLabel: "Ilustración",
      note: "Nota simplificada para el cladograma, no es una guía de cultivo.",
      letterGroup: "Términos con {letter}",
      sections: {
        definition: "Explicación",
        context: "Origen, función, contexto",
        meaning: "Significado y origen",
        placement: "Encuadre botánico",
        examples: "Ejemplos",
        related: "Términos relacionados",
      },
      dossier: {
        profile: "Ficha",
        summary: "Resumen",
        family: "Familia",
        accepted: "Especies aceptadas",
        distribution: "Distribución",
        size: "Porte",
        species: "Especies de la A a la Z",
        filter: "Filtrar especies",
        empty: "Ningún nombre de especie coincide con el filtro.",
        sources: "Fuentes",
        gallery: "Más imágenes",
      },
      groups: [
        {
          title: "Clados",
          entries: [
            { term: "Clado", text: "Una comunidad de descendencia: un antepasado y todos los descendientes que proceden de él." },
            { term: "Cladograma", text: "Un dibujo ramificado de esas comunidades. En exotimap la base está abajo y el presente arriba. En el globo la base queda en el polo sur." },
            { term: "Grupo hermano", text: "Dos líneas que se separan en la misma bifurcación. Están más emparentadas entre sí que con las ramas de al lado." },
            { term: "Rama", text: "Un tramo entre dos nudos. Las ramas que se pueden plegar reúnen las especies que quedan más allá." },
          ],
        },
        {
          title: "Taxonomía",
          entries: [
            { term: "Taxón", text: "Una unidad con nombre de la sistemática, por ejemplo una familia, un género o una especie." },
            { term: "Rango", text: "El nivel de un taxón. En este cladograma los rangos van de las plantas terrestres hasta la especie." },
            { term: "Nombre científico", text: "El nombre de dos partes de una especie, como Eugenia uniflora. Género y especie van en cursiva." },
            { term: "Sinónimo", text: "Un nombre más antiguo o alternativo para el mismo taxón. La búsqueda también encuentra sinónimos." },
            { term: "Darwin Core", text: "Un conjunto muy usado de campos taxonómicos: nombre científico, autoría, estado y un identificador." },
          ],
        },
        {
          title: "Injerto",
          entries: [
            { term: "Injerto", text: "Unir una púa a un portainjerto para que ambos crezcan como una sola planta." },
            { term: "Portainjerto", text: "La parte enraizada. Sostiene la púa e influye en el porte y el lugar." },
            { term: "Púa", text: "El brote de la variedad cuyos frutos se quieren cosechar." },
            { term: "Compatibilidad", text: "La fiabilidad con que dos plantas crecen juntas. Las notas del cladograma son ejemplos locales, no una guía de cultivo." },
          ],
        },
        {
          title: "Fruto y planta",
          entries: [
            { term: "Fruto", text: "La estructura que, tras la flor, envuelve las semillas. En muchas mirtáceas es una baya." },
            { term: "Semilla", text: "El inicio de la generación siguiente, provisto de tejido nutritivo por la planta madre." },
            { term: "Origen", text: "La región donde un linaje crece en estado silvestre. Muchas mirtáceas vienen de los trópicos." },
            { term: "Porte", text: "La forma de la planta: árbol o arbusto, perenne o de hoja caduca." },
          ],
        },
      ],
    },
    shortcuts: { ...base.shortcuts, embryophyta: "Plantas terrestres", myrteae: "Tribu Myrteae" },
    cladogram: {
      back: "Volver al inicio",
      backShort: "Inicio",
      title: "Cladograma",
      range: "Plantas terrestres hasta Myrtaceae",
      zoomOut: "Alejar",
      zoomIn: "Acercar",
      reset: "Restablecer la vista",
      globe: "Globo",
      tree: "Vista de árbol",
      viewMode: "Vista",
      globeLabel: "Globo cladístico giratorio. La base está en el polo sur y las especies más al norte. Arrastre para girar, use la rueda o dos dedos para ampliar.",
      searchLabel: "Buscar un taxón",
      searchPlaceholder: "Buscar familia, género o especie …",
      noHit: "Ninguna coincidencia en este cladograma de ejemplo.",
      searchButton: "Buscar ahora",
      graftOnly: "Solo especies con datos de injerto",
      svgLabel: "Cladograma interactivo. La base está abajo y el presente arriba. Arrastre para mover; use la rueda o dos dedos para ampliar.",
      cancel: "Cancelar",
      skip: "Saltar",
      baseTitle: "Base de las plantas terrestres",
      baseText: "Abajo el origen, hace unos 475 millones de años; arriba el presente. Arrastre, amplíe o toque un nombre. «Buscar ahora» recorre el camino hacia arriba como una calle verde.",
      today: "Hoy",
      species: "+{n} especies",
      groups: "+{n} ramas",
    },
    panel: {
      close: "Cerrar",
      collapse: "Plegar la rama",
      expand: "Desplegar la rama",
      tabs: "Datos del taxón",
      overview: "Resumen",
      graft: "Injerto",
      speciesOne: "{n} especie en este clado",
      speciesMany: "{n} especies en este clado",
      names: "Nombres comunes",
      synonyms: "Sinónimos",
      origin: "Origen",
      growth: "Porte",
      cold: "Tolerancia al frío",
      fruit: "Fruto y semilla",
      living: "Grupo viviente",
      age: "hace unos {n} millones de años",
      empty: "Todavía no hay más datos para este nodo.",
      dwcTitle: "Metadatos taxonómicos (Darwin Core)",
      dwcName: "Nombre científico",
      dwcAuthor: "Autor",
      dwcStatus: "Estado",
      dwcAccepted: "Nombre aceptado",
      dwcId: "ID de referencia",
      dwcCode: "Código de nomenclatura",
      accepted: "Aceptado",
      synonym: "Sinónimo",
      rootstocks: "Patrones adecuados (injerto sobre …)",
      noRootstock: "No hay un patrón directo en el modelo.",
      scions: "Usado como patrón para …",
      noScion: "Ningún injerto apunta a este nodo.",
      relatives: "Parientes próximos (candidatos de clado)",
      noRelatives: "No hay más hermanos sin una nota directa de injerto. Se pueden añadir nuevos compañeros de ensayo en los datos.",
      disclaimer: "Cladograma de ejemplo simplificado. Las notas de injerto son ejemplos locales, no una guía de cultivo.",
    },
    ranks: { domain: "Dominio", kingdom: "Reino", phylum: "Filo", class: "Clase", order: "Orden", family: "Familia", subfamily: "Subfamilia", tribe: "Tribu", subtribe: "Subtribu", genus: "Género", subgenus: "Subgénero", section: "Sección", clade: "Clado", species: "Especie" },
    graftStatus: { proven: "probado", experimental: "ensayo", incompatible: "incompatible" },
    vigor: { dwarfing: "vigor débil", neutral: "vigor neutro", vigorous: "vigor fuerte" },
    legal: {
      kicker: "Información legal",
      impressumTitle: "Aviso legal",
      privacyTitle: "Privacidad",
      updated: "Estado: diciembre de 2026 · Exoteninsel / exotimap",
      impressum: [
        { kind: "p", text: "Deberes de información conforme al § 5 de la ley alemana de servicios digitales (DDG) para el servicio digital exotimap (exotimap.com)." },
        { kind: "h2", text: "Prestador del servicio" },
        { kind: "p", text: `Nombre / firma: ${provider.name}` },
        { kind: "p", text: `Persona facultada para representar: ${provider.person}` },
        { kind: "p", text: `Dirección completa (sin apartado): ${provider.street}, ${provider.city}, ${provider.country}` },
        { kind: "h2", text: "Contacto" },
        { kind: "p", text: `Correo: ${provider.email1}. Correo: ${provider.email2}. Teléfono: escríbanos primero por correo; respondemos en breve y, si lo pide, facilitamos un número para la comunicación directa. Sitio: ${provider.site}` },
        { kind: "h2", text: "Número de identificación a efectos del IVA" },
        { kind: "p", text: `Número fiscal: ${provider.tax}. Número de identificación a efectos del IVA conforme al § 27a de la ley alemana del IVA (UStG): ${provider.vat}` },
        { kind: "h2", text: "Responsable del contenido conforme al § 18, apartado 2, MStV" },
        { kind: "p", text: `${provider.person}, ${provider.street}, ${provider.city}, ${provider.country}` },
        { kind: "h2", text: "Resolución de litigios en la UE / litigios de consumo" },
        { kind: "p", text: "La plataforma europea de resolución de litigios en línea se cerró el 20 de julio de 2025. Nuestra dirección de correo figura arriba." },
        { kind: "p", text: `Estamos dispuestos a participar en un procedimiento extrajudicial de conciliación. Entidad competente: ${provider.dispute}.` },
        { kind: "h2", text: "Responsabilidad por los contenidos" },
        { kind: "p", text: "Como prestadores del servicio somos responsables, conforme al § 7, apartado 1, DDG, de los contenidos propios de estas páginas según las leyes generales. Conforme a los §§ 8 a 10 DDG no estamos obligados a vigilar información de terceros transmitida o almacenada ni a investigar circunstancias que indiquen una actividad ilícita. Siguen vigentes las obligaciones de retirar o bloquear el uso de información según las leyes generales." },
        { kind: "h2", text: "Responsabilidad por los enlaces" },
        { kind: "p", text: "Nuestra oferta contiene enlaces a sitios externos de terceros cuyo contenido no controlamos. Por ello no podemos responder de esos contenidos ajenos. El prestador u operador respectivo es siempre responsable del contenido de las páginas enlazadas." },
      ],
      privacy: [
        { kind: "p", text: "La protección de sus datos personales nos importa. Con esta declaración le informamos, conforme a los artículos 13 y 14 del RGPD, sobre el tratamiento de datos personales al usar el sitio exotimap.com." },
        { kind: "h2", text: "1. Responsable" },
        { kind: "p", text: `${provider.name}, ${provider.person}, ${provider.street}, ${provider.city}, ${provider.country}. Correo: ${provider.email1}. Correo: ${provider.email2}. Teléfono: escríbanos primero por correo; respondemos en breve y, si lo pide, facilitamos un número para la comunicación directa. Sitio: ${provider.site}` },
        { kind: "p", text: `Número fiscal: ${provider.tax}. Número de identificación a efectos del IVA conforme al § 27a de la ley alemana del IVA (UStG): ${provider.vat}.` },
        { kind: "p", text: `Responsable del contenido conforme al § 18, apartado 2, MStV: ${provider.person}, ${provider.street}, ${provider.city}, ${provider.country}.` },
        { kind: "h2", text: "2. Qué datos tratamos" },
        { kind: "p", text: "exotimap.com es una oferta informativa estática con un cladograma dibujado en el navegador. No hay cuenta de usuario, inicio de sesión, formulario de contacto, base de datos propia de visitantes, función de pago o suscripción, escáner de imágenes con IA, consulta de ubicación ni analítica de tiendas de aplicaciones." },
        { kind: "p", text: "Al abrir las páginas pueden generarse datos de conexión técnicamente necesarios:" },
        { kind: "list", items: ["dirección IP,", "fecha y hora del acceso,", "dirección consultada (URL),", "tipo de navegador y sistema operativo (user agent),", "referente, si el navegador lo envía."] },
        { kind: "p", text: "El sitio no instala cookies de seguimiento ni crea un perfil de visitante. El idioma se guarda solo de forma local en el navegador (localStorage) y no se nos envía." },
        { kind: "p", text: "La búsqueda del léxico envía el término introducido y el idioma elegido al servidor de este sitio para preparar una explicación. Si allí está configurado el acceso al modelo de lenguaje DeepSeek, el término y el idioma se reenvían a DeepSeek. Sin ese acceso la respuesta permanece en el servidor y procede del léxico local. Para una ilustración, un extracto y el encuadre, el término también puede enviarse a la interfaz de Wikipedia de la Wikimedia Foundation. Un nombre científico puede enviarse además a la interfaz taxonómica de GBIF y, cuando esté alcanzable, a Plants of the World Online (Kew). La búsqueda no se usa para crear un perfil de visitante." },
        { kind: "h2", text: "3. Fines y bases jurídicas" },
        { kind: "list", items: ["Puesta a disposición de la página solicitada y de sus contenidos: artículo 6, apartado 1, letra f), del RGPD (interés legítimo en una oferta informativa accesible).", "Respuesta a una búsqueda del léxico (término e idioma): artículo 6, apartado 1, letra f), del RGPD (explicación botánica comprensible). Si hay un modelo de lenguaje configurado, la solicitud se reenvía a ese proveedor.", "Seguridad del funcionamiento, análisis de errores y prevención de abusos a partir de los registros del servidor: artículo 6, apartado 1, letra f), del RGPD."] },
        { kind: "h2", text: "4. Registros del servidor y alojamiento (Vercel)" },
        { kind: "p", text: `El sitio exotimap.com se aloja en Vercel Inc. (regiones EE. UU./UE según la configuración). Pueden tratarse datos de acceso (por ejemplo dirección IP, momento, URL, user agent) en registros del servidor. El tratamiento se basa en el artículo 6, apartado 1, letra f), del RGPD (funcionamiento seguro y eficiente). Existe un contrato de encargo con Vercel; para transferencias a terceros países nos apoyamos en garantías adecuadas (en particular cláusulas contractuales tipo conforme al artículo 46 del RGPD). Más información: ${provider.vercel}.` },
        { kind: "p", text: "Estos registros no se ceden con fines publicitarios ni a servicios de analítica de tiendas de aplicaciones. No se tratan cuentas, datos de pago, datos de ubicación ni imágenes cargadas, porque exotimap.com no ofrece esas funciones." },
        { kind: "h2", text: "5. Plazo de conservación" },
        { kind: "p", text: "Los registros del servidor se conservan solo el tiempo necesario para el funcionamiento seguro, el análisis de errores y la prevención de abusos y después se suprimen o anonimizan, salvo que una obligación legal más larga lo impida. Como no hay cuentas de usuario, no existen otros datos de cuenta que podamos suprimir." },
        { kind: "h2", text: "6. Derechos de las personas" },
        { kind: "p", text: "Frente al responsable tiene, en particular, los siguientes derechos:" },
        { kind: "list", items: ["acceso (artículo 15 del RGPD) a los datos que le conciernen,", "rectificación (artículo 16 del RGPD),", "supresión (artículo 17 del RGPD),", "limitación del tratamiento (artículo 18 del RGPD),", "portabilidad (artículo 20 del RGPD),", "oposición a tratamientos basados en el artículo 6, apartado 1, letra f), del RGPD (artículo 21 del RGPD),", "retirada de consentimientos con efecto futuro (artículo 7, apartado 3, del RGPD), cuando se haya recabado un consentimiento."] },
        { kind: "p", text: `Para ejercer sus derechos basta un mensaje informal a ${provider.email1}.` },
        { kind: "p", text: `Derecho de reclamación: puede reclamar ante una autoridad de control, en particular en el Estado miembro de su residencia habitual, de su lugar de trabajo o del lugar de la supuesta infracción. Para Sajonia es competente, entre otras, la autoridad sajona de protección de datos (${provider.authority}).` },
        { kind: "h2", text: "7. Estado" },
        { kind: "p", text: "Diciembre de 2026 · Exoteninsel / exotimap" },
      ],
    },
  };
}

function fr(): Dictionary {
  const base = en();
  return {
    ...base,
    language: "Langue",
    theme: "Apparence",
    light: "Clair",
    dark: "Sombre",
    nav: { main: "Principal", home: "Accueil", cladogram: "Cladogramme", legal: "Mentions", impressum: "Mentions légales", privacy: "Confidentialité", skip: "Aller au contenu" },
    footer: { about: `Site d’information d’Exoteninsel, ${provider.person}, ${provider.street}, ${provider.city}, ${provider.country}.`, sister: "Projet jumeau pour découvrir et cartographier les plantes :" },
    home: {
      eyebrow: "Plantes terrestres · Myrtaceae · Temps",
      compass: "Atlas Botanique",
      headline: "Votre Atlas Botanique",
      title: "Du premier pas sur la terre ferme jusqu’à la famille des myrtacées (Myrtaceae).",
      lead1: "Un clade est une communauté de descendance : un ancêtre et tous les êtres qui en sont issus. Dans le cladogramme, cet ancêtre se trouve à une bifurcation. Tout ce qui est au-dessus forme le même ensemble.",
      lead2: "La vue part des plantes terrestres et monte jusqu’aux myrtacées. On y trouve notamment Eugenia, Plinia, Myrciaria, Psidium, Campomanesia et Syzygium. Faites glisser la surface pour la déplacer. La molette, deux doigts ou les boutons + et − rapprochent et éloignent.",
      open: "Ouvrir le cladogramme",
      stepsTitle: "Trois pas dans la figure",
      stepsLead: "Le cladogramme est un extrait pour apprendre, pas une classification complète. L’axe du temps va de la base, en bas, vers le présent, en haut.",
      cards: [
        { title: "L’origine chez les plantes terrestres", text: "La base, en bas, ce sont les plantes terrestres. Depuis cette origine commune, les lignes montent vers le présent." },
        { title: "Lire les ramifications", text: "Chaque fourche sépare deux lignées qui partagent un ancêtre. Zoomez pour lire familles et genres dans les grands groupes." },
        { title: "Voir la parenté", text: "Plus deux branches sont proches d’une fourche commune, plus elles sont apparentées. Chez les myrtacées, Eugenia, Plinia, Myrciaria, Psidium, Campomanesia et Syzygium se trouvent côte à côte." },
      ],
      tiles: {
        cladogramLead: "Clado",
        cladogramAccent: "Gramme",
        cladogramText: "Des plantes terrestres aux myrtacées.",
        lexiconLead: "Botanique ",
        lexiconAccent: "Lexique",
        lexiconText: "Clades, taxonomie et greffe.",
        graftLead: "Greffe des ",
        graftAccent: "Plantes",
        graftText: "Techniques et instructions",
        sisterLead: "Flora",
        sisterAccent: "Spotter",
        sisterText: "Découvrir et cartographier.",
      },
      heroLabel: "Cladogramme stylisé des plantes terrestres jusqu’aux myrtacées",
      past: "PASSÉ",
      today: "AUJOURD’HUI",
      land: "Plantes terrestres",
      moss: "Mousses",
      vascular: "Plantes vasculaires",
      ferns: "Fougères",
      seeds: "Plantes à graines",
      gymno: "Gymnospermes",
    },
    meta: { home: "exotimap — cladogramme des plantes terrestres et des myrtacées", cladogram: "Cladogramme — exotimap", lexicon: "Lexique — exotimap", grafting: "Greffe — exotimap", impressum: "Mentions légales — exotimap", privacy: "Confidentialité — exotimap" },
    grafting: {
      eyebrow: "Atelier",
      title: "Greffer les plantes",
      lead: "Techniques et instructions. La recherche filtre les méthodes et le glossaire. Une recherche libre ouvre l’explication avec les étapes, les outils et les soins.",
      searchLabel: "Chercher une greffe",
      searchPlaceholder: "Chercher une méthode ou un terme …",
      searchButton: "Chercher",
      methods: "Méthodes principales",
      furtherTitle: "Autres types de greffe",
      furtherText: "À côté de ces huit exemples, il existe encore bien d’autres types de greffe, par exemple la copulation, la greffe en incrustation, la greffe sous écorce, la greffe en selle, la greffe apicale, la greffe en pont ou l’écussonnage sous plusieurs formes.",
      more: "En savoir plus →",
      glossary: "Lexique de la greffe de A à Z",
      jump: "Lettres",
      letterGroup: "Termes en {letter}",
      emptyMethods: "Aucune méthode ne correspond à la recherche.",
      emptyGlossary: "Aucun terme ne correspond à la recherche.",
      close: "Fermer",
      modalLabel: "Greffe",
      difficulty: "Difficulté",
      season: "Meilleure phase",
      plants: "Plantes typiques",
      why: "À quoi ça sert ?",
      point: "Ce qui compte",
      pitfalls: "Erreurs fréquentes",
      tools: "Outils",
      steps: "Pas à pas",
      aftercare: "Soins",
      related: "Voir aussi",
      note: "Texte d’atelier. La reprise dépend de l’espèce, du moment, de la coupe et de la propreté.",
      noMatch: "Il n’y a pas d’entrée propre pour cela. Ces principes valent pour presque toute greffe.",
      source: "Source",
      levels: { easy: "Facile", medium: "Moyenne", demanding: "Exigeant" },
    },
    lexicon: {
      eyebrow: "Termes",
      title: "Lexique de botanique",
      lead: "Cherchez un terme ou parcourez de A à Z. Les explications suivent le cladogramme : ascendance, noms, greffe et la plante elle-même.",
      searchLabel: "Chercher un terme",
      searchPlaceholder: "Chercher un terme botanique …",
      searchButton: "Chercher",
      directory: "Répertoire de A à Z",
      jump: "Lettres",
      openDetails: "En détail",
      expand: "Afficher la note courte",
      collapse: "Masquer la note courte",
      close: "Fermer",
      modalLabel: "Explication du terme",
      loading: "L’explication est en cours de préparation …",
      analyzing: "L’analyse botanique est en cours …",
      error: "L’analyse botanique a échoué. Aucun texte de remplacement n’est affiché.",
      noKey: "Cette explication exige un modèle de langage. Aucune clé d’API n’est définie (DEEPSEEK_API_KEY ou OPENAI_API_KEY).",
      sourceLexicon: "Du lexique",
      sourceModel: "Modèle de langage",
      imageLabel: "Illustration",
      note: "Repère simplifié pour le cladogramme, pas un guide de culture.",
      letterGroup: "Termes commençant par {letter}",
      sections: {
        definition: "Explication",
        context: "Origine, fonction, contexte",
        meaning: "Sens et origine",
        placement: "Place botanique",
        examples: "Exemples",
        related: "Termes liés",
      },
      dossier: {
        profile: "Fiche",
        summary: "Résumé",
        family: "Famille",
        accepted: "Espèces acceptées",
        distribution: "Répartition",
        size: "Port",
        species: "Espèces de A à Z",
        filter: "Filtrer les espèces",
        empty: "Aucun nom d’espèce ne correspond au filtre.",
        sources: "Sources",
        gallery: "Autres images",
      },
      groups: [
        {
          title: "Clades",
          entries: [
            { term: "Clade", text: "Une communauté de descendance : un ancêtre et tous les descendants qui en sont issus." },
            { term: "Cladogramme", text: "Un dessin ramifié de ces communautés. Dans exotimap, la base est en bas et le présent en haut. Sur le globe, la base est au pôle Sud." },
            { term: "Groupe frère", text: "Deux lignées qui se séparent à la même fourche. Elles sont plus proches l’une de l’autre que des branches voisines." },
            { term: "Rameau", text: "Un tronçon entre deux nœuds. Les rameaux que l’on peut replier rassemblent les espèces qui se trouvent au-delà." },
          ],
        },
        {
          title: "Taxonomie",
          entries: [
            { term: "Taxon", text: "Une unité nommée de la classification, par exemple une famille, un genre ou une espèce." },
            { term: "Rang", text: "Le niveau d’un taxon. Dans ce cladogramme, les rangs vont des plantes terrestres jusqu’à l’espèce." },
            { term: "Nom scientifique", text: "Le nom en deux parties d’une espèce, comme Eugenia uniflora. Le genre et l’espèce sont en italique." },
            { term: "Synonyme", text: "Un nom plus ancien ou alternatif pour le même taxon. La recherche trouve aussi les synonymes." },
            { term: "Darwin Core", text: "Un ensemble très utilisé de champs taxonomiques : nom scientifique, auteur, statut et un identifiant." },
          ],
        },
        {
          title: "Greffe",
          entries: [
            { term: "Greffe", text: "Réunir un greffon et un porte-greffe pour qu’ils poussent comme une seule plante." },
            { term: "Porte-greffe", text: "La partie racinée. Elle porte le greffon et influence le port et le lieu." },
            { term: "Greffon", text: "La pousse de la variété dont on veut récolter les fruits." },
            { term: "Compatibilité", text: "La fiabilité avec laquelle deux plantes poussent ensemble. Les notes du cladogramme sont des exemples locaux, pas un guide de culture." },
          ],
        },
        {
          title: "Fruit et plante",
          entries: [
            { term: "Fruit", text: "La structure qui, après la fleur, entoure les graines. Chez beaucoup de myrtacées, c’est une baie." },
            { term: "Graine", text: "Le départ de la génération suivante, pourvu de tissu nutritif par la plante mère." },
            { term: "Origine", text: "La région où une lignée pousse à l’état sauvage. Beaucoup de myrtacées viennent des tropiques." },
            { term: "Port", text: "La forme de la plante : arbre ou arbuste, persistant ou caduc." },
          ],
        },
      ],
    },
    shortcuts: { ...base.shortcuts, embryophyta: "Plantes terrestres", myrteae: "Tribu Myrteae" },
    cladogram: {
      back: "Retour à l’accueil",
      backShort: "Accueil",
      title: "Cladogramme",
      range: "Plantes terrestres jusqu’aux Myrtaceae",
      zoomOut: "Réduire",
      zoomIn: "Agrandir",
      reset: "Réinitialiser la vue",
      globe: "Globe",
      tree: "Vue en arbre",
      viewMode: "Vue",
      globeLabel: "Globe cladistique rotatif. La base est au pôle sud, les espèces plus au nord. Glissez pour tourner, molette ou deux doigts pour zoomer.",
      searchLabel: "Chercher un taxon",
      searchPlaceholder: "Chercher une famille, un genre ou une espèce …",
      noHit: "Aucun résultat dans ce cladogramme d’exemple.",
      searchButton: "Chercher",
      graftOnly: "Seulement les espèces avec des notes de greffe",
      svgLabel: "Cladogramme interactif. La base est en bas, le présent en haut. Faites glisser pour déplacer, molette ou deux doigts pour zoomer.",
      cancel: "Annuler",
      skip: "Passer",
      baseTitle: "Base des plantes terrestres",
      baseText: "En bas l’origine, il y a environ 475 millions d’années ; en haut le présent. Faites glisser, zoomez ou touchez un nom. « Chercher » parcourt le chemin vers le haut comme une rue verte.",
      today: "Aujourd’hui",
      species: "+{n} espèces",
      groups: "+{n} rameaux",
    },
    panel: {
      close: "Fermer",
      collapse: "Replier le rameau",
      expand: "Déplier le rameau",
      tabs: "Données du taxon",
      overview: "Aperçu",
      graft: "Greffe",
      speciesOne: "{n} espèce dans ce clade",
      speciesMany: "{n} espèces dans ce clade",
      names: "Noms communs",
      synonyms: "Synonymes",
      origin: "Origine",
      growth: "Port",
      cold: "Tolérance au froid",
      fruit: "Fruit et graine",
      living: "Groupe vivant",
      age: "il y a environ {n} millions d’années",
      empty: "Aucune autre indication n’est encore enregistrée pour ce nœud.",
      dwcTitle: "Métadonnées taxonomiques (Darwin Core)",
      dwcName: "Nom scientifique",
      dwcAuthor: "Auteur",
      dwcStatus: "Statut",
      dwcAccepted: "Nom accepté",
      dwcId: "Identifiant de référence",
      dwcCode: "Code de nomenclature",
      accepted: "Accepté",
      synonym: "Synonyme",
      rootstocks: "Porte-greffes adaptés (greffon sur …)",
      noRootstock: "Aucun porte-greffe direct dans le modèle.",
      scions: "Utilisé comme porte-greffe pour …",
      noScion: "Aucun greffon ne pointe vers ce nœud.",
      relatives: "Proches parents (candidats de clade)",
      noRelatives: "Pas d’autres frères sans note de greffe directe. De nouveaux partenaires d’essai peuvent être ajoutés aux données.",
      disclaimer: "Cladogramme d’exemple simplifié. Les notes de greffe sont des exemples locaux, pas un conseil de culture.",
    },
    ranks: { domain: "Domaine", kingdom: "Règne", phylum: "Embranchement", class: "Classe", order: "Ordre", family: "Famille", subfamily: "Sous-famille", tribe: "Tribu", subtribe: "Sous-tribu", genus: "Genre", subgenus: "Sous-genre", section: "Section", clade: "Clade", species: "Espèce" },
    graftStatus: { proven: "éprouvé", experimental: "essai", incompatible: "incompatible" },
    vigor: { dwarfing: "vigueur faible", neutral: "vigueur neutre", vigorous: "vigueur forte" },
    legal: {
      kicker: "Mentions",
      impressumTitle: "Mentions légales",
      privacyTitle: "Confidentialité",
      updated: "État : décembre 2026 · Exoteninsel / exotimap",
      impressum: [
        { kind: "p", text: "Obligations d’information selon le § 5 de la loi allemande sur les services numériques (DDG) pour le service numérique exotimap (exotimap.com)." },
        { kind: "h2", text: "Fournisseur du service" },
        { kind: "p", text: `Nom / raison : ${provider.name}` },
        { kind: "p", text: `Personne habilitée à représenter : ${provider.person}` },
        { kind: "p", text: `Adresse complète (pas de boîte postale) : ${provider.street}, ${provider.city}, ${provider.country}` },
        { kind: "h2", text: "Contact" },
        { kind: "p", text: `E-mail : ${provider.email1}. E-mail : ${provider.email2}. Téléphone : écrivez-nous d’abord par e-mail ; nous répondons rapidement et, sur demande, indiquons un numéro pour la communication directe. Site : ${provider.site}` },
        { kind: "h2", text: "Numéro d’identification TVA" },
        { kind: "p", text: `Numéro fiscal : ${provider.tax}. Numéro d’identification TVA selon le § 27a de la loi allemande sur la TVA (UStG) : ${provider.vat}` },
        { kind: "h2", text: "Responsable du contenu selon le § 18, al. 2, MStV" },
        { kind: "p", text: `${provider.person}, ${provider.street}, ${provider.city}, ${provider.country}` },
        { kind: "h2", text: "Règlement des litiges dans l’UE / litiges de consommation" },
        { kind: "p", text: "La plateforme européenne de règlement en ligne des litiges a été arrêtée le 20 juillet 2025. Notre adresse e-mail figure ci-dessus." },
        { kind: "p", text: `Nous sommes disposés à participer à une procédure extrajudiciaire de conciliation. Organisme compétent : ${provider.dispute}.` },
        { kind: "h2", text: "Responsabilité pour les contenus" },
        { kind: "p", text: "En tant que fournisseur de services, nous sommes responsables, selon le § 7, al. 1, DDG, de nos propres contenus sur ces pages conformément aux lois générales. Selon les §§ 8 à 10 DDG, nous ne sommes pas tenus de surveiller les informations de tiers transmises ou stockées ni de rechercher des circonstances indiquant une activité illicite. Les obligations de retrait ou de blocage selon les lois générales demeurent." },
        { kind: "h2", text: "Responsabilité pour les liens" },
        { kind: "p", text: "Notre offre contient des liens vers des sites externes de tiers dont nous ne maîtrisons pas le contenu. Nous ne pouvons donc pas répondre de ces contenus étrangers. Le fournisseur ou l’exploitant concerné est toujours responsable du contenu des pages liées." },
      ],
      privacy: [
        { kind: "p", text: "La protection de vos données personnelles nous importe. Cette déclaration vous informe, selon les articles 13 et 14 du RGPD, du traitement des données personnelles lors de l’utilisation du site exotimap.com." },
        { kind: "h2", text: "1. Responsable" },
        { kind: "p", text: `${provider.name}, ${provider.person}, ${provider.street}, ${provider.city}, ${provider.country}. E-mail : ${provider.email1}. E-mail : ${provider.email2}. Téléphone : écrivez-nous d’abord par e-mail ; nous répondons rapidement et, sur demande, indiquons un numéro pour la communication directe. Site : ${provider.site}` },
        { kind: "p", text: `Numéro fiscal : ${provider.tax}. Numéro d’identification TVA selon le § 27a de la loi allemande sur la TVA (UStG) : ${provider.vat}.` },
        { kind: "p", text: `Responsable du contenu selon le § 18, al. 2, MStV : ${provider.person}, ${provider.street}, ${provider.city}, ${provider.country}.` },
        { kind: "h2", text: "2. Données que nous traitons" },
        { kind: "p", text: "exotimap.com est une offre d’information statique avec un cladogramme affiché dans le navigateur. Il n’y a pas de compte, pas de connexion, pas de formulaire de contact, pas de base de visiteurs, pas de paiement ni d’abonnement, pas de scanner d’images par IA, pas de demande de localisation et pas d’analyse des boutiques d’applications." },
        { kind: "p", text: "Lors de l’appel des pages, des données de connexion techniquement nécessaires peuvent apparaître :" },
        { kind: "list", items: ["adresse IP,", "date et heure de l’accès,", "adresse consultée (URL),", "type de navigateur et système d’exploitation (user agent),", "référent, si le navigateur le transmet."] },
        { kind: "p", text: "Le site ne dépose pas de cookies de suivi et ne constitue pas de profil de visiteur. La langue est enregistrée seulement localement dans le navigateur (localStorage) et ne nous est pas transmise." },
        { kind: "p", text: "La recherche du lexique transmet le terme saisi et la langue choisie au serveur de ce site afin de préparer une explication. Si un accès au modèle de langage DeepSeek y est configuré, le terme et la langue sont transmis à DeepSeek. Sans cet accès, la réponse reste sur le serveur et provient du lexique local. Pour une illustration, un extrait et le classement, le terme peut aussi être envoyé à l’interface Wikipédia de la Wikimedia Foundation. Un nom scientifique peut en outre être envoyé à l’interface taxonomique du GBIF et, lorsqu’elle est joignable, à Plants of the World Online (Kew). La recherche ne sert pas à constituer un profil de visiteur." },
        { kind: "h2", text: "3. Finalités et bases juridiques" },
        { kind: "list", items: ["Mise à disposition de la page demandée et de ses contenus : article 6, paragraphe 1, point f), du RGPD (intérêt légitime à une offre d’information accessible).", "Réponse à une recherche du lexique (terme et langue) : article 6, paragraphe 1, point f), du RGPD (explication botanique compréhensible). Si un modèle de langage est configuré, la demande lui est transmise.", "Sécurité d’exploitation, analyse des erreurs et prévention des abus à partir des journaux du serveur : article 6, paragraphe 1, point f), du RGPD."] },
        { kind: "h2", text: "4. Journaux du serveur et hébergement (Vercel)" },
        { kind: "p", text: `Le site exotimap.com est hébergé chez Vercel Inc. (régions États-Unis/UE selon la configuration). Des données d’accès (par exemple adresse IP, moment, URL, user agent) peuvent être traitées dans les journaux du serveur. Le traitement repose sur l’article 6, paragraphe 1, point f), du RGPD (exploitation sûre et efficace). Un contrat de sous-traitance existe avec Vercel ; pour les transferts vers des pays tiers, nous nous appuyons sur des garanties appropriées (notamment les clauses contractuelles types selon l’article 46 du RGPD). Plus d’informations : ${provider.vercel}.` },
        { kind: "p", text: "Ces journaux ne sont pas transmis à des fins publicitaires ni à des services d’analyse des boutiques d’applications. Aucun compte, aucune donnée de paiement, de localisation ou image téléversée n’est traité, car exotimap.com n’offre pas ces fonctions." },
        { kind: "h2", text: "5. Durée de conservation" },
        { kind: "p", text: "Les journaux du serveur ne sont conservés que le temps nécessaire à l’exploitation sûre, à l’analyse des erreurs et à la prévention des abus, puis effacés ou anonymisés, sauf obligation légale plus longue. Comme aucun compte n’est tenu, il n’existe pas d’autres données de compte à effacer." },
        { kind: "h2", text: "6. Droits des personnes" },
        { kind: "p", text: "Vous disposez notamment des droits suivants à l’égard du responsable :" },
        { kind: "list", items: ["accès (article 15 du RGPD) aux données vous concernant,", "rectification (article 16 du RGPD),", "effacement (article 17 du RGPD),", "limitation du traitement (article 18 du RGPD),", "portabilité (article 20 du RGPD),", "opposition aux traitements fondés sur l’article 6, paragraphe 1, point f), du RGPD (article 21 du RGPD),", "retrait des consentements pour l’avenir (article 7, paragraphe 3, du RGPD), lorsqu’un consentement a été recueilli."] },
        { kind: "p", text: `Un message informel à ${provider.email1} suffit pour exercer vos droits.` },
        { kind: "p", text: `Droit de réclamation : vous pouvez vous adresser à une autorité de contrôle, en particulier dans l’État membre de votre résidence habituelle, de votre lieu de travail ou du lieu de la violation alléguée. Pour la Saxe, le délégué saxon à la protection des données est notamment compétent (${provider.authority}).` },
        { kind: "h2", text: "7. État" },
        { kind: "p", text: "Décembre 2026 · Exoteninsel / exotimap" },
      ],
    },
  };
}

function it(): Dictionary {
  const base = en();
  return {
    ...base,
    language: "Lingua",
    theme: "Aspetto",
    light: "Chiaro",
    dark: "Scuro",
    nav: { main: "Principale", home: "Inizio", cladogram: "Cladogramma", legal: "Note legali", impressum: "Note legali", privacy: "Privacy", skip: "Vai al contenuto" },
    footer: { about: `Sito informativo di Exoteninsel, ${provider.person}, ${provider.street}, ${provider.city}, ${provider.country}.`, sister: "Progetto gemello per scoprire e mappare le piante:" },
    home: {
      eyebrow: "Piante terrestri · Myrtaceae · Tempo",
      compass: "Atlante Botanico",
      headline: "Il Tuo Atlante Botanico",
      title: "Dal primo passo sulla terraferma fino alla famiglia delle mirtacee (Myrtaceae).",
      lead1: "Un clade è una comunità di discendenza: un antenato e tutti gli esseri che ne derivano. Nel cladogramma quell’antenato sta in una biforcazione. Tutto ciò che sta sopra appartiene allo stesso insieme.",
      lead2: "La vista parte dalle piante terrestri e sale fino alle mirtacee. Vi si trovano, tra le altre, Eugenia, Plinia, Myrciaria, Psidium, Campomanesia e Syzygium. Trascinate la superficie per spostarla. Con la rotella, due dita o i tasti + e − ingrandite e rimpicciolite.",
      open: "Apri il cladogramma",
      stepsTitle: "Tre passi nella figura",
      stepsLead: "Il cladogramma è un estratto per imparare, non una sistematica completa. L’asse del tempo va dalla base, in basso, verso il presente, in alto.",
      cards: [
        { title: "Origine nelle piante terrestri", text: "La base, in basso, sono le piante terrestri. Da quell’origine comune le linee salgono verso il presente." },
        { title: "Leggere le ramificazioni", text: "Ogni biforcazione separa due linee con un antenato comune. Ingrandite per leggere famiglie e generi dentro i gruppi più ampi." },
        { title: "Vedere la parentela", text: "Più due rami sono vicini a una biforcazione comune, più sono imparentati. Nelle mirtacee, Eugenia, Plinia, Myrciaria, Psidium, Campomanesia e Syzygium stanno l’una accanto all’altra." },
      ],
      tiles: {
        cladogramLead: "Clado",
        cladogramAccent: "Gramma",
        cladogramText: "Dalle piante terrestri alle mirtacee.",
        lexiconLead: "Botanica ",
        lexiconAccent: "Lessico",
        lexiconText: "Cladi, tassonomia e innesto.",
        graftLead: "Innesto delle ",
        graftAccent: "Piante",
        graftText: "Tecniche e istruzioni",
        sisterLead: "Flora",
        sisterAccent: "Spotter",
        sisterText: "Scoprire e mappare le piante.",
      },
      heroLabel: "Cladogramma stilizzato dalle piante terrestri alle mirtacee",
      past: "PASSATO",
      today: "OGGI",
      land: "Piante terrestri",
      moss: "Muschi",
      vascular: "Piante vascolari",
      ferns: "Felci",
      seeds: "Piante con seme",
      gymno: "Gimnosperme",
    },
    meta: { home: "exotimap — cladogramma delle piante terrestri e delle mirtacee", cladogram: "Cladogramma — exotimap", lexicon: "Lessico — exotimap", grafting: "Innesto — exotimap", impressum: "Note legali — exotimap", privacy: "Privacy — exotimap" },
    grafting: {
      eyebrow: "Officina",
      title: "Innestare le piante",
      lead: "Tecniche e istruzioni. La ricerca filtra i metodi e il glossario. Una ricerca libera apre la spiegazione con passi, attrezzi e cure.",
      searchLabel: "Cercare un innesto",
      searchPlaceholder: "Cercare un metodo o un termine …",
      searchButton: "Cerca",
      methods: "Metodi principali",
      furtherTitle: "Altri tipi di innesto",
      furtherText: "Oltre a questi otto esempi esistono ancora parecchi altri tipi di innesto, per esempio la copulazione, l’innesto a spacco laterale, l’innesto a corona, l’innesto a sella, l’innesto apicale, l’innesto a ponte o l’innesto a gemma in varie forme.",
      more: "Scopri di più →",
      glossary: "Lessico dell’innesto dalla A alla Z",
      jump: "Lettere",
      letterGroup: "Termini con {letter}",
      emptyMethods: "Nessun metodo corrisponde alla ricerca.",
      emptyGlossary: "Nessun termine corrisponde alla ricerca.",
      close: "Chiudi",
      modalLabel: "Innesto",
      difficulty: "Difficoltà",
      season: "Fase migliore",
      plants: "Piante tipiche",
      why: "A che serve?",
      point: "Quello che conta",
      pitfalls: "Errori frequenti",
      tools: "Attrezzi",
      steps: "Passo dopo passo",
      aftercare: "Cure",
      related: "Vedi anche",
      note: "Testo da officina. Se l’unione attecchisce, dipende dalla specie, dal momento, dal taglio e dalla pulizia.",
      noMatch: "Non c’è una voce propria per questo. Questi principi valgono per quasi ogni innesto.",
      source: "Fonte",
      levels: { easy: "Facile", medium: "Media", demanding: "Impegnativo" },
    },
    lexicon: {
      eyebrow: "Termini",
      title: "Lessico di botanica",
      lead: "Cerca un termine o scorri dalla A alla Z. Le spiegazioni seguono il cladogramma: discendenza, nomi, innesto e la pianta stessa.",
      searchLabel: "Cercare un termine",
      searchPlaceholder: "Cercare un termine botanico …",
      searchButton: "Cerca",
      directory: "Elenco dalla A alla Z",
      jump: "Lettere",
      openDetails: "Nel dettaglio",
      expand: "Mostra la nota breve",
      collapse: "Nascondi la nota breve",
      close: "Chiudi",
      modalLabel: "Spiegazione del termine",
      loading: "La spiegazione è in preparazione …",
      analyzing: "L’analisi botanica è in corso …",
      error: "L’analisi botanica non è riuscita. Non viene mostrato un testo sostitutivo.",
      noKey: "Questa spiegazione richiede un modello linguistico. Non è impostata una chiave API (DEEPSEEK_API_KEY o OPENAI_API_KEY).",
      sourceLexicon: "Dal lessico",
      sourceModel: "Modello linguistico",
      imageLabel: "Illustrazione",
      note: "Nota semplificata per il cladogramma, non una guida di coltivazione.",
      letterGroup: "Termini con {letter}",
      sections: {
        definition: "Spiegazione",
        context: "Origine, funzione, contesto",
        meaning: "Significato e origine",
        placement: "Inquadramento botanico",
        examples: "Esempi",
        related: "Termini correlati",
      },
      dossier: {
        profile: "Scheda",
        summary: "Sintesi",
        family: "Famiglia",
        accepted: "Specie accettate",
        distribution: "Distribuzione",
        size: "Portamento",
        species: "Specie dalla A alla Z",
        filter: "Filtra le specie",
        empty: "Nessun nome di specie corrisponde al filtro.",
        sources: "Fonti",
        gallery: "Altre immagini",
      },
      groups: [
        {
          title: "Cladi",
          entries: [
            { term: "Clade", text: "Una comunità di discendenza: un antenato e tutti i discendenti che ne derivano." },
            { term: "Cladogramma", text: "Un disegno ramificato di queste comunità. In exotimap la base sta in basso e il presente in alto. Sul globo la base è al polo sud." },
            { term: "Gruppo fratello", text: "Due linee che si separano nella stessa biforcazione. Sono più affini tra loro che con i rami accanto." },
            { term: "Ramo", text: "Un tratto tra due nodi. I rami che si possono chiudere raccolgono le specie che stanno oltre." },
          ],
        },
        {
          title: "Tassonomia",
          entries: [
            { term: "Taxon", text: "Un’unità nominata della sistematica, per esempio una famiglia, un genere o una specie." },
            { term: "Rango", text: "Il livello di un taxon. In questo cladogramma i ranghi vanno dalle piante terrestri fino alla specie." },
            { term: "Nome scientifico", text: "Il nome in due parti di una specie, come Eugenia uniflora. Genere e specie sono in corsivo." },
            { term: "Sinonimo", text: "Un nome più antico o alternativo per lo stesso taxon. La ricerca trova anche i sinonimi." },
            { term: "Darwin Core", text: "Un insieme molto usato di campi tassonomici: nome scientifico, autore, stato e un identificatore." },
          ],
        },
        {
          title: "Innesto",
          entries: [
            { term: "Innesto", text: "Unire una marza a un portainnesto perché crescano come un’unica pianta." },
            { term: "Portainnesto", text: "La parte radicata. Sostiene la marza e influisce sul portamento e sul luogo." },
            { term: "Marza", text: "Il germoglio della varietà di cui si vogliono raccogliere i frutti." },
            { term: "Compatibilità", text: "Quanto due piante crescono insieme in modo affidabile. Le note del cladogramma sono esempi locali, non una guida di coltivazione." },
          ],
        },
        {
          title: "Frutto e pianta",
          entries: [
            { term: "Frutto", text: "La struttura che, dopo il fiore, avvolge i semi. In molte mirtacee è una bacca." },
            { term: "Seme", text: "L’inizio della generazione successiva, provvisto di tessuto nutritivo dalla pianta madre." },
            { term: "Origine", text: "La regione in cui una linea cresce spontanea. Molte mirtacee vengono dai tropici." },
            { term: "Portamento", text: "La forma della pianta: albero o arbusto, sempreverde o decidua." },
          ],
        },
      ],
    },
    shortcuts: { ...base.shortcuts, embryophyta: "Piante terrestri", myrteae: "Tribù Myrteae" },
    cladogram: {
      back: "Torna alla pagina iniziale",
      backShort: "Inizio",
      title: "Cladogramma",
      range: "Piante terrestri fino a Myrtaceae",
      zoomOut: "Riduci",
      zoomIn: "Ingrandisci",
      reset: "Reimposta la vista",
      globe: "Globo",
      tree: "Vista ad albero",
      viewMode: "Vista",
      globeLabel: "Globo cladistico ruotabile. La base è al polo sud, le specie più a nord. Trascinate per ruotare, rotella o due dita per lo zoom.",
      searchLabel: "Cerca un taxon",
      searchPlaceholder: "Cerca famiglia, genere o specie …",
      noHit: "Nessun risultato in questo cladogramma di esempio.",
      searchButton: "Cerca ora",
      graftOnly: "Solo specie con dati di innesto",
      svgLabel: "Cladogramma interattivo. La base è in basso, il presente in alto. Trascinate per spostare, rotella o due dita per lo zoom.",
      cancel: "Annulla",
      skip: "Salta",
      baseTitle: "Base delle piante terrestri",
      baseText: "In basso l’origine, circa 475 milioni di anni fa; in alto il presente. Trascinate, ingrandite o toccate un nome. «Cerca ora» percorre il cammino verso l’alto come una strada verde.",
      today: "Oggi",
      species: "+{n} specie",
      groups: "+{n} rami",
    },
    panel: {
      close: "Chiudi",
      collapse: "Chiudi il ramo",
      expand: "Apri il ramo",
      tabs: "Dati del taxon",
      overview: "Panoramica",
      graft: "Innesto",
      speciesOne: "{n} specie in questo clade",
      speciesMany: "{n} specie in questo clade",
      names: "Nomi comuni",
      synonyms: "Sinonimi",
      origin: "Origine",
      growth: "Portamento",
      cold: "Tolleranza al freddo",
      fruit: "Frutto e seme",
      living: "Gruppo vivente",
      age: "circa {n} milioni di anni fa",
      empty: "Per questo nodo non sono ancora registrati altri dati.",
      dwcTitle: "Metadati tassonomici (Darwin Core)",
      dwcName: "Nome scientifico",
      dwcAuthor: "Autore",
      dwcStatus: "Stato",
      dwcAccepted: "Nome accettato",
      dwcId: "ID di riferimento",
      dwcCode: "Codice di nomenclatura",
      accepted: "Accettato",
      synonym: "Sinonimo",
      rootstocks: "Portainnesti adatti (marza su …)",
      noRootstock: "Nessun portainnesto diretto nel modello.",
      scions: "Usato come portainnesto per …",
      noScion: "Nessuna marza punta a questo nodo.",
      relatives: "Parenti stretti (candidati di clade)",
      noRelatives: "Non ci sono altri fratelli senza una nota diretta di innesto. Nuovi partner di prova si possono aggiungere ai dati.",
      disclaimer: "Cladogramma di esempio semplificato. Le note di innesto sono esempi locali, non una guida di coltivazione.",
    },
    ranks: { domain: "Dominio", kingdom: "Regno", phylum: "Phylum", class: "Classe", order: "Ordine", family: "Famiglia", subfamily: "Sottofamiglia", tribe: "Tribù", subtribe: "Sottotribù", genus: "Genere", subgenus: "Sottogenere", section: "Sezione", clade: "Clade", species: "Specie" },
    graftStatus: { proven: "collaudato", experimental: "prova", incompatible: "incompatibile" },
    vigor: { dwarfing: "vigore debole", neutral: "vigore neutro", vigorous: "vigore forte" },
    legal: {
      kicker: "Note legali",
      impressumTitle: "Note legali",
      privacyTitle: "Privacy",
      updated: "Stato: dicembre 2026 · Exoteninsel / exotimap",
      impressum: [
        { kind: "p", text: "Obblighi informativi ai sensi del § 5 della legge tedesca sui servizi digitali (DDG) per il servizio digitale exotimap (exotimap.com)." },
        { kind: "h2", text: "Prestatore del servizio" },
        { kind: "p", text: `Nome / ditta: ${provider.name}` },
        { kind: "p", text: `Persona con potere di rappresentanza: ${provider.person}` },
        { kind: "p", text: `Indirizzo completo (senza casella postale): ${provider.street}, ${provider.city}, ${provider.country}` },
        { kind: "h2", text: "Contatto" },
        { kind: "p", text: `E-mail: ${provider.email1}. E-mail: ${provider.email2}. Telefono: scriveteci prima per e-mail; rispondiamo in tempi brevi e, su richiesta, indichiamo un numero per la comunicazione diretta. Sito: ${provider.site}` },
        { kind: "h2", text: "Partita IVA" },
        { kind: "p", text: `Numero fiscale: ${provider.tax}. Partita IVA ai sensi del § 27a della legge tedesca sull’IVA (UStG): ${provider.vat}` },
        { kind: "h2", text: "Responsabile dei contenuti ai sensi del § 18, comma 2, MStV" },
        { kind: "p", text: `${provider.person}, ${provider.street}, ${provider.city}, ${provider.country}` },
        { kind: "h2", text: "Risoluzione delle controversie UE / controversie dei consumatori" },
        { kind: "p", text: "La piattaforma europea di risoluzione delle controversie online è stata chiusa il 20 luglio 2025. Il nostro indirizzo e-mail è indicato sopra." },
        { kind: "p", text: `Siamo disponibili a partecipare a un procedimento extragiudiziale di conciliazione. Organismo competente: ${provider.dispute}.` },
        { kind: "h2", text: "Responsabilità per i contenuti" },
        { kind: "p", text: "Come prestatori del servizio siamo responsabili, ai sensi del § 7, comma 1, DDG, dei contenuti propri di queste pagine secondo le leggi generali. Ai sensi dei §§ 8-10 DDG non siamo obbligati a sorvegliare informazioni di terzi trasmesse o memorizzate né a ricercare circostanze che indichino un’attività illecita. Restano fermi gli obblighi di rimozione o blocco secondo le leggi generali." },
        { kind: "h2", text: "Responsabilità per i link" },
        { kind: "p", text: "La nostra offerta contiene link a siti esterni di terzi sul cui contenuto non abbiamo influenza. Per questo non possiamo rispondere di quei contenuti altrui. Il rispettivo fornitore o gestore è sempre responsabile del contenuto delle pagine collegate." },
      ],
      privacy: [
        { kind: "p", text: "La protezione dei vostri dati personali ci sta a cuore. Con questa informativa vi informiamo, ai sensi degli articoli 13 e 14 del GDPR, sul trattamento dei dati personali nell’uso del sito exotimap.com." },
        { kind: "h2", text: "1. Titolare" },
        { kind: "p", text: `${provider.name}, ${provider.person}, ${provider.street}, ${provider.city}, ${provider.country}. E-mail: ${provider.email1}. E-mail: ${provider.email2}. Telefono: scriveteci prima per e-mail; rispondiamo in tempi brevi e, su richiesta, indichiamo un numero per la comunicazione diretta. Sito: ${provider.site}` },
        { kind: "p", text: `Numero fiscale: ${provider.tax}. Partita IVA ai sensi del § 27a della legge tedesca sull’IVA (UStG): ${provider.vat}.` },
        { kind: "p", text: `Responsabile dei contenuti ai sensi del § 18, comma 2, MStV: ${provider.person}, ${provider.street}, ${provider.city}, ${provider.country}.` },
        { kind: "h2", text: "2. Quali dati trattiamo" },
        { kind: "p", text: "exotimap.com è un’offerta informativa statica con un cladogramma disegnato nel browser. Non ci sono account, accesso, moduli di contatto, un nostro database di visitatori, pagamenti o abbonamenti, scanner di immagini con IA, richiesta di posizione né analisi degli store." },
        { kind: "p", text: "All’apertura delle pagine possono sorgere dati di connessione tecnicamente necessari:" },
        { kind: "list", items: ["indirizzo IP,", "data e ora dell’accesso,", "indirizzo richiesto (URL),", "tipo di browser e sistema operativo (user agent),", "referrer, se il browser lo invia."] },
        { kind: "p", text: "Il sito non imposta cookie di tracciamento e non crea un profilo del visitatore. La lingua è salvata solo in locale nel browser (localStorage) e non ci viene inviata." },
        { kind: "p", text: "La ricerca nel lessico invia il termine inserito e la lingua scelta al server di questo sito per preparare una spiegazione. Se è configurato l’accesso al modello linguistico DeepSeek, termine e lingua vengono inoltrati a DeepSeek. Senza tale accesso la risposta resta sul server e proviene dal lessico locale. Per un’illustrazione, un estratto e l’inquadramento, il termine può essere inviato anche all’interfaccia Wikipedia della Wikimedia Foundation. Un nome scientifico può inoltre essere inviato all’interfaccia tassonomica di GBIF e, se raggiungibile, a Plants of the World Online (Kew). Dalla ricerca non viene creato un profilo del visitatore." },
        { kind: "h2", text: "3. Finalità e basi giuridiche" },
        { kind: "list", items: ["Messa a disposizione della pagina richiesta e dei contenuti: articolo 6, paragrafo 1, lettera f), del GDPR (interesse legittimo a un’offerta informativa raggiungibile).", "Risposta a una ricerca nel lessico (termine e lingua): articolo 6, paragrafo 1, lettera f), del GDPR (spiegazione botanica comprensibile). Se è configurato un modello linguistico, la richiesta viene inoltrata a quel fornitore.", "Sicurezza del funzionamento, analisi degli errori e prevenzione degli abusi sulla base dei log del server: articolo 6, paragrafo 1, lettera f), del GDPR."] },
        { kind: "h2", text: "4. Log del server e hosting (Vercel)" },
        { kind: "p", text: `Il sito exotimap.com è ospitato da Vercel Inc. (regioni USA/UE secondo la configurazione). Dati di accesso (per esempio indirizzo IP, momento, URL, user agent) possono essere trattati nei log del server. Il trattamento si basa sull’articolo 6, paragrafo 1, lettera f), del GDPR (funzionamento sicuro ed efficiente). Con Vercel esiste un contratto di responsabile del trattamento; per i trasferimenti verso paesi terzi ci basiamo su garanzie adeguate (in particolare le clausole contrattuali tipo ai sensi dell’articolo 46 del GDPR). Ulteriori informazioni: ${provider.vercel}.` },
        { kind: "p", text: "Questi log non sono ceduti per pubblicità né a servizi di analisi degli store. Non sono trattati account, dati di pagamento, dati di posizione o immagini caricate, perché exotimap.com non offre queste funzioni." },
        { kind: "h2", text: "5. Periodo di conservazione" },
        { kind: "p", text: "I log del server sono conservati solo per il tempo necessario al funzionamento sicuro, all’analisi degli errori e alla prevenzione degli abusi e poi cancellati o anonimizzati, salvo un obbligo di legge più lungo. Poiché non teniamo account, non vi sono altri dati di account da cancellare." },
        { kind: "h2", text: "6. Diritti degli interessati" },
        { kind: "p", text: "Nei confronti del titolare avete in particolare i seguenti diritti:" },
        { kind: "list", items: ["accesso (articolo 15 del GDPR) ai dati che vi riguardano,", "rettifica (articolo 16 del GDPR),", "cancellazione (articolo 17 del GDPR),", "limitazione del trattamento (articolo 18 del GDPR),", "portabilità (articolo 20 del GDPR),", "opposizione ai trattamenti basati sull’articolo 6, paragrafo 1, lettera f), del GDPR (articolo 21 del GDPR),", "revoca dei consensi con effetto per il futuro (articolo 7, paragrafo 3, del GDPR), ove un consenso sia stato raccolto."] },
        { kind: "p", text: `Per esercitare i diritti basta un messaggio informale a ${provider.email1}.` },
        { kind: "p", text: `Diritto di reclamo: potete rivolgervi a un’autorità di controllo, in particolare nello Stato membro della vostra residenza abituale, del vostro luogo di lavoro o del luogo della presunta violazione. Per la Sassonia è competente, tra le altre, l’autorità sassone per la protezione dei dati (${provider.authority}).` },
        { kind: "h2", text: "7. Stato" },
        { kind: "p", text: "Dicembre 2026 · Exoteninsel / exotimap" },
      ],
    },
  };
}

export const dictionaries: Record<Locale, Dictionary> = {
  de: de(),
  en: en(),
  pt: pt(),
  es: es(),
  fr: fr(),
  it: it(),
};

export function fill(template: string, values: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ""));
}
