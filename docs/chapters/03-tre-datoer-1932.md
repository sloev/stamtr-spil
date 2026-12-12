# Kapitel 03 — Tre datoer (forår/sommer 1932)

## Research basis

Based on the public, curated genealogy repository `sloev/tree`, pinned to tree
commit `be10c04ef78e790c7faee348b6e4e10237b81a86`.
Primary reference: `docs/chapters/lorenz-1932.md` (section 1, marginal note; section 3,
family account).

Documented facts used in this chapter:
- A declaration dated 5 April 1932 (Wilhelm Krogh following the declaration).
- A court decision dated 10 June 1932.
- A marginal note dated 11 July in the birth register recording Wilhelm Krogh as father.
- The family's typed account and handwritten chart identify Sophus Petersen as the
  biological father and say Wilhelm accepted paternity — a family claim, not proof.

## What the player can learn

1. Three dates, three documents: declaration (5 April), court decision (10 June),
   marginal note (11 July).
2. A source can be YOUNGER than the event it describes: the 11 July note confirms the
   April declaration and the June decision.
3. Three roles must stay separate: the registered/legal father (Wilhelm Krogh), the
   family-attributed biological father (Sophus Petersen — family claim), and the
   social father — whoever raises the child.

## Required conclusion

The player sorts the events and the documents, and ends with the three roles kept
distinct. The game never states who the biological father WAS. Wilhelm is only
"registered father", Sophus is only "family-attributed father".

## Historical and visual boundaries

- The coast scene is schematic; the court notice is a gameplay prop, not a real
  document facsimile (the court decision text has not been inspected).
- Wilhelm's dialogue is fictionalized; his documented role is the declaration and the
  registered paternity. No verbatim quotation.
- The family account is presented as a family source with its own provenance tag.

## Open research question

The paternity case itself — the full declaration, judgment and testimony remain
missing from the public research summary. Chapter 4 takes the search to the archive.

## Game data

```game
{
  "id": "ch03",
  "order": 3,
  "title": "Tre datoer",
  "place": "Snogbæk",
  "date": "april–juli 1932",
  "room": "coast",
  "worldWidth": 660,
  "objective": "Sortér datoerne og lær at holde de tre roller adskilt.",
  "intro": [
    "Forår ved kysten. Havet hvirbler bag diget, og en kystvej fører fra Snogbæk ind mod Egernsund.",
    "I min lomme ligger bedstemors maskinskrevne beretning. I margenen på en anden bog — fødselsregistret — venter tre datoer."
  ],
  "button": [
    "Der er salt på knappen fra blæsten ved diget. Jeg gnider stjernemærket rent med tommelfingeren.",
    "Tre datoer at finde. Knappen har ingen dato. Den ligger bare i lommen og venter."
  ],
  "epilogue": [
    "Tre datoer i orden: erklæringen 5. april, dommen 10. juni, marginalnoten 11. juli.",
    "Tre roller, adskilt: den registrerede far, den familie-tillagte far — og den sociale far, den der vokser op med drengen.",
    "Og et spørgsmål, som ingen kilde kan svare på: hvem var den biologiske far? Det spørgsmål bor i arkivet."
  ],
  "conclusion": "Biologisk faderskab forbliver uafklaret. Dokumenteret: Wilhelm Krogh ført som (registreret/juridisk) far via erklæring 5.4.1932, dom 10.6.1932 og marginalnote 11.7.1932. Familieoplysning: familien tillægger Sophus Petersen det biologiske faderskab — en hypotese, ikke bevis. De tre roller holdes adskilt, og spillet udpeger aldrig en 'rigtig' far.",
  "keepsake": {
    "id": "margin-note",
    "name": "Afskrift af marginalnoten, 11. juli 1932"
  },
  "notes": [
    "[DOKUMENTERET] Erklæring dateret 5. april 1932; rettens afgørelse dateret 10. juni 1932; marginalnote i fødselsregistret dateret 11. juli 1932 føres Wilhelm Krogh som far.",
    "[FAMILIEOPLYSNING] Familiens maskinskrevne beretning udpeger Sophus Petersen som biologisk far og fortæller, at Wilhelm accepterede faderskabet. Det er familiens hypotese — ikke dokumenteret bevis.",
    "[FORTOLKNING] Tre roller adskilles: registreret far (Wilhelm Krogh), familie-tillagt biologisk far (Sophus Petersen), social far (den, der vokser op med drengen)."
  ],
  "npcs": [
    {
      "id": "wilhelm",
      "base": "man",
      "name": "Wilhelm Krogh",
      "x": 210,
      "look": {
        "hair": "#3a3028",
        "cloth": "#31424e",
        "accent": "#6e5040",
        "boot": "#22201c",
        "skin": "#d8a878"
      },
      "dialog": [
        "Du igen. Fra den anden side af tiden. Sidder du fast på noget?",
        "Jeg skrev under den 5. april. En erklæring, så sagen kan gå til dommen. Drengen skal have et navn i bogen — det er det, en erklæring er til.",
        "Dommen kom den 10. juni. Og den 11. juli skriver registerkontoret mig ind i margenen.",
        "Familien taler om Sophus. Jeg ved, hvad familien siger. Bogen siger noget andet — og bogen er den, der bliver."
      ],
      "after": [
        "Tre datoer og tre roller. Hold dem adskilt, så længe du søger. Det er det ærligste, et arkiv kan lære dig."
      ],
      "routine": [
        {
          "walk": 250
        },
        {
          "anim": "work",
          "t": 4,
          "face": 1
        },
        {
          "walk": 210
        },
        {
          "wait": 3
        }
      ]
    },
    {
      "id": "budet",
      "base": "man",
      "name": "Retsbudet",
      "x": 395,
      "look": {
        "hair": "#4a4438",
        "cloth": "#3a3442",
        "accent": "#1e1c24",
        "boot": "#26242c",
        "skin": "#e0b090"
      },
      "dialog": [
        "Dommen kom den 10. juni. Afgørelsen sendes til registerkontoret — og margenen skal opdateres inden den 11. juli.",
        "Datoerne spiller sammen. Erklæring, dom, marginalnote. Hvis du kan sortere dem, kan du læse hele sagen."
      ],
      "after": [
        "Godt sorteret. Nu kan du forklare nogen hele forløbet — på under et minut."
      ]
    }
  ],
  "props": [
    {
      "type": "boat",
      "x": 175
    },
    {
      "type": "net",
      "x": 275
    },
    {
      "type": "sign",
      "x": 330,
      "text": "SNOGBÆK"
    },
    {
      "type": "papers",
      "x": 600
    }
  ],
  "hotspots": [
    {
      "id": "court-notice",
      "x": 440,
      "label": "Opslaget ved døren",
      "prompt": "Læs opslaget",
      "actions": [
        {
          "say": {
            "who": "Johannes",
            "lines": [
              "Et forkromet skilt ved døren: 'RETTENS AFGØRELSE — SAG NR. …'. Tallet er udslettet af regn.",
              "Men datoen står klar: 10. juni 1932. Og i margenen på en bog i Egernsund venter 11. juli.",
              "Jeg har fire hændelser og fire dokumenter. Lad os se, hvad der kom først."
            ]
          }
        },
        {
          "puzzle": "dates"
        }
      ]
    },
    {
      "id": "family-paper",
      "x": 600,
      "label": "Bedstemors beretning",
      "prompt": "Læs familiepapiret",
      "actions": [
        {
          "say": {
            "who": "Johannes",
            "lines": [
              "Bedstemors maskinskrevne ord er tydelige: 'Familien ved, at det var Sophus. Wilhelm tog ansvaret og accepterede faderskabet.'",
              "Det er familiens egen beretning. Den skal i lommebogen med sit eget mærke: familieoplysning — ikke bevis."
            ]
          }
        },
        {
          "note": "[FAMILIEOPLYSNING] Familiens beretning udpeger Sophus Petersen som biologisk far; Wilhelm accepterede faderskabet. Hypotese — ikke dokumenteret."
        }
      ]
    },
    {
      "id": "net-spot",
      "x": 275,
      "label": "Garnstativet",
      "prompt": "Undersøg garnstativet",
      "actions": [
        {
          "say": {
            "who": "Johannes",
            "lines": [
              "Garnet tørrer i forårsvinden. Knuderne er slået af nogen, der gør det hundrede gange om dagen."
            ]
          }
        }
      ]
    },
    {
      "id": "door-fisk",
      "x": 470,
      "kind": "door",
      "label": "Fiskerhuset",
      "prompt": "Gå ind i fiskerhuset",
      "actions": [
        {
          "goto": "fiskerhuset",
          "x": 40
        }
      ]
    },
    {
      "id": "boat-spot",
      "x": 175,
      "kind": "ambience",
      "label": "Jollen",
      "prompt": "Se på jollen",
      "actions": [
        {
          "say": {
            "who": "Johannes",
            "lines": [
              "Jollen er trukket op over tangranden. Årerne ligger klar, som om nogen bare er gået op efter kaffe."
            ]
          }
        }
      ]
    }
  ],
  "puzzles": {
    "dates": {
      "type": "order",
      "title": "Sortér sagen",
      "objective": "Sortér hændelserne og dokumenterne kronologisk.",
      "rounds": [
        {
          "prompt": "Sortér hændelserne — ældst først.",
          "cards": [
            {
              "id": "e-birth",
              "label": "Lorenz fødes (12. januar 1932)"
            },
            {
              "id": "e-decl",
              "label": "Erklæringen (5. april 1932)"
            },
            {
              "id": "e-court",
              "label": "Dommen (10. juni 1932)"
            },
            {
              "id": "e-note",
              "label": "Marginalnoten (11. juli 1932)"
            }
          ],
          "solution": [
            "e-birth",
            "e-decl",
            "e-court",
            "e-note"
          ],
          "wrongFeedback": "Rækkefølgen passer ikke. Se på datoerne i parentes — og husk: fødslen kommer først."
        },
        {
          "prompt": "Sortér dokumenterne — efter hvornår de blev SKREVET.",
          "cards": [
            {
              "id": "d-reg",
              "label": "Fødselsindførslen (skrevet 12. januar)"
            },
            {
              "id": "d-decl",
              "label": "Erklæringen (skrevet 5. april)"
            },
            {
              "id": "d-court",
              "label": "Dommen (skrevet 10. juni)"
            },
            {
              "id": "d-note",
              "label": "Marginalnoten (skrevet 11. juli)"
            }
          ],
          "solution": [
            "d-reg",
            "d-decl",
            "d-court",
            "d-note"
          ],
          "wrongFeedback": "Næsten. Dokumenterne er skrevet i en anden rækkefølge end du tror — følg skrivedatoerne."
        }
      ],
      "success": [
        "Marginalnoten er SKREVET den 11. juli — men den BEKRÆFTER erklæringen fra 5. april og dommen fra 10. juni.",
        "En kilde kan være yngre end den hændelse, den fortæller om. Sådan arbejder arkiverne.",
        "Og tre roller adskilles nu: Wilhelm er den registrerede far. Sophus er den familie-tillagte far. Den sociale far er den, der vokser op med Lorenz."
      ],
      "note": "[DOKUMENTERET] 5.4.1932 erklæring; 10.6.1932 dom; 11.7.1932 marginalnote (Wilhelm Krogh ført som far). Marginalnoten er yngre end de hændelser, den bekræfter.",
      "successWho": "Johannes"
    }
  },
  "final": {
    "x": 645,
    "label": "Kystvejen",
    "requires": [
      "dates"
    ],
    "lockedSay": [
      "Budet nikker mod døren. Sagen er ikke sorteret endnu."
    ],
    "say": [
      "Tre datoer. Tre roller. Og ét spørgsmål, ingen kilde kan svare på: hvem var den biologiske far?",
      "Det spørgsmål bor ikke her på kysten. Det bor i arkivet. Nutiden venter."
    ]
  },
  "critters": [
    {
      "type": "dog",
      "x": 300,
      "range": 40
    }
  ],
  "scenes": {
    "fiskerhuset": {
      "title": "Fiskerhuset",
      "room": "fishhouse",
      "worldWidth": 280,
      "critters": [
        {
          "type": "cat",
          "x": 236,
          "range": 14
        }
      ],
      "hotspots": [
        {
          "id": "fisk-door",
          "x": 30,
          "kind": "door",
          "label": "Døren",
          "prompt": "Gå ud til kysten",
          "actions": [
            {
              "goto": "main",
              "x": 470
            }
          ]
        },
        {
          "id": "fisk-window",
          "x": 84,
          "kind": "ambience",
          "label": "Vinduet",
          "prompt": "Se på vinduet",
          "actions": [
            {
              "say": {
                "who": "Johannes",
                "lines": [
                  "Gennem ruden: fjorden, blank som tin. En måge sidder helt stille på en pæl."
                ]
              }
            }
          ]
        },
        {
          "id": "fisk-nets",
          "x": 140,
          "kind": "ambience",
          "label": "Garnene",
          "prompt": "Se på garnene",
          "actions": [
            {
              "say": {
                "who": "Johannes",
                "lines": [
                  "Garn hænger fra loftet til tørre. Korkflåd og blyline — hver knude slået med vante fingre."
                ]
              }
            }
          ]
        },
        {
          "id": "fisk-oilskin",
          "x": 214,
          "kind": "ambience",
          "label": "Olietøjet",
          "prompt": "Se på olietøjet",
          "actions": [
            {
              "say": {
                "who": "Johannes",
                "lines": [
                  "Gult olietøj og en sydvest på knagen. Det har været ude i mere end én storm."
                ]
              }
            }
          ]
        },
        {
          "id": "fisk-stove",
          "x": 250,
          "kind": "ambience",
          "label": "Ovnen",
          "prompt": "Se på ovnen",
          "actions": [
            {
              "say": {
                "who": "Johannes",
                "lines": [
                  "Kedlen på ovnen er stadig varm. Her drikker man kaffe, før man går på vandet."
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
