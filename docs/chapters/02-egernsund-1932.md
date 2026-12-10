# Kapitel 02 — Klokken halv seks om morgenen (Egernsund, 12. januar 1932)

## Research basis

Based on the public, curated genealogy repository `sloev/tree`, pinned to tree
commit `be10c04ef78e790c7faee348b6e4e10237b81a86`.
Primary reference: `docs/chapters/lorenz-1932.md` (section 1, civil registration).

Documented facts used in this chapter:
- Egernsund civil birth register, 1932 no. 4 (Rigsarkivet Arkivalieronline,
  BSID 37658, image 125), records Lorenz's birth on 12 January 1932 at 05:30.
- Full name: Lorenz Heinrich Frederiksen.
- The marginal note of 11 July (next chapter) records Wilhelm Krogh as father.

## What the player can learn

1. A civil birth register entry has fixed fields: name, date, time.
2. Transcription discipline: write what the book says, not what memory remembers.
3. The register leaves room in the margin — the story continues there.

## Required conclusion

The player learns WHAT the register says (name, date, time, register number).
The father question is NOT touched in this chapter.

## Historical and visual boundaries

- The street is a schematic gameplay illustration combining home and register office;
  not a reconstruction of Egernsund 1932.
- The clerk is fictional gameplay framing. Else's lines are fictionalized from the
  documented birth record, never presented as quotation.
- No medical detail beyond what the record states.

## Open research question

None in this chapter — the register entry is fully documented. The paternity case
itself is handled honestly in chapters 3 and 4.

## Game data

```game
{
  "id": "ch02",
  "order": 2,
  "title": "Klokken halv seks om morgenen",
  "place": "Egernsund",
  "date": "12. januar 1932",
  "room": "street",
  "worldWidth": 620,
  "objective": "Få Lorenz indført i fødselsregistret — skriv det, bogen siger.",
  "intro": [
    "Mørket er stadigt blåt. En lampe brænder i vinduet til venstre, og et nyfødt skrig skærer igennem stilheden.",
    "Klokken er halv seks om morgenen, den 12. januar 1932. Verden har lige fået en ny indbygger — og registret venter på ham."
  ],
  "button": [
    "Knappen er kold i januarnatten. Stjernemærket fanger lyset fra lampen i vinduet.",
    "Den var med på gården i Nybøl. Nu er den med her. Mere ved jeg ikke om den."
  ],
  "epilogue": [
    "Navnet står nu med blæk: Lorenz Heinrich Frederiksen, født 12. januar 1932 kl. 05:30. Egernsund civile fødselsregister, nr. 4.",
    "I margenen er der plads til noget mere. Noten kommer først til sommer — og den ændrer, hvad hele familien troede."
  ],
  "conclusion": "Fødslen er dokumenteret: Lorenz Heinrich Frederiksen, født 12. januar 1932 kl. 05:30, indført i Egernsund civile fødselsregister 1932 nr. 4 (BSID 37658, billede 125). Kapitlet oplyser kun, hvad registret selv siger.",
  "keepsake": {
    "id": "register-slip",
    "name": "Afskrift af fødselsindførslen, Egernsund 1932 nr. 4"
  },
  "notes": [
    "[DOKUMENTERET] Egernsund civile fødselsregister 1932 nr. 4 (Rigsarkivet, Arkivalieronline, BSID 37658, billede 125): Lorenz Heinrich Frederiksen født 12. januar 1932 kl. 05:30. Marginalnoten af 11. juli 1932 føres Wilhelm Krogh som far — se kapitel 3."
  ],
  "npcs": [],
  "props": [
    {
      "type": "crate",
      "x": 258
    },
    {
      "type": "crate",
      "x": 271
    }
  ],
  "hotspots": [
    {
      "id": "birth-window",
      "x": 140,
      "label": "Fødselsværelset",
      "prompt": "Se ind ad vinduet",
      "actions": [
        {
          "say": {
            "who": "Johannes",
            "lines": [
              "Gennem det oplyste vindue: en lampe, et vasket barn og en vældig stille lykke.",
              "Jeg hører min egen families historie trække vejret. Den er lige så ny som klokken halv seks."
            ]
          }
        }
      ]
    },
    {
      "id": "street-lamp",
      "x": 300,
      "label": "Lygtepælen",
      "prompt": "Undersøg lygtepælen",
      "actions": [
        {
          "say": {
            "who": "Johannes",
            "lines": [
              "Lyset flakker i vintermorgenen. Snøen knirker under mine støvler, når jeg venter med Else."
            ]
          }
        }
      ],
      "kind": "ambience"
    },
    {
      "id": "door-hjem",
      "x": 178,
      "kind": "door",
      "label": "Huset",
      "prompt": "Gå ind til Else",
      "actions": [
        {
          "goto": "hjemmet",
          "x": 40
        }
      ]
    },
    {
      "id": "door-kontor",
      "x": 444,
      "kind": "door",
      "label": "Registerkontoret",
      "prompt": "Gå ind på kontoret",
      "actions": [
        {
          "goto": "kontoret",
          "x": 40
        }
      ]
    }
  ],
  "puzzles": {
    "register": {
      "type": "slot",
      "title": "Skriv indførslen af",
      "brief": "FACSIMILEKORTET: Lorenz Heinrich Frederiksen. Født den 12. januar 1932, klokken halv seks om morgenen.",
      "template": "Egernsund civile fødselsregister 1932, nr. 4: {0} — født {1} kl. {2}",
      "blanks": [
        {
          "options": [
            "Lorenz Heinrich Frederiksen",
            "Lorenz Henrik Frederiksen",
            "Lorentz Heinrich Petersen"
          ],
          "correct": "Lorenz Heinrich Frederiksen"
        },
        {
          "options": [
            "12. januar 1932",
            "11. januar 1932",
            "12. juni 1932"
          ],
          "correct": "12. januar 1932"
        },
        {
          "options": [
            "05:30",
            "05:03",
            "15:30"
          ],
          "correct": "05:30"
        }
      ],
      "wrongFeedback": "Næsten — men facsimilekortet bestemmer. Tjek stavemåde, dato og klokkeslæt igen.",
      "success": [
        "Lorenz Heinrich Frederiksen. Født 12. januar 1932 kl. 05:30. Indført som nr. 4.",
        "I margenen er der plads til noget mere. Det kommer først til sommer."
      ],
      "note": "[DOKUMENTERET] Fødselsindførslen: Lorenz Heinrich Frederiksen, 12.1.1932 kl. 05:30, Egernsund civile fødselsregister 1932 nr. 4 (BSID 37658, billede 125).",
      "successWho": "Johannes"
    }
  },
  "final": {
    "x": 600,
    "label": "Vintervejen",
    "requires": [
      "register"
    ],
    "lockedSay": [
      "Kontoret har bogen endnu. Indførslen skal skrives af først."
    ],
    "say": [
      "Navnet står nu med blæk. Klokken er halv syv, og snøen falder tættere.",
      "Forår 1932 venter med tre datoer — erklæring, dom og en marginalnote. Jeg skal se dem alle tre."
    ]
  },
  "critters": [
    {
      "type": "cat",
      "x": 262,
      "range": 20
    }
  ],
  "scenes": {
    "hjemmet": {
      "title": "Fødselsstuen",
      "room": "birthroom",
      "worldWidth": 280,
      "npcs": [
        {
          "id": "else2",
          "base": "woman",
          "name": "Else",
          "x": 172,
          "look": {
            "hair": "#6b3a20",
            "cloth": "#7a4a52",
            "accent": "#e8e0d0",
            "boot": "#3a2c22",
            "skin": "#e8b088"
          },
          "dialog": [
            "Han er her. Klokken er halv seks om morgenen, og verden har ham nu.",
            "Lorenz hedder han. Lorenz Heinrich Frederiksen. Så lille en hånd kan ikke engang holde min finger fast.",
            "Registerkontoret åbner snart. Jeg vil have ham indført, mens alt det her er varmt. Vil du følge med over?"
          ],
          "after": [
            "Nu står navnet med blæk. En dag læser han det selv — eller måske en, der kommer efter os."
          ],
          "routine": [
            {
              "wait": 4
            },
            {
              "walk": 182
            },
            {
              "anim": "reach",
              "t": 2,
              "face": 1
            },
            {
              "walk": 172
            },
            {
              "wait": 3
            }
          ]
        }
      ],
      "hotspots": [
        {
          "id": "hjem-door",
          "x": 30,
          "kind": "door",
          "label": "Døren",
          "prompt": "Gå ud på gaden",
          "actions": [
            {
              "goto": "main",
              "x": 178
            }
          ]
        },
        {
          "id": "hjem-wash",
          "x": 78,
          "kind": "ambience",
          "label": "Vaskefadet",
          "prompt": "Se på vaskefadet",
          "actions": [
            {
              "say": {
                "who": "Johannes",
                "lines": [
                  "Vandet i fadet er stadig lunt. Her er vasket hænder for ganske nylig."
                ]
              }
            }
          ]
        },
        {
          "id": "hjem-bed",
          "x": 130,
          "kind": "ambience",
          "label": "Sengen",
          "prompt": "Se på sengen",
          "actions": [
            {
              "say": {
                "who": "Johannes",
                "lines": [
                  "Dynen er syet af mange farvede lapper. Den har varmet mere end én vinternat."
                ]
              }
            }
          ]
        },
        {
          "id": "hjem-cradle",
          "x": 206,
          "kind": "ambience",
          "label": "Vuggen",
          "prompt": "Se på vuggen",
          "actions": [
            {
              "say": {
                "who": "Johannes",
                "lines": [
                  "Han sover. En lille knyttet hånd over dynen. Få timer gammel — og allerede en del af alle mine papirer."
                ]
              }
            }
          ]
        },
        {
          "id": "hjem-window",
          "x": 256,
          "kind": "ambience",
          "label": "Vinduet",
          "prompt": "Se på vinduet",
          "actions": [
            {
              "say": {
                "who": "Johannes",
                "lines": [
                  "Sneen falder stille på gaden. Herinde er der varmt af lampen."
                ]
              }
            }
          ]
        }
      ]
    },
    "kontoret": {
      "title": "Registerkontoret",
      "room": "office",
      "worldWidth": 320,
      "npcs": [
        {
          "id": "clerk",
          "base": "man",
          "name": "Kontorist Anders",
          "x": 196,
          "look": {
            "hair": "#5a5248",
            "cloth": "#3c4048",
            "accent": "#2e3238",
            "boot": "#22242a",
            "skin": "#d8b090"
          },
          "dialog": [
            "Egernsund civile fødselsregister, årgang 1932. Ja — barnet fra i nat. Nummer fire.",
            "Reglen er enkel: Skriv det ind, som bogen dikterer. Aldrig som hukommelsen husker det. Det er hele hemmeligheden ved arkiver.",
            "Facsimilekortet ligger ved siden af indførslen. Slå op, tjek, skriv."
          ],
          "after": [
            "Pæne bogstaver. Bogen takker — og margenen tager imod resten til sommer."
          ],
          "routine": [
            {
              "anim": "write",
              "t": 5,
              "face": -1
            },
            {
              "walk": 232
            },
            {
              "anim": "reach",
              "t": 2,
              "face": 1
            },
            {
              "walk": 196
            }
          ]
        }
      ],
      "hotspots": [
        {
          "id": "kontor-door",
          "x": 30,
          "kind": "door",
          "label": "Døren",
          "prompt": "Gå ud på gaden",
          "actions": [
            {
              "goto": "main",
              "x": 444
            }
          ]
        },
        {
          "id": "kontor-stove",
          "x": 72,
          "kind": "ambience",
          "label": "Ovnen",
          "prompt": "Se på ovnen",
          "actions": [
            {
              "say": {
                "who": "Johannes",
                "lines": [
                  "Jernovnen gløder. Her har nogen fyret, siden før lygterne blev slukket."
                ]
              }
            }
          ]
        },
        {
          "id": "kontor-clock",
          "x": 108,
          "kind": "ambience",
          "label": "Uret",
          "prompt": "Se på uret",
          "actions": [
            {
              "say": {
                "who": "Johannes",
                "lines": [
                  "Uret på væggen tikker tungt. Kontoret har lige åbnet."
                ]
              }
            }
          ]
        },
        {
          "id": "kontor-calendar",
          "x": 140,
          "kind": "ambience",
          "label": "Kalenderen",
          "prompt": "Se på kalenderen",
          "actions": [
            {
              "say": {
                "who": "Johannes",
                "lines": [
                  "Januar 1932. En enkelt dato er krydset af med rødt."
                ]
              }
            }
          ]
        },
        {
          "id": "register-book",
          "x": 172,
          "label": "Fødselsregistret",
          "prompt": "Slå indførslen op",
          "actions": [
            {
              "say": {
                "who": "Johannes",
                "lines": [
                  "Indførsel nummer fire, årgang 1932. Facsimilekortet ligger ved siden af: navn, dato, klokkeslæt.",
                  "Kontoristen kigger over skuldrene. 'Skriv det, som bogen siger,' mumler han."
                ]
              }
            },
            {
              "puzzle": "register"
            }
          ]
        },
        {
          "id": "kontor-shelves",
          "x": 262,
          "kind": "ambience",
          "label": "Protokollerne",
          "prompt": "Se på protokollerne",
          "actions": [
            {
              "say": {
                "who": "Johannes",
                "lines": [
                  "Rygge med guldtryk. Hver protokol rummer et helt års fødsler, vielser og dødsfald."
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
