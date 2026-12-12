# Kapitel 07 — Tolv børn og et navn (Dalsgård, Rinkenæs, 1895)

## Research basis

Based on the public, curated genealogy repository `sloev/tree`, pinned to tree
commit `bc2eaecd3b2ee69d54b3fe19b3500161e12406f1`.
Primary references: `content/stories/familien-gedde-1895.md`,
`content/stories/navnet-gedde-og-kaptajnen.md`, `content/people/p54.md`,
`content/people/p55.md`, `content/people/p27.md`, `content/people/p26.md`,
`content/people/s_p54_3.md`, `content/people/s_p54_4.md`,
`content/claims/emil-gedde-st-croix-experimental-station-1915-1922.md`,
`content/claims/gedde-1875-1954-vs-1876-1951-identity-conflict.md`.

Documented facts used in this chapter:
- Edvard Hammer Gedde (1845–1925) married Vitta "Mathilde" Ludvigsen
  (1847–1927) on 8 July 1870 in Sankt Peders Kirke, Næstved. The family's typed
  genealogy "Familien Gedde" (family copy) records a family photograph from
  1895 showing all twelve children — likely a silver-wedding gift.
- Paula Mathilde Christle Gedde, called "Laue" (b. 30 December 1880, Tamdrup),
  was the eighth of the twelve children. She married farmer Jens Jensen
  (b. Dybbøl 1866) on 29 October 1907 in Mariendal Kirke, Copenhagen, and lived
  as a farmer's wife at Dalsgård, Rinkenæs, where she died 29 February 1952.
  The research index hides the names of her youngest children for privacy; this
  chapter respects that.
- Ove Gedde (b. 31 March 1877) was washed overboard as junior mate ("jungmand")
  from the training ship Georg Stage in 1894 (family genealogy record;
  Link-Lives).
- Emil Ludvig Eduard Gedde (b. 15 November 1875 on Tyrstinggaard; *Danske
  Landbrugskandidater* 1918, nr. 274, and 1944, s. 75, nr. 563): contemporaneous
  newspaper documentation ties an "Eduard Gedde" to Slob Experimental Station,
  St. Croix, in 1918 (The Herald, April 1918); the 1944 biography states
  St. Croix from 1915 and plantageejer in Argentina from 1923 (Eldorado,
  Misiones). An independent 1954 reference work records Eduard Gedde,
  plantageejer, Eldorado, Ridder af Dannebrog 2 May 1953; death notice 19 July
  1954. His exact station role remains open: the official 1918 and 1920 station
  reports name Longfield Smith as agronomist in charge.
- Documented identity conflict: the family's typed genealogy records
  "Emil Ludvig Edvard Gedde" (b. 15 November 1876, d. 1951, emigrated 1922),
  while the printed sources record "Emil Ludvig Eduard Gedde" (b. 15 November
  1875, d. 19 July 1954). The research assesses the two as very likely the same
  person, but the church-book birth entry and an Argentine death record are
  still missing, so the family-record dates are kept unchanged.
- The Gedde name runs through proprietær Edvard Hammer Gedde to captain Ove
  Samuel Gedde (1778–1843), Kronens Regiment, Helsingør — the closest
  documented "kaptajn". Admiral Ove Gjedde, who founded the Trankebar colony in
  1620, carried a nearly identical name, but no source links him to this family;
  the bourgeois officer family Gedde is treated as a different family than the
  extinct noble Gjedde family.

## What the player can learn

1. One photograph is one research document: twelve children, one date, one
   occasion — and provenance of its own.
2. Name similarity is not kinship: Ove Gedde versus admiral Ove Gjedde.
3. Emigration spreads a family across continents — St. Croix, Argentina,
   Shanghai — and every branch needs its own sources.

## Required conclusion

The player matches three brothers to their documented fates. The chapter must
NOT claim kinship with admiral Ove Gjedde, must not overstate Emil Gedde's
St. Croix title, and must keep the Trankebar story labelled as a family
narrative. The photograph is a gameplay object, not a reproduction.

## Historical and visual boundaries

- The farm scene is a schematic gameplay illustration of Dalsgård, Rinkenæs.
- Paula's and Edvard's dialogue is fictionalized from documented sources; no
  verbatim quotation.
- The youngest children's names are hidden in the public research index for
  privacy and are not shown; no information about living persons.
- The Georg Stage loss is stated exactly as the family record states it — no
  invented ship details, no invented scene of the event.

## Open research question

The Trankebar connection (admiral Ove Gjedde, 1620) remains a family narrative:
no source links him to the bourgeois Gedde officer family, so the chapter ends
with that question open. Emil Ludvig Eduard Gedde's exact role at Slob
Experimental Station also remains uafklaret (the 1918/1920 station reports name
Longfield Smith as agronomist in charge), and the 1876/1951 family-record dates
versus the 1875/1954 printed dates are not yet settled against the church book
and an Argentine death record.

## Game data

```game
{
  "id": "ch07",
  "order": 7,
  "title": "Tolv børn og et navn",
  "place": "Dalsgård, Rinkenæs",
  "date": "1895",
  "room": "dalsgaard",
  "worldWidth": 640,
  "objective": "Match brødrene til deres dokumenterede skæbner — og hold navnet adskilt fra slægten.",
  "intro": [
    "Sommeren 1895. En gård i Rinkenæs, tæt på grænsen. På bordet i stuen ligger et fotografi: tolv børn, stive i ryggen, samlet til et sølvbryllup.",
    "I min lommebog har jeg nu tre historier fra træet. Denne her bærer et navn, der kan forveksles — og en kaptajn, som ingen kilde forbinder med familien."
  ],
  "button": [
    "Tolv børn på et fotografi, og mange knapper i stive jakker. Jeg kan ikke sige, at nogen af dem er min.",
    "Navnelighed er ikke slægtskab. Knaplighed er det heller ikke. Knappen bliver i lommen."
  ],
  "epilogue": [
    "Tre brødre, tre verdensdele: premierløjtnanten. Plantageejeren i Argentina efter St. Croix. Olaf, der drog til Shanghai.",
    "Ove er med på sin egen måde: fotografiet viser alle tolv børn i 1895 — året efter, at han blev skyllet over bord. Familien tæller ham med. Det gør vi også.",
    "Og Trankebar? En admiral med næsten samme navn, mere end to hundrede år tidligere. En familiefortælling, intet bevis. Navnelighed er ikke slægtskab — det er lommebogens vigtigste regel."
  ],
  "conclusion": "Dokumenteret: familiebilledet fra 1895 viser alle tolv børn af Edvard Hammer Gedde og Mathilde Ludvigsen (gift 8. juli 1870, Næstved) — formentlig en gave til sølvbryllupet; Ove Gedde (f. 31.3.1877) skyllet over bord som jungmand fra skoleskibet Georg Stage i 1894; Emil Ludvig Eduard Gedde knyttet til Slob Experimental Station på St. Croix (underskriften 'Eduard Gedde' i The Herald, april 1918; forsøg 1915–22 ifølge biografien — men Longfield Smith var agronomist in charge i 1918/1920), plantageejer i Eldorado, Misiones, fra 1923, Ridder af Dannebrog 2.5.1953. Familieoplysning: Trankebar-forbindelsen til admiral Ove Gjedde (1620) er en familiefortælling — ingen kilde forbinder ham med den borgerlige officersslægt Gedde; kaptajn Ove Samuel Gedde (1778–1843, Kronens Regiment, Helsingør) er den nærmeste dokumenterede 'kaptajn'. Spørgsmålet om navnets slægtskab forbliver uafklaret, og Emils præcise rolle ved forsøgsstationen forbliver uafklaret.",
  "keepsake": {
    "id": "gedde-photo-1895",
    "name": "Minde om familiebilledet, 1895"
  },
  "notes": [
    "[DOKUMENTERET] Familien Gedde (maskinskrevet slægtsopgørelse, familiens eksemplar): familiebilledet fra 1895 med alle 12 børn, formentlig til Edvard Hammer Gedde og Mathilde Ludvigsens sølvbryllup (gift 8.7.1870, Sankt Peders Kirke, Næstved).",
    "[DOKUMENTERET] Ove Gedde (f. 31.3.1877): skyllet over bord som jungmand fra skoleskibet 'Georg Stage' i 1894 (slægtsopgørelsen; Link-Lives).",
    "[DOKUMENTERET] Emil Ludvig Eduard Gedde (f. 15.11.1875, Tyrstinggaard; Danske Landbrugskandidater 1918 nr. 274 og 1944 s. 75): 'Eduard Gedde' underskriver meddelelse fra Slob Experimental Station, St. Croix, april 1918 (The Herald); plantageejer i Eldorado, Misiones, fra 1923; Ridder af Dannebrog 2.5.1953; død 19.7.1954. USA's officielle stationsrapporter 1918/1920 navngiver Longfield Smith som agronomist in charge — Geddes præcise rolle er uafklaret.",
    "[FORTOLKNING] Identitetskonflikt: familiens slægtsopgørelse skriver 'Emil Ludvig Edvard Gedde' (f. 1876, d. 1951, udvandret 1922); de trykte kilder skriver 'Emil Ludvig Eduard Gedde' (f. 1875, d. 1954, Argentina fra 1923). Forskningen vurderer dem som meget sandsynligt samme person — men kirkebogens fødselsindførsel og en argentinsk dødsakt mangler stadig, så familiedatoerne beholdes uændret.",
    "[FAMILIEOPLYSNING] Trankebar-forbindelsen: admiral Ove Gjedde grundlagde kolonien 1620 og bar et næsten enslydende navn — men ingen kilde viser, at han hører til slægten. Den borgerlige officersslægt Gedde regnes for en anden familie end den uddøde adelsslægt Gjedde. Nærmeste dokumenterede kaptajn: Ove Samuel Gedde (1778–1843), Kronens Regiment, Helsingør."
  ],
  "npcs": [
    {
      "id": "paula",
      "base": "woman",
      "name": "Paula — 'Laue'",
      "x": 180,
      "look": {
        "hair": "#5a3a24",
        "cloth": "#6e5560",
        "accent": "#d8c8a8",
        "boot": "#3a2c22",
        "skin": "#e8b088"
      },
      "dialog": [
        "Jeg hedder Paula, men familien kalder mig Laue. Nummer otte af tolv — født i Tamdrup i 1880.",
        "Fotografiet er en gave til far og mors sølvbryllup: femogtyve år efter vielsen i Næstved, den 8. juli 1870. Alle tolv børn er med.",
        "Ove Frederik skal op i militæret. Emil ud i verden — St. Croix og siden Argentina. Olaf til Shanghai. Kan du holde skæbnerne fra hinanden?"
      ],
      "after": [
        "Tolv år senere stod jeg selv som brud — og siden som gårdkone på Dalsgård, mens familien voksede i flere retninger på én gang."
      ],
      "routine": [
        {
          "wait": 4
        },
        {
          "walk": 214
        },
        {
          "anim": "work",
          "t": 3,
          "face": 1
        },
        {
          "walk": 180
        },
        {
          "wait": 2
        }
      ]
    },
    {
      "id": "edvard",
      "base": "elder",
      "name": "Edvard Hammer Gedde",
      "x": 430,
      "look": {
        "hair": "#9a9aa0",
        "cloth": "#3c4048",
        "accent": "#5a4a3a",
        "boot": "#22242a",
        "skin": "#d8b090"
      },
      "dialog": [
        "Edvard Hammer Gedde, proprietær. Mellemnavnet fik jeg efter min fars plejefar — sognepræsten i Herlufmagle.",
        "Kaptajnen i slægten? Det er Ove Samuel Gedde, 1778–1843, Kronens Regiment i Helsingør. En borgerlig officer — ikke adel.",
        "Admiralen i Trankebar, Ove Gjedde, 1620: næsten samme navn, ingen kilde forbinder ham med os. Familien fortæller historien gerne. Jeg beder om beviset først."
      ],
      "after": [
        "Et navn er et navn. Slægten er, hvad dokumenterne viser. Hold fast i forskellen — den er hele forskellen."
      ],
      "routine": [
        {
          "wait": 2
        },
        {
          "walk": 452
        },
        {
          "anim": "write",
          "t": 4,
          "face": 1
        },
        {
          "walk": 430
        },
        {
          "face": -1,
          "t": 3
        }
      ]
    }
  ],
  "props": [
    {
      "type": "tree",
      "x": 60
    },
    {
      "type": "fence",
      "x": 100
    },
    {
      "type": "cart",
      "x": 270
    },
    {
      "type": "well",
      "x": 350
    },
    {
      "type": "table",
      "x": 470
    },
    {
      "type": "sign",
      "x": 622,
      "text": "DALSGÅRD"
    }
  ],
  "hotspots": [
    {
      "id": "family-photo",
      "x": 370,
      "label": "Fotografiet fra 1895",
      "prompt": "Undersøg fotografiet",
      "actions": [
        {
          "say": {
            "who": "Johannes",
            "lines": [
              "Et fotografi fra 1895: alle tolv børn af Edvard Hammer Gedde og Mathilde Ludvigsen, samlet til sølvbryllupet.",
              "Femogtyve år, tolv børn, ét kamera. Hvis et dokument kan holde en hel familie i ét halvt minut, er det sådan et billede."
            ]
          }
        },
        {
          "puzzle": "soeskende"
        }
      ]
    },
    {
      "id": "the-name",
      "x": 490,
      "label": "Navnet Gedde",
      "prompt": "Gennemgå navnet",
      "actions": [
        {
          "say": {
            "who": "Johannes",
            "lines": [
              "Edvard Hammer Gedde. Kaptajn Ove Samuel Gedde, 1778–1843, Helsingør. Det er dokumenterede navne på den dokumenterede linje.",
              "Og så admiral Ove Gjedde, Trankebar 1620. Næsten ens navn. Ingen kilde forbinder ham med os. Familieoplysning på den ene side — ingen kilde på den anden."
            ]
          }
        },
        {
          "note": "[FAMILIEOPLYSNING] Trankebar-forbindelsen til admiral Ove Gjedde (1620) er en familiefortælling. Den borgerlige officersslægt Gedde regnes for en anden familie end den uddøde adelsslægt Gjedde — indtil et bevis dukker op."
        }
      ]
    },
    {
      "id": "georg-stage",
      "x": 140,
      "label": "Skoleskibet Georg Stage",
      "prompt": "Tænk på Ove",
      "actions": [
        {
          "say": {
            "who": "Johannes",
            "lines": [
              "Ove, født 1877. Jungmand på skoleskibet Georg Stage. Skyllet over bord i 1894 — året før fotografiet.",
              "Billedet viser alle tolv. Hvordan familien tog ham med på det, er ikke dokumenteret. At de tæller ham med — det er det."
            ]
          }
        }
      ]
    },
    {
      "id": "dalsgaard",
      "x": 230,
      "label": "Dalsgård",
      "prompt": "Se på gården",
      "actions": [
        {
          "say": {
            "who": "Johannes",
            "lines": [
              "Paula giftede sig i 1907 med Jens Jensen, gårdejer her på Dalsgård i Rinkenæs. Familiens beretning tæller syv børn.",
              "De yngstes navne er skjult i forskningen af hensyn til privatlivet. Det respekterer vi — også i et spil."
            ]
          }
        }
      ]
    },
    {
      "id": "door-stuen",
      "x": 556,
      "kind": "door",
      "label": "Stuehuset",
      "prompt": "Gå ind i stuen",
      "actions": [
        {
          "goto": "stuen",
          "x": 40
        }
      ]
    }
  ],
  "puzzles": {
    "soeskende": {
      "type": "match",
      "title": "Brødrenes skæbner",
      "brief": "Sæt hver bror ved den skæbne, familiens slægtsopgørelse skriver ham ind i.",
      "wrongFeedback": "Passer ikke helt. Tjek slægtsopgørelsen igen — navnene ligner hinanden, skæbnerne gør ikke.",
      "left": [
        {
          "id": "l-ovef",
          "label": "Ove Frederik"
        },
        {
          "id": "l-emil",
          "label": "Emil Ludvig Eduard"
        },
        {
          "id": "l-olaf",
          "label": "Olaf"
        }
      ],
      "right": [
        {
          "id": "r-lojtnant",
          "label": "Blev premierløjtnant"
        },
        {
          "id": "r-argentina",
          "label": "Plantageejer i Argentina — efter St. Croix"
        },
        {
          "id": "r-shanghai",
          "label": "Drog til Shanghai"
        }
      ],
      "solution": [
        [
          "l-ovef",
          "r-lojtnant"
        ],
        [
          "l-emil",
          "r-argentina"
        ],
        [
          "l-olaf",
          "r-shanghai"
        ]
      ],
      "success": [
        "Ove Frederik: premierløjtnant. Emil Ludvig Eduard: St. Croix og siden plantageejer i Argentina. Olaf: Shanghai.",
        "Tre brødre, tre kontinenter — og én dokumenteret slægtsopgørelse at vende tilbage til."
      ],
      "note": "[DOKUMENTERET] Brødrenes skæbner ifølge familiens slægtsopgørelse 'Familien Gedde' samt Danske Landbrugskandidater 1918 nr. 274 / 1944 nr. 563 (St. Croix fra 1915; Argentina fra 1923; Ridder af Dannebrog 2.5.1953). Geddes præcise rolle ved Slob Experimental Station er uafklaret (stationsrapporterne 1918/1920: Longfield Smith, agronomist in charge).",
      "successWho": "Johannes"
    }
  },
  "final": {
    "x": 630,
    "label": "Tilbage til nutiden",
    "requires": [
      "soeskende"
    ],
    "lockedSay": [
      "Fotografiet ligger på bordet. Brødrenes skæbner skal i orden først."
    ],
    "say": [
      "Tre slægtslinjer, tre gåder, tre konklusioner med kildehenvisninger. Lommebogen er vokset — og mangler stadig svar.",
      "Familiens historier fortsætter. Nu ved jeg, hvordan de skrives: fra kilderne, én ad gangen, og aldrig hurtigere, end beviserne kan gå."
    ]
  },
  "critters": [
    {
      "type": "goose",
      "x": 300,
      "range": 18
    },
    {
      "type": "goose",
      "x": 318,
      "range": 18
    },
    {
      "type": "dog",
      "x": 400,
      "range": 40
    },
    {
      "type": "hen",
      "x": 110,
      "range": 20
    }
  ],
  "scenes": {
    "stuen": {
      "title": "Storstuen på Dalsgård",
      "room": "storstue",
      "worldWidth": 320,
      "critters": [
        {
          "type": "cat",
          "x": 110,
          "range": 14
        }
      ],
      "hotspots": [
        {
          "id": "stuen-door",
          "x": 30,
          "kind": "door",
          "label": "Døren",
          "prompt": "Gå ud på gårdspladsen",
          "actions": [
            {
              "goto": "main",
              "x": 556
            }
          ]
        },
        {
          "id": "stuen-mirror",
          "x": 128,
          "kind": "ambience",
          "label": "Spejlet",
          "prompt": "Se i spejlet",
          "actions": [
            {
              "say": {
                "who": "Johannes",
                "lines": [
                  "Et spejl over bordenden. Et fotografi tages ikke hver dag — i dag skal alle se ordentlige ud."
                ]
              }
            }
          ]
        },
        {
          "id": "stuen-table",
          "x": 182,
          "kind": "ambience",
          "label": "Festbordet",
          "prompt": "Se på festbordet",
          "actions": [
            {
              "say": {
                "who": "Johannes",
                "lines": [
                  "Hvid dug, lys og kage. Et sølvbryllup samler familien — tolv børn omkring ét bord.",
                  "Bordet er spillets illustration. Fotografiet er det, der er bevaret."
                ]
              }
            }
          ]
        },
        {
          "id": "stuen-stove",
          "x": 262,
          "kind": "ambience",
          "label": "Kakkelovnen",
          "prompt": "Se på kakkelovnen",
          "actions": [
            {
              "say": {
                "who": "Johannes",
                "lines": [
                  "Kakkelovnen er kold. Det er sommer, og døren står åben ud mod gården."
                ]
              }
            }
          ]
        },
        {
          "id": "stuen-clock",
          "x": 296,
          "kind": "ambience",
          "label": "Stueuret",
          "prompt": "Se på stueuret",
          "actions": [
            {
              "say": {
                "who": "Johannes",
                "lines": [
                  "Uret tikker. Sommeren 1895 — og i stuen står tiden stille et øjeblik."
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
