/**
 * Didaktisches Beispielkladogramm, lokal im Code.
 * Verzweigungen und Zeitmarken sind gerundet und unvollständig.
 * Sie ersetzen keine aktuelle Systematik.
 */
export type Clade = {
  id: string;
  name: string;
  common: string;
  rank: string;
  /** Millionen Jahre vor heute, gerundet. 0 = heute lebende Gruppe. */
  mya: number;
  summary: string;
  children?: Clade[];
};

export const LAND_PLANTS: Clade = {
  id: "embryophyta",
  name: "Embryophyta",
  common: "Landpflanzen",
  rank: "Klade",
  mya: 475,
  summary:
    "Hier beginnt die Ansicht: Pflanzen, die das Wasser verlassen und das Festland besiedelt haben.",
  children: [
    {
      id: "bryophyta",
      name: "Bryophyta",
      common: "Moose",
      rank: "Klade",
      mya: 430,
      summary:
        "Meist kleine Landpflanzen ohne echte Leitbündel. Sie zweigen früh von den Gefäßpflanzen ab.",
      children: [
        {
          id: "marchantia",
          name: "Marchantia",
          common: "Brunnenlebermoose",
          rank: "Gattung",
          mya: 0,
          summary: "Lebermoose feuchter Standorte. Die Gattung steht hier für diese Mooslinie.",
        },
        {
          id: "sphagnum",
          name: "Sphagnum",
          common: "Torfmoose",
          rank: "Gattung",
          mya: 0,
          summary: "Moose, die in Mooren mächtige Torfschichten bilden und viel Wasser speichern.",
        },
        {
          id: "anthoceros",
          name: "Anthoceros",
          common: "Hornmoose",
          rank: "Gattung",
          mya: 0,
          summary: "Eine kleine Mooslinie mit hornförmigen Sporenkapseln.",
        },
      ],
    },
    {
      id: "tracheophyta",
      name: "Tracheophyta",
      common: "Gefäßpflanzen",
      rank: "Klade",
      mya: 445,
      summary:
        "Pflanzen mit Leitgewebe für Wasser und Nährstoffe. Daraus gehen Bärlappe, Farne und Samenpflanzen hervor.",
      children: [
        {
          id: "lycopodiopsida",
          name: "Lycopodiopsida",
          common: "Bärlapppflanzen",
          rank: "Klasse",
          mya: 395,
          summary: "Eine alte Linie der Gefäßpflanzen mit kleinen, oft schuppenartigen Blättern.",
          children: [
            {
              id: "lycopodium",
              name: "Lycopodium",
              common: "Bärlappe",
              rank: "Gattung",
              mya: 0,
              summary: "Sporenpflanzen lichter Wälder und Heiden, kriechend oder aufrecht.",
            },
            {
              id: "selaginella",
              name: "Selaginella",
              common: "Moosfarne",
              rank: "Gattung",
              mya: 0,
              summary: "Zarte Bärlappverwandte. Trotz des deutschen Namens sind es keine Moose.",
            },
          ],
        },
        {
          id: "euphyllophyta",
          name: "Euphyllophyta",
          common: "Euphyllophyten",
          rank: "Klade",
          mya: 410,
          summary: "Gefäßpflanzen mit echten, oft größeren Blättern: Farne und Samenpflanzen.",
          children: [
            {
              id: "monilophyta",
              name: "Monilophyta",
              common: "Farne und Schachtelhalme",
              rank: "Klade",
              mya: 365,
              summary: "Sporenpflanzen mit gefiederten Wedeln oder gegliederten Sprossen.",
              children: [
                {
                  id: "equisetum",
                  name: "Equisetum",
                  common: "Schachtelhalme",
                  rank: "Gattung",
                  mya: 0,
                  summary: "Hohl gegliederte Sprosse. Heute nur noch eine Gattung, früher sehr formenreich.",
                },
                {
                  id: "polypodiidae",
                  name: "Polypodiidae",
                  common: "Echte Farne",
                  rank: "Unterklasse",
                  mya: 230,
                  summary: "Die artenreiche Gruppe der leptosporangiaten Farne.",
                  children: [
                    {
                      id: "pteridium",
                      name: "Pteridium",
                      common: "Adlerfarn",
                      rank: "Gattung",
                      mya: 0,
                      summary: "Weit verbreitete Farne mit großen, dreiteilig gegliederten Wedeln.",
                    },
                    {
                      id: "asplenium",
                      name: "Asplenium",
                      common: "Streifenfarne",
                      rank: "Gattung",
                      mya: 0,
                      summary: "Farne, die häufig in Mauerfugen und auf Fels wachsen.",
                    },
                  ],
                },
              ],
            },
            {
              id: "spermatophyta",
              name: "Spermatophyta",
              common: "Samenpflanzen",
              rank: "Klade",
              mya: 355,
              summary: "Pflanzen, die sich über Samen ausbreiten: Nacktsamer und Blütenpflanzen.",
              children: [
                {
                  id: "gymnospermae",
                  name: "Gymnospermae",
                  common: "Nacktsamer",
                  rank: "Klade",
                  mya: 305,
                  summary:
                    "Die Samenanlagen liegen nicht in einem Fruchtknoten. Dazu gehören Palmfarne, Ginkgo und Nadelbäume.",
                  children: [
                    {
                      id: "cycas",
                      name: "Cycas",
                      common: "Palmfarne",
                      rank: "Gattung",
                      mya: 0,
                      summary: "Holzige Nacktsamer mit einem Schopf großer Fiederblätter.",
                    },
                    {
                      id: "ginkgo",
                      name: "Ginkgo",
                      common: "Ginkgo",
                      rank: "Gattung",
                      mya: 0,
                      summary: "Heute nur noch Ginkgo biloba, der letzte Vertreter seiner Linie.",
                    },
                    {
                      id: "pinales",
                      name: "Pinales",
                      common: "Koniferen",
                      rank: "Ordnung",
                      mya: 170,
                      summary: "Zapfentragende Nadelbäume. In diesem Ausschnitt mit Kiefern und Araukarien.",
                      children: [
                        {
                          id: "pinus",
                          name: "Pinus",
                          common: "Kiefern",
                          rank: "Gattung",
                          mya: 0,
                          summary: "Nadelbäume mit Nadeln in Büscheln, weit verbreitet auf der Nordhalbkugel.",
                        },
                        {
                          id: "araucaria",
                          name: "Araucaria",
                          common: "Araukarien",
                          rank: "Gattung",
                          mya: 0,
                          summary: "Südliche Nadelbäume mit oft steifen, schuppenartigen Blättern.",
                        },
                      ],
                    },
                  ],
                },
                {
                  id: "angiospermae",
                  name: "Angiospermae",
                  common: "Bedecktsamer",
                  rank: "Klade",
                  mya: 160,
                  summary: "Blütenpflanzen, deren Samen in einem Fruchtblatt eingeschlossen sind.",
                  children: [
                    {
                      id: "monocotyledoneae",
                      name: "Monocotyledoneae",
                      common: "Einkeimblättrige",
                      rank: "Klade",
                      mya: 125,
                      summary: "Blütenpflanzen mit einem Keimblatt und oft parallelnervigen Blättern.",
                      children: [
                        {
                          id: "poaceae",
                          name: "Poaceae",
                          common: "Süßgräser",
                          rank: "Familie",
                          mya: 55,
                          summary: "Die Familie der Gräser, zu der auch Getreide wie Reis gehört.",
                          children: [
                            {
                              id: "oryza",
                              name: "Oryza",
                              common: "Reis",
                              rank: "Gattung",
                              mya: 0,
                              summary: "Gräser feuchter Anbaugebiete und ein Grundnahrungsmittel vieler Menschen.",
                            },
                          ],
                        },
                        {
                          id: "orchidaceae",
                          name: "Orchidaceae",
                          common: "Orchideen",
                          rank: "Familie",
                          mya: 70,
                          summary: "Eine der artenreichsten Pflanzenfamilien, mit oft komplex gebauten Blüten.",
                          children: [
                            {
                              id: "vanilla",
                              name: "Vanilla",
                              common: "Vanille",
                              rank: "Gattung",
                              mya: 0,
                              summary: "Kletternde Orchideen. Die fermentierten Früchte werden als Gewürz genutzt.",
                            },
                          ],
                        },
                      ],
                    },
                    {
                      id: "eudicotyledoneae",
                      name: "Eudicotyledoneae",
                      common: "Eudikotylen",
                      rank: "Klade",
                      mya: 128,
                      summary: "Die große Gruppe der echten Zweikeimblättrigen, meist mit netznervigen Blättern.",
                      children: [
                        {
                          id: "rosidae",
                          name: "Rosidae",
                          common: "Rosiden",
                          rank: "Klade",
                          mya: 112,
                          summary: "Eine Hauptlinie der Eudikotylen, unter anderem mit Rosengewächsen und Myrtenartigen.",
                          children: [
                            {
                              id: "rosales",
                              name: "Rosales",
                              common: "Rosenartige",
                              rank: "Ordnung",
                              mya: 96,
                              summary: "Ordnung mit vielen Gehölzen, darunter die Rosengewächse.",
                              children: [
                                {
                                  id: "rosaceae",
                                  name: "Rosaceae",
                                  common: "Rosengewächse",
                                  rank: "Familie",
                                  mya: 68,
                                  summary: "Familie von Rose, Apfel, Kirsche und vielen weiteren Obstgehölzen.",
                                  children: [
                                    {
                                      id: "rosa",
                                      name: "Rosa",
                                      common: "Rosen",
                                      rank: "Gattung",
                                      mya: 0,
                                      summary: "Gattung mit zahlreichen Wild- und Gartenarten.",
                                    },
                                    {
                                      id: "malus",
                                      name: "Malus",
                                      common: "Äpfel",
                                      rank: "Gattung",
                                      mya: 0,
                                      summary: "Gehölze der Rosengewächse, zu denen der Kulturapfel gehört.",
                                    },
                                  ],
                                },
                              ],
                            },
                            {
                              id: "myrtales",
                              name: "Myrtales",
                              common: "Myrtenartige",
                              rank: "Ordnung",
                              mya: 96,
                              summary: "Ordnung vor allem wärmerer Gebiete, mit der Familie der Myrtengewächse.",
                              children: [
                                {
                                  id: "myrtaceae",
                                  name: "Myrtaceae",
                                  common: "Myrtengewächse",
                                  rank: "Familie",
                                  mya: 72,
                                  summary:
                                    "Immergrüne, oft aromatische Gehölze. In dieser Familie liegt die Gattung Eugenia.",
                                  children: [
                                    {
                                      id: "eucalyptus",
                                      name: "Eucalyptus",
                                      common: "Eukalypten",
                                      rank: "Gattung",
                                      mya: 0,
                                      summary: "Vorwiegend australische Gehölze mit ledrigen Blättern.",
                                    },
                                    {
                                      id: "melaleuca",
                                      name: "Melaleuca",
                                      common: "Myrtenheiden",
                                      rank: "Gattung",
                                      mya: 0,
                                      summary: "Verwandte des Teebaums, oft mit papierartiger Rinde.",
                                    },
                                    {
                                      id: "psidium",
                                      name: "Psidium",
                                      common: "Guaven",
                                      rank: "Gattung",
                                      mya: 0,
                                      summary: "Tropische Obstbäume. Die Früchte sind als Guave bekannt.",
                                    },
                                    {
                                      id: "syzygium",
                                      name: "Syzygium",
                                      common: "Nelkenbäume",
                                      rank: "Gattung",
                                      mya: 0,
                                      summary: "Gattung der Myrtengewächse, zu der auch die Gewürznelke gehört.",
                                    },
                                    {
                                      id: "eugenia",
                                      name: "Eugenia",
                                      common: "Kirschmyrten",
                                      rank: "Gattung",
                                      mya: 28,
                                      summary:
                                        "Große Gattung der Myrtengewächse mit fleischigen Früchten, darunter mehrere Exoten.",
                                      children: [
                                        {
                                          id: "eugenia-uniflora",
                                          name: "Eugenia uniflora",
                                          common: "Surinamkirsche",
                                          rank: "Art",
                                          mya: 0,
                                          summary: "Kleiner Baum mit gerippten, kirschähnlichen Früchten.",
                                        },
                                        {
                                          id: "eugenia-brasiliensis",
                                          name: "Eugenia brasiliensis",
                                          common: "Grumichama",
                                          rank: "Art",
                                          mya: 0,
                                          summary: "Brasilianischer Obstbaum mit dunklen, kirschgroßen Früchten.",
                                        },
                                        {
                                          id: "eugenia-stipitata",
                                          name: "Eugenia stipitata",
                                          common: "Araçá-boi",
                                          rank: "Art",
                                          mya: 0,
                                          summary: "Amazonische Art mit großen, aromatischen Früchten.",
                                        },
                                        {
                                          id: "eugenia-involucrata",
                                          name: "Eugenia involucrata",
                                          common: "Kirschmyrte",
                                          rank: "Art",
                                          mya: 0,
                                          summary: "Südamerikanische Eugenia mit kirschroten Früchten.",
                                        },
                                      ],
                                    },
                                  ],
                                },
                              ],
                            },
                          ],
                        },
                        {
                          id: "asteridae",
                          name: "Asteridae",
                          common: "Asteriden",
                          rank: "Klade",
                          mya: 110,
                          summary:
                            "Eine zweite große Linie der Eudikotylen. Hier ist sie nur mit den Lippenblütlern angedeutet.",
                          children: [
                            {
                              id: "lamiaceae",
                              name: "Lamiaceae",
                              common: "Lippenblütler",
                              rank: "Familie",
                              mya: 48,
                              summary: "Familie mit oft zweilippigen Blüten, darunter Minze und Salbei.",
                              children: [
                                {
                                  id: "mentha",
                                  name: "Mentha",
                                  common: "Minzen",
                                  rank: "Gattung",
                                  mya: 0,
                                  summary: "Aromatische Kräuter, häufig an feuchten Standorten.",
                                },
                                {
                                  id: "salvia",
                                  name: "Salvia",
                                  common: "Salbei",
                                  rank: "Gattung",
                                  mya: 0,
                                  summary: "Große Gattung der Lippenblütler mit Gewürz- und Zierpflanzen.",
                                },
                              ],
                            },
                          ],
                        },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  ],
};
