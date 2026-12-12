# Kapitel 05 — Kongen af Langø (Lindelse Nor, 1894–1911)

## Research basis

Based on the public, curated genealogy repository `sloev/tree`, pinned to tree
commit `bc2eaecd3b2ee69d54b3fe19b3500161e12406f1`.
Primary references: `content/stories/kongen-af-lango.md`,
`content/claims/gerda-causeway.md`, `content/claims/gerda-lango-deed.md`,
`content/people/p62.md`, `content/people/p63.md`.

Documented facts used in this chapter:
- Marius Michelsen Christensen (b. 14 April 1858, Rudkøbing; Link-Lives) and his
  wife Ane Marie Jørgensen bought the island Langø in Lindelse Nor in 1894 for
  4,000 kr. after a forced sale. Independently corroborated by Erling Mortensen,
  *De viste vejen: Modtagere af Det kgl. danske Landhusholdningsselskabs
  sølvbægere 1804–1969* (1969), p. 91 (4,000 kr., 1,600 kr. down payment), and by
  Langeland Byarkiv's article register for Lisbeth Skov, "Langø og dæmningen",
  *Øboer* 2011.
- The 334-metre causeway to Kædeby Haver was built in 1911 by Marius with three
  sons and a son-in-law. The 1969 book estimates ca. 530 alen of water (ca. 300
  alen soft bottom) and 5,000–10,000 m³ of earth, and records a ministerial
  resolution that went against the fishermen after a dispute. The family memoir
  "En Langø-piges erindringer" dates the start to 11 January 1911 and gives the
  causeway's width as 6–8 metres — family testimony, not yet primary-source
  verified.
- Ownership changed in 1930 to Agnes and Valdemar per the two memorial stones
  (KMO_1391/KMO_1395); Agnes's full identity and relation to Valdemar is not
  established by the stones alone.
- Marius received Landhusholdningsselskabets largest silver cup in 1933
  (Mortensen 1969) and died 21 March 1934, 75 years old, per Rudkøbing
  Byhistoriske Arkiv's death index (a secondary index; Humble church book
  1929–1949 still needs checking).
- Ane Marie Jørgensen trained as a dairy maid at Baygården (the first farm on
  Langeland with its own dairy), managed the economy on Langø, and — per the
  family memoir — was the first to walk across the new causeway onto Langeland
  on 7 September, her birthday. She died on Langø in 1930.

## What the player can learn

1. Provenance layers: family memoir → local-archive article register →
   independent printed biography (1969) → primary records (deed, ministerial
   resolution — still missing).
2. A documented achievement can have an undocumented beginning: the causeway is
   real and measured, while its exact start date rests on family memory.
3. Memorial stones are sources with holes: they fix the ownership spans
   1894–1930 and 1930–1993, but one owner's full identity remains open.

## Required conclusion

The player orders the four documented milestones (1894 purchase, 1911 causeway,
1930 ownership change, 1933 silver cup) and keeps the provenance layers apart:
the 1969 book and the local-archive register document the purchase and the
causeway; the memoir supplies family-level details. The chapter must NOT present
the deed or the ministerial resolution as found, and must not claim that the
11 January 1911 start date is documented.

## Historical and visual boundaries

- The coast scene is a schematic gameplay illustration. The causeway is drawn
  from its documented dimensions (334 m, 6–8 m wide) but is not a reconstruction
  of the site.
- Marius's and Ane Marie's dialogue is fictionalized from the documented
  sources; no verbatim quotation.
- The names of the three sons and the son-in-law who helped build the causeway
  are not in the public research; they are not shown.
- No private captures and no information about living persons.

## Open research question

The original 1894 deed (Lindelse realregister/tingbog) has not been read, and the
ministerial resolution — date, responsible ministry, journal number and full
wording — remains unfound. The 1969 book is a retrospective secondary source and
does not reproduce the resolution. The chapter ends with that uncertainty.

## Game data

```game
{
  "id": "ch05",
  "order": 5,
  "title": "Kongen af Langø",
  "place": "Langø, Lindelse Nor",
  "date": "1894–1911",
  "room": "lango",
  "worldWidth": 660,
  "objective": "Sæt øens dokumenterede tidslinje i rækkefølge — og lær, hvad der stadig mangler.",
  "intro": [
    "Nutiden igen. Fjorden ligger blank under en lav himmel, og en smal jorddæmning løber ud mod en lille ø.",
    "Søgeplanen fra arkivet ligger i min lomme. Men før nye arkiver: en ø, en familie og et øgenavn, der blev en titel."
  ],
  "button": [
    "Knappen ligger i lommen ved siden af søgeplanen fra arkivet. Messing og papir — to slags spor.",
    "Messingen er blank, hvor min tommelfinger har gnedet den. Den bliver mere min for hvert kapitel."
  ],
  "epilogue": [
    "Fire årbilleder i orden: 1894, 1911, 1930, 1933. Købet, dæmningen, ejerskiftet, hæderen.",
    "Dæmningen står her endnu — 334 meter, båret frem med hænderne af en mand, tre sønner og en svigersøn.",
    "Og to spørgsmål forbliver åbne: hvor er skødet fra 1894? Hvor er den ministerielle resolution? Familien husker det. Arkivet skal stadig finde det."
  ],
  "conclusion": "Dokumenteret (sekundære kilder): Langø i Lindelse Nor købtes 1894 for 4.000 kr. (1.600 kr. udbetaling) af Marius og Ane Marie Christensen; dæmningen på 334 m til Kædeby Haver blev bygget i 1911 med tre sønner og en svigersøn (Erling Mortensen, De viste vejen, 1969, s. 91; Langeland Byarkiv, Øboer 2011). Ejerskifte 1930 til Agnes og Valdemar ifølge mindestenene; sølvbæger 1933; Marius død 21. marts 1934 efter Rudkøbing Byhistoriske Arkivs dødsindeks. Familieoplysning: startdatoen 11. januar 1911 og beløbsdetaljerne stammer fra barnebarnets erindringer. Skødet i Lindelse tingbog og den ministerielle resolution (dato, myndighed, journalnummer) er stadig uafklaret — spørgsmålet forbliver åbent, indtil originalakterne er fundet.",
  "keepsake": {
    "id": "dam-sketch",
    "name": "Skitsen af Langø-dæmningen, 1911"
  },
  "notes": [
    "[DOKUMENTERET] Køb 1894 (4.000 kr., 1.600 kr. udbetaling) og dæmning 1911 (334 m, med tre sønner og en svigersøn; ca. 530 alen vand, 5.000–10.000 m³ jord): Erling Mortensen, De viste vejen (1969), s. 91; Langeland Byarkiv, artikelregisteret til Lisbeth Skov, 'Langø og dæmningen', Øboer 2011.",
    "[DOKUMENTERET] Mindestenene KMO_1391/KMO_1395 på Langø gengiver ejerspandene: Marius og Ane Marie 1894–1930; Agnes og Valdemar 1930–1993. Agnes' fulde identitet er ikke fastslået af stenene alene. Marius død 21. marts 1934 (75 år) efter dødsindekset — Humble kirkebog 1929–1949 skal stadig kontrolleres.",
    "[FAMILIEOPLYSNING] Startdatoen 11. januar 1911, bredden 6–8 m, flytningen i 1894 med fire børn og tvangsauktionen før købet stammer fra 'En Langø-piges erindringer' — familiens egen erindring.",
    "[FORTOLKNING] Øgenavnet 'Kongen af Langø' og selve kystscenen er spillets illustration — ikke en rekonstruktion af stedet."
  ],
  "npcs": [
    {
      "id": "marius",
      "base": "elder",
      "name": "Marius Michelsen Christensen",
      "x": 150,
      "look": {
        "hair": "#8a8a90",
        "cloth": "#4e4a3c",
        "accent": "#2e5a3c",
        "boot": "#2a2624",
        "skin": "#e0b090"
      },
      "dialog": [
        "Velkommen til Langø — eller 'Kongens' ø, som de kaldte den herude i fjorden. Et øgenavn til en mand, der købte en ø og gravede en vej i vandet.",
        "Fiskerne protesterede, da vi begyndte. Striden gik hele vejen op — og en ministeriel resolution afgjorde den til min fordel. Men selve akten har jeg aldrig set. Den bor et sted i et journalnummer, ingen kender endnu.",
        "Hjælp mig med at sætte årene i orden. Et menneske kan glemme en sommer — men ikke 5.000 kubikmeter jord, båret i hånden."
      ],
      "after": [
        "Sølvbægeret kom i 1933. Det var lettere at bære end dæmningen. Sværere var det at forklare fjorden, at øen nu var landfast."
      ],
      "routine": [
        {
          "wait": 3
        },
        {
          "walk": 196
        },
        {
          "anim": "work",
          "t": 4,
          "face": -1
        },
        {
          "walk": 150
        },
        {
          "face": 1,
          "t": 3
        }
      ]
    },
    {
      "id": "ane-marie",
      "base": "woman",
      "name": "Ane Marie",
      "x": 320,
      "look": {
        "hair": "#5a4a3a",
        "cloth": "#7a4a52",
        "accent": "#d8c8a8",
        "boot": "#3a2c22",
        "skin": "#e8b088"
      },
      "dialog": [
        "Før Langø tjente jeg på Baygården — den første gård på Langeland med eget mejeri — og blev uddannet mejerske. På øen stod jeg for økonomien.",
        "Før os hørte øen under Hjortholm gods og siden tre gårde i Haugbølle. Kreaturerne svømmede over om foråret og hjem om efteråret.",
        "En skomager havde købt øen og bygget et hus — og så kom den på tvangsauktion. Derfra til os: fire tusinde kroner, og vi flyttede herud i 1894 med fire børn.",
        "Startdatoen for dæmningen — 11. januar 1911 — kommer fra familiens egne erindringer. Familien husker. Arkivet skal stadig bekræfte."
      ],
      "after": [
        "Øen er ikke en ø længere. Det var hele drømmen — og nu står den der, med jord under fødderne.",
        "Og jeg? Den 7. september, på min fødselsdag, gik jeg som den første i land på Langeland ad den nye dæmning. Sådan gemmer familien det — og sådan gemmer jeg det."
      ],
      "routine": [
        {
          "wait": 4
        },
        {
          "walk": 292
        },
        {
          "anim": "reach",
          "t": 2,
          "face": -1
        },
        {
          "walk": 320
        },
        {
          "wait": 3
        }
      ]
    }
  ],
  "props": [
    {
      "type": "boat",
      "x": 180
    },
    {
      "type": "net",
      "x": 250
    },
    {
      "type": "bush",
      "x": 430
    },
    {
      "type": "crate",
      "x": 545
    },
    {
      "type": "sign",
      "x": 610,
      "text": "LANGØ"
    },
    {
      "type": "stones",
      "x": 470
    }
  ],
  "hotspots": [
    {
      "id": "causeway",
      "x": 380,
      "label": "Dæmningen",
      "prompt": "Gå ud på dæmningen",
      "actions": [
        {
          "say": {
            "who": "Johannes",
            "lines": [
              "En dæmning af jord og vilje: ca. 530 alen vand, hvoraf ca. 300 alen var blød bund. Anslået 5.000–10.000 kubikmeter jord — hele vejen båret med håndkraft.",
              "Længden er dokumenteret: 334 meter. Startdatoen — 11. januar 1911 — er familieerindring. Købet, dæmningen, ejerskiftet og bægeret: fire årbilleder, der skal i orden."
            ]
          }
        },
        {
          "puzzle": "tidslinjen"
        }
      ]
    },
    {
      "id": "memorial-stones",
      "x": 470,
      "label": "Mindestenene",
      "prompt": "Læs mindestenene",
      "actions": [
        {
          "say": {
            "who": "Johannes",
            "lines": [
              "To sten herude gengiver årene: Marius og Ane Marie 1894–1930. Agnes og Valdemar 1930–1993.",
              "Hvem Agnes var i forhold til Valdemar — det siger stenene ikke. Selv mindestenene har deres huller."
            ]
          }
        }
      ]
    },
    {
      "id": "the-nor",
      "x": 130,
      "label": "Noret",
      "prompt": "Se ud over fjorden",
      "actions": [
        {
          "say": {
            "who": "Johannes",
            "lines": [
              "Lavt vand og åbent mod havet. Herinde var Langø bare en græsningsø, indtil en familie besluttede, at den skulle være noget mere.",
              "Kongen af Langø, sagde naboerne. Øgenavne opstår sådan: som en historie, der har brug for et navn."
            ]
          }
        }
      ]
    },
    {
      "id": "door-huset",
      "x": 526,
      "kind": "door",
      "label": "Huset",
      "prompt": "Gå ind i huset",
      "actions": [
        {
          "goto": "huset",
          "x": 40
        }
      ]
    }
  ],
  "puzzles": {
    "tidslinjen": {
      "type": "order",
      "title": "Øens tidslinje",
      "objective": "Sæt øens fire årbilleder i rækkefølge — ældst først.",
      "rounds": [
        {
          "prompt": "Sæt øens fire årbilleder i rækkefølge — ældst først.",
          "cards": [
            {
              "id": "y-kob",
              "label": "Langø købes for 4.000 kr. (1894)"
            },
            {
              "id": "y-daem",
              "label": "Dæmningen på 334 m bygges (1911)"
            },
            {
              "id": "y-ejer",
              "label": "Agnes og Valdemar ejer øen (1930)"
            },
            {
              "id": "y-solv",
              "label": "Sølvbægeret til Marius (1933)"
            }
          ],
          "solution": [
            "y-kob",
            "y-daem",
            "y-ejer",
            "y-solv"
          ],
          "wrongFeedback": "Kildernes egen rækkefølge: køb, dæmning, ejerskifte, hæder. Tjek årene igen."
        }
      ],
      "success": [
        "1894: Langø købes for 4.000 kroner. 1911: dæmningen — 334 meter, bygget af Marius, tre sønner og en svigersøn.",
        "1930: mindestenene fortæller om ejerskifte til Agnes og Valdemar. 1933: Landhusholdningsselskabets største sølvbæger.",
        "Alle fire årbilleder har kilder. Kun én dato i hele historien er rent familieerindring: 11. januar 1911."
      ],
      "note": "[DOKUMENTERET] Køb 1894 og dæmning 1911 (334 m): Mortensen, De viste vejen (1969), s. 91; Langeland Byarkiv, Øboer 2011. Ejerskifte 1930: mindesten. Sølvbæger 1933: Landhusholdningsselskabet. [FAMILIEOPLYSNING] Startdato 11.1.1911 og 1.600 kr. udbetaling: familiens erindringer.",
      "successWho": "Johannes"
    }
  },
  "final": {
    "x": 650,
    "label": "Videre gennem fjorden",
    "requires": [
      "tidslinjen"
    ],
    "lockedSay": [
      "Dæmningen venter. Fire årbilleder skal i orden først."
    ],
    "say": [
      "Skødet fra 1894 ligger stadig i en tingbog, ingen har slået op i. Resolutionen bor i et journalnummer, ingen har skrevet på.",
      "Fra Langeland går sporet videre til Magleby — til husmænd, kirkebøger og et spørgsmål om en mor."
    ]
  },
  "critters": [
    {
      "type": "cow",
      "x": 232,
      "range": 26
    },
    {
      "type": "cow",
      "x": 270,
      "range": 20
    },
    {
      "type": "hen",
      "x": 598,
      "range": 18
    }
  ],
  "scenes": {
    "huset": {
      "title": "Huset på Langø",
      "room": "langohouse",
      "worldWidth": 300,
      "critters": [
        {
          "type": "cat",
          "x": 160,
          "range": 16
        }
      ],
      "hotspots": [
        {
          "id": "huset-door",
          "x": 30,
          "kind": "door",
          "label": "Døren",
          "prompt": "Gå ud på øen",
          "actions": [
            {
              "goto": "main",
              "x": 526
            }
          ]
        },
        {
          "id": "huset-pans",
          "x": 128,
          "kind": "ambience",
          "label": "Mælkefadene",
          "prompt": "Se på mælkefadene",
          "actions": [
            {
              "say": {
                "who": "Johannes",
                "lines": [
                  "Flade fade med mælk, der står og sætter fløde. Ane Marie var uddannet mejerske — herude var køkkenet også mejeri."
                ]
              }
            }
          ]
        },
        {
          "id": "huset-churn",
          "x": 190,
          "kind": "ambience",
          "label": "Kærnen",
          "prompt": "Se på smørkærnen",
          "actions": [
            {
              "say": {
                "who": "Johannes",
                "lines": [
                  "Stødkærnen dunker i takt. Smør kunne sælges — og nogen skulle holde regnskab med det."
                ]
              }
            }
          ]
        },
        {
          "id": "huset-book",
          "x": 236,
          "kind": "ambience",
          "label": "Regnskabsbogen",
          "prompt": "Se på regnskabsbogen",
          "actions": [
            {
              "say": {
                "who": "Johannes",
                "lines": [
                  "Ifølge familien stod Ane Marie for økonomien på øen.",
                  "Bogen her er spillets illustration. Selve regnskaberne fra Langø kender vi ikke."
                ]
              }
            }
          ]
        }
      ]
    }
  }
}
```
