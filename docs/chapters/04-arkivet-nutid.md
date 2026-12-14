# Kapitel 04 — Hvor sagerne bor (nutiden — arkivet)

## Research basis

Based on the public, curated genealogy repository `sloev/tree`, pinned to tree
commit `be10c04ef78e790c7faee348b6e4e10237b81a86`.
Primary reference: `docs/chapters/lorenz-1932.md` (section "Next archival
investigation — documented search plan" and Rigsarkivet's official guidance).

Documented facts used in this chapter:
- Rigsarkivet's guidance for 1919–1970 paternity cases: start with the county archive;
  search the register to the alimentationsjournal, the journal itself, and the
  corresponding alimentationssager / journalsager.
- The county merger took effect 1 April 1932: Sønderborg Amt holdings cover
  1920–1932; Aabenraa-Sønderborg Amt holdings cover 1920–1971. Both must be checked.
- Fallback lead: Gråsten police paternity-protocol series (1920–1976) exists in the
  catalogue — a lead, not proof the specific 1932 case survives there.
- Do NOT order Gråsten's specifically named paternity series beginning in 1962 for a
  1932 case.
- The specific file and journal number remain unfound.

## What the player can learn

1. Archive routing: 1919–1970 → county archive → alimentationsjournal → the case files.
2. Administrative borders split archives: January 1932 birth vs April/June case dates
   span the county merger of 1 April 1932 — so both county holdings must be checked.
3. Archives fail silently: a plausible empty result is NOT an answer.
4. Honest ending: the case file is not found yet. Wanting an answer is not the same
   as holding one.

## Required conclusion

The route is correct; the outcome is honest: the 1932 case file remains unfound, and
biological paternity remains unresolved in the public research. The chapter may not
"discover" the judgment or invent its content.

## Historical and visual boundaries

- The reading room is schematic. The archivist "Berit" is a fictional gameplay
  character, not a historical witness.
- The route steps mirror the documented search plan but are simplified for play;
  the full plan (with both county holdings, the transition registers and the Gråsten
  lead) is given as a journal note.
- Source: rigsarkivet.dk official guide (link recorded as text in the journal note).

## Open research question

The original 1932 paternity/alimentation case, the full declaration and judgment, and
any testimony remain missing from the public research summary. The chapter ends with
that uncertainty rather than inventing a resolution.

## Game data

```game
{
  "id": "ch04",
  "order": 4,
  "title": "Hvor sagerne bor",
  "place": "Arkivet",
  "date": "nutiden",
  "room": "archive",
  "worldWidth": 580,
  "objective": "Find sporet til 1932-sagen — og lær, hvorfor den må forblive åben.",
  "intro": [
    "Nutiden. En læsesal lugter af gammelt papir og grøn lampevarme.",
    "Bedstemors sidste linje lyder: 'Se efter stjernen, når huset tier.' Sagen hedder: faderskabssag, Lorenz, 1932."
  ],
  "button": [
    "'Se efter stjernen, når huset tier.' Er det stjernen på knappen, bedstemor mente? Eller noget helt andet?",
    "Jeg ved det ikke. Så jeg skriver det ikke op, som om jeg vidste det."
  ],
  "epilogue": [
    "Landsarkivet → alimentationsjournalen → sagen. Sporet er rigtigt. Men sagsmappen er endnu ikke registreret — den mangler.",
    "Nogle historier slutter ikke med et svar. De slutter med en næste generation, der søger. Nu er den generation mig.",
    "Biologisk faderskab forbliver uafklaret i de offentlige kilder. Og det er den mest ærlige slutning, historien har."
  ],
  "conclusion": "Biologisk faderskab forbliver uafklaret i de offentlige kilder. Søgeplanen (dokumenteret): landsarkiv → alimentationsjournal → alimentationssager; Sønderborg Amt 1920–1932 OG Aabenraa-Sønderborg Amt 1920–1971 begge skal tjekkes; reservedel: Gråsten politis faderskabsprotokoller 1920–1976; brug 1932s civile sagsliste og domsbog — IKKE den navngivne serie fra 1962. Kilde: rigsarkivet.dk, vejledningen 'Faderskabssager — kom godt i gang'.",
  "keepsake": {
    "id": "search-plan",
    "name": "Søgeplanen — næste spor i arkiverne"
  },
  "notes": [
    "[SØGEPLAN — DOKUMENTERET] 1919–1970: start i landsarkivet → register til alimentationsjournalen → journalen → alimentationssager/journalsager. Amtsdeling: Sønderborg Amt 1920–1932 / Aabenraa-Sønderborg Amt 1920–1971 (fusion 1.4.1932) — tjek BEGGE. Reservespor: Gråsten politis faderskabsprotokoller 1920–1976. For dommen: 1932s civile sagsliste og domsbog — IKKE den navngivne serie fra 1962. Kilde: rigsarkivet.dk/vejledning/faderskab-og-adoption/faderskabssager-kom-godt-i-gang/"
  ],
  "npcs": [
    {
      "id": "berit",
      "base": "elder",
      "name": "Arkivar Berit",
      "x": 150,
      "look": {
        "hair": "#8a8a90",
        "cloth": "#4e4652",
        "accent": "#2e5a3c",
        "boot": "#2a2624",
        "skin": "#e0b490"
      },
      "dialog": [
        "En ny generation. Godt — arkiver lever af dem. Hvad søger vi i dag?",
        "Sager fra 1919 til 1970 begynder altid i landsarkivet. Derefter: registeret til alimentationsjournalen, journalen selv — og til sidst selve sagen.",
        "En ting til: Amtet blev delt 1. april 1932. Fødslen er i januar, sagen er i april og juni. Du skal derfor søge i begge arkiver — Sønderborg Amt og Aabenraa-Sønderborg Amt.",
        "Og hvis en skuffe er tom? Så er den tom. Arkiver tier, når de intet har. En tom skuffe er IKKE et svar — det er en grund til at lede videre."
      ],
      "after": [
        "Du fandt sporet og lod spørgsmålet stå åbent. Det er det sværeste — og det mest rigtige."
      ],
      "chatter": [
        [
          "Grønne lamper — ikke for hyggens skyld. De skærer det gule ud af lyset, så papiret ikke ældes af varmen."
        ],
        [
          "Vi glatter aldrig en side ud med hænderne. Fingre har fugt, og fugt har mening."
        ],
        [
          "Du leder som en, der har lovet nogen noget. Det er den bedste måde at lede på."
        ]
      ],
      "react": [
        {
          "if": {
            "flag": "hylden-set"
          },
          "lines": [
            "Godt, at du tog trappen. Øverste hylde er også arkiv — bare længere væk fra dagens lys."
          ],
          "bark_only": true
        }
      ],
      "routine": [
        {
          "anim": "write",
          "t": 4,
          "face": -1
        },
        {
          "walk": 250
        },
        {
          "anim": "reach",
          "t": 2,
          "face": 1
        },
        {
          "walk": 150
        },
        {
          "wait": 3
        }
      ]
    }
  ],
  "props": [
    {
      "type": "lampdesk",
      "x": 90
    },
    {
      "type": "papers",
      "x": 240
    },
    {
      "type": "drawers",
      "x": 430
    },
    {
      "type": "crate",
      "x": 500
    },
    {
      "type": "crate",
      "x": 516
    }
  ],
  "hotspots": [
    {
      "id": "step-stool",
      "x": 310,
      "label": "Trin-trappen",
      "prompt": "Klatr op ad trin-trappen",
      "actions": [
        {
          "say": {
            "who": "Johannes",
            "lines": [
              "En trin-trappe på hjul, skubbet lidt til side. Arkivets egen genvej til himlen."
            ]
          }
        },
        {
          "climb": "trappe",
          "x": 308
        }
      ]
    },
    {
      "id": "top-shelf",
      "x": 306,
      "level": "trappe",
      "kind": "clue",
      "label": "Øverste hylde",
      "prompt": "Læs hyldeskiltet øverst",
      "actions": [
        {
          "say": {
            "who": "Johannes",
            "lines": [
              "Hyldeskiltet øverst: AA-SG. Aabenraa-Sønderborg Amt — det nye amtsnavn efter 1. april 1932.",
              "Og ved siden af: SO-NB. Sønderborg Amt, som det hed før. To skilte, samme gang. Én sag, måske to steder."
            ]
          }
        },
        {
          "note": "[FORTOLKNING] Hyldeskiltene afspejler amtsdelingen i rækkerne: Sønderborg Amt (før 1.4.1932) og Aabenraa-Sønderborg Amt (fra 1.4.1932) — amtsdelingen er dokumenteret; selve gangens opstilling er spillets illustration."
        },
        {
          "flag": "hylden-set"
        }
      ]
    },
    {
      "id": "stool-down",
      "x": 306,
      "level": "trappe",
      "kind": "door",
      "label": "Gulvet",
      "prompt": "Klatr ned",
      "actions": [
        {
          "climb": "ground",
          "x": 308
        }
      ]
    },
    {
      "id": "shelves",
      "x": 280,
      "label": "Reolerne",
      "prompt": "Se på reolerne",
      "actions": [
        {
          "say": {
            "who": "Johannes",
            "lines": [
              "Hylderne gemmer på årtier. Jeg søger ét år: 1932 — et år, der deler to arkiver ved en amtsgrænse.",
              "Fødsel i januar. Erklæring og dom i april og juni. Grænsen flyttede 1. april. Sagen bor måske på begge sider."
            ]
          }
        }
      ]
    },
    {
      "id": "drawers",
      "x": 430,
      "label": "Skuffene",
      "prompt": "Søg i skuffene",
      "when": [
        {
          "if": {
            "unsolved": "archive",
            "noflag": "laest-hoejt"
          },
          "prompt": "Læs søgeplanen højt for Berit",
          "actions": [
            {
              "say": {
                "who": "Johannes",
                "lines": [
                  "Berit krydser armene. 'Før du rører skuffene: læs mig planen op. Hvert trin skal kunne begrundes — hørt med ørerne.'",
                  "Jeg læser højt: 'Landsarkivet. Registeret til alimentationsjournalen. Journalen. Sagen. Begge amtsdelinger.'",
                  "'Godt,' siger Berit. 'Nu lyder ruten som noget, du kan stå inde for.'"
                ]
              }
            },
            {
              "flag": "laest-hoejt"
            }
          ]
        },
        {
          "if": {
            "unsolved": "archive"
          },
          "prompt": "Søg i skuffene",
          "actions": [
            {
              "say": {
                "who": "Johannes",
                "lines": [
                  "Berit vender sig mod skuffevæggen og nikker. 'Nu må du gerne spørge skufferne.'"
                ]
              }
            },
            {
              "puzzle": "archive"
            }
          ]
        }
      ],
      "actions": [
        {
          "say": {
            "who": "Johannes",
            "lines": [
              "Skuffene er stille nu. Ruten er gået. Spørgsmålet bor stadig åbent."
            ]
          }
        }
      ]
    },
    {
      "id": "reading-lamp",
      "x": 70,
      "kind": "clue",
      "label": "Den grønne lampe",
      "prompt": "Bøj lampen hen over bordet",
      "actions": [
        {
          "say": {
            "who": "Johannes",
            "lines": [
              "Jeg bøjer lampens grønne skærm hen over bordet. Lyset bliver gammeldags og solidt — som en hånd, der holder om papiret."
            ]
          }
        },
        {
          "flag": "lampe-taendt"
        }
      ]
    },
    {
      "id": "reading-desk",
      "x": 90,
      "label": "Læsebordet",
      "prompt": "Undersøg læsebordet",
      "when": [
        {
          "if": {
            "flag": "lampe-taendt",
            "noflag": "plan-skitsset"
          },
          "prompt": "Læs skitsen i lampens lys",
          "actions": [
            {
              "say": {
                "who": "Johannes",
                "lines": [
                  "Under beretningen ligger en blyantsskitse i Berits håndskrift: en pil fra LANDSARKIV til REGISTER, fra REGISTER til JOURNAL, fra JOURNAL til SAG.",
                  "Ved SAG har hun skrevet — og siden streget over: 'endnu ikke registreret'. Streget er kraftigt. Hun har skrevet det til sig selv først."
                ]
              }
            },
            {
              "note": "[FORTOLKNING] Berits blyantsskitse viser ruten: landsarkiv → register til alimentationsjournalen → journalen → sagen. Ved sagen står 'endnu ikke registreret' — skrevet og bevidst streget over af arkivaren selv."
            },
            {
              "flag": "plan-skitsset"
            }
          ]
        },
        {
          "if": {
            "noflag": "lampe-taendt"
          },
          "prompt": "Undersøg læsebordet",
          "actions": [
            {
              "say": {
                "who": "Johannes",
                "lines": [
                  "Den grønne lampe varmer papiret. Jeg lægger bedstemors beretning op til side: familieoplysning. Arkivet har ingen stemme her endnu.",
                  "Nedenunder ligger noget smallere — men lampens lys når ikke helt ned i hjørnet. Jeg vil se det i skarp lampe."
                ]
              }
            }
          ]
        }
      ],
      "actions": [
        {
          "say": {
            "who": "Johannes",
            "lines": [
              "Skitse, streget linje, stjernemærke i margen. Berit har tegnet ruten, før jeg spurgte."
            ]
          }
        }
      ]
    },
    {
      "id": "card-catalog",
      "x": 200,
      "kind": "ambience",
      "label": "Katalogskabet",
      "prompt": "Se på katalogskabet",
      "actions": [
        {
          "say": {
            "who": "Johannes",
            "lines": [
              "Hundrede små skuffer med messingskilt: efternavn, efternavn, efternavn. Der er en skuffe til Gedde — jeg kigger alligevel ikke nu.",
              "Kataloget er en løgnagtig ting: det ligner et svar, men det er kun et kort over, hvor svarene bor."
            ]
          }
        }
      ]
    },
    {
      "id": "copy-machine",
      "x": 360,
      "kind": "ambience",
      "label": "Kopimaskinen",
      "prompt": "Se på kopimaskinen",
      "actions": [
        {
          "say": {
            "who": "Johannes",
            "lines": [
              "En kopimaskine med en seddel: 'Venligst én kopi ad gangen — også når historien haster.'",
              "Prisen er skrevet i hånden: 2 kr. per kopi. Nogen har regnet på det."
            ]
          }
        }
      ]
    },
    {
      "id": "shelf-label",
      "x": 344,
      "kind": "hidden",
      "label": "Et gammelt hyldeskilt",
      "prompt": "Se bag kopimaskinen",
      "collectible": true,
      "actions": [
        {
          "say": {
            "who": "Johannes",
            "lines": [
              "Bag kopimaskinen hænger et gammelt hyldeskilt i perforeret karton: 'FORSADET — 1949'. Hullet i kassen passer til en krog, der ikke findes mere.",
              "Jeg beholder det i lommen — et lille bevis på, at selv arkiver flytter rundt på sandet."
            ]
          }
        }
      ]
    },
    {
      "id": "reading-room-window",
      "x": 560,
      "kind": "ambience",
      "label": "Vinduet",
      "prompt": "Se ud af vinduet",
      "actions": [
        {
          "say": {
            "who": "Johannes",
            "lines": [
              "Ude på plænen står en cykel i stativet og venter. Hvorhen? Nogen forsker også i deres egen eftermiddag."
            ]
          }
        }
      ]
    },
    {
      "id": "archive-boxes",
      "x": 508,
      "kind": "ambience",
      "label": "Flyttekasserne",
      "prompt": "Se på flyttekasserne",
      "actions": [
        {
          "say": {
            "who": "Johannes",
            "lines": [
              "Kasser med påskriften 'AFLEVERET'. Et helt sogns papirer, der venter på et nummer i systemet.",
              "Øverst på én kasse: en blyantsseddel. 'HASTER IKKE — MEN GLEMMES IKKE.'"
            ]
          }
        }
      ]
    }
  ],
  "levels": {
    "trappe": {
      "dy": -30,
      "min": 284,
      "max": 336
    }
  },
  "hint": {
    "nudge": [
      "Trin-trappen ved reolerne og den grønne lampe har mere at sige end deres størrelse antyder."
    ],
    "help": [
      "Klatr op ad trin-trappen, bøj lampen hen over bordet — og læs søgeplanen højt for Berit, før du må røre skuffene."
    ]
  },
  "puzzles": {
    "archive": {
      "type": "route",
      "title": "Ruten til 1932",
      "objective": "Vælg ruten trin for trin — og bemærk arkivernes tavshed.",
      "steps": [
        {
          "prompt": "Hvor begynder du? Sager fra 1919–1970 starter et bestemt sted.",
          "options": [
            {
              "id": "a1",
              "label": "Landsarkivet for Sønderjylland",
              "correct": true,
              "outcome": "Rigtigt. Registerkontoret peger på alimentationssagerne. Kvittering i hånden — videre."
            },
            {
              "id": "a2",
              "label": "Rigsarkivet i København",
              "outcome": "Ingen sag her — den bor på landsdelsarkivet. 1919–1970 begynder lokalt. Togturen var spildt."
            },
            {
              "id": "a3",
              "label": "Lokalhistorisk arkiv i Egernsund",
              "outcome": "Venlige mennesker og lokalhistorie — men ingen retssager. Tom skuffe. Ikke et svar."
            }
          ]
        },
        {
          "prompt": "Amtsgrænsen flyttede 1. april 1932. Hvilken serie spørger du efter?",
          "options": [
            {
              "id": "b1",
              "label": "Alimentationsjournalen 1932",
              "correct": true,
              "outcome": "Journalen findes. Den peger videre til selve sagen — en sagsmappe."
            },
            {
              "id": "b2",
              "label": "Gråsten politi: faderskabsprotokoller 1920–1976",
              "outcome": "En reel serie — men sagen er ikke ført dér. Notér den alligevel: et godt spor, hvis amtssporet løber ud i sandet."
            },
            {
              "id": "b3",
              "label": "Fødselsregistret 1932 (kopieret igen)",
              "outcome": "Du har den allerede. Registret nævner sagen — men opbevarer den ikke."
            }
          ]
        },
        {
          "prompt": "Journalen peger på sagen. Hvad finder du i kassen?",
          "options": [
            {
              "id": "c1",
              "label": "Sagsmappen er ikke registreret — endnu",
              "correct": true,
              "outcome": "Sandheden: sagen er ikke fundet endnu. Ingen har set dommen endnu. Spørgsmålet forbliver åbent — ærligt."
            },
            {
              "id": "c2",
              "label": "Dommen — komplet med bevis",
              "outcome": "Fristende — men forkert. At ønske sig et svar er ikke det samme som at have det i hånden."
            },
            {
              "id": "c3",
              "label": "Gråstens navngivne faderskabsserie (fra 1962)",
              "outcome": "Forkert serie — den begynder i 1962 og kan aldrig indeholde en sag fra 1932."
            }
          ]
        }
      ],
      "success": [
        "Landsarkivet → alimentationsjournalen → sagen. Ruten er rigtig, og den er dokumenteret.",
        "Men sagsmappen er endnu ikke registreret. Ingen har set dommen endnu. Sagen er IKKE fundet — endnu.",
        "Nogle historier slutter med et svar. Denne slutter med en søgeplan — og en næste generation."
      ],
      "note": "[SØGEPLAN — DOKUMENTERET] Landsarkiv → alimentationsjournal → sagen. Sønderborg Amt 1920–1932 OG Aabenraa-Sønderborg Amt 1920–1971 skal begge tjekkes. Reservespor: Gråsten politis protokoller 1920–1976. Dommen: 1932s civile sagsliste og domsbog — ikke 1962-serien. Kilde: rigsarkivet.dk.",
      "successWho": "Johannes"
    }
  },
  "final": {
    "x": 560,
    "label": "Udgangen",
    "requires": [
      "archive"
    ],
    "lockedSay": [
      "Berit ryster på hovedet. 'Vis mig ruten først — alle tre trin.'"
    ],
    "say": [
      "Berit lukker skuffen forsigtigt, som var der en sovende inde.",
      "Sporet er skrevet ned til den, der søger efter os. Det er nok. Det var det altid."
    ]
  }
}
```
