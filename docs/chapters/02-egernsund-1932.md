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
    "Mørket er stadig blåt. En lampe brænder i vinduet til venstre, og et nyfødt skrig skærer igennem stilheden.",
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
    "[DOKUMENTERET] Egernsund civile fødselsregister 1932 nr. 4 (Rigsarkivet, Arkivalieronline, BSID 37658, billede 125): Lorenz Heinrich Frederiksen født 12. januar 1932 kl. 05:30. I marginalnoten af 11. juli 1932 føres Wilhelm Krogh som far — se kapitel 3.",
    "[FORTOLKNING] Morgenscenen er scenesat: hvornår kontoret åbner, hvem der er på gaden og lygtetændingens rytme er dramatiseret for spillets skyld. Registrets oplysninger og registratur er uforandrede kilder."
  ],
  "npcs": [
    {
      "id": "prammen",
      "base": "man",
      "name": "Manden ved prammen",
      "x": 500,
      "look": {
        "hair": "#4a3a2c",
        "cloth": "#3a4438",
        "accent": "#2a3028",
        "boot": "#22201c",
        "skin": "#d8a880"
      },
      "bark": [
        "Første pram over sundet går, når lyset er rigtigt. Jeg venter på lyset.",
        "Broen er ny, siger nogen. Vandet under den er ældst — det har set alle navnene."
      ]
    },
    {
      "id": "lygtemanden",
      "base": "oldman",
      "name": "Lygtetænderen på vej hjem",
      "x": 332,
      "look": {
        "hair": "#8a8278",
        "cloth": "#4a4438",
        "accent": "#38342c",
        "boot": "#2a2620",
        "skin": "#d8b090"
      },
      "bark": [
        "Halv seks. Lygten må brænde, til gråt lys siger, at solen overtager.",
        "Alles navne står i bøger, så. Min står også — i en anden bog."
      ]
    }
  ],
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
              "Jeg hører min egen families historie trække vejret. Den er lige så ny som morgenen."
            ]
          }
        }
      ],
      "when": [
        {
          "if": {
            "tod": [
              "før daggry"
            ]
          },
          "prompt": "Se ind ad vinduet",
          "actions": [
            {
              "say": {
                "who": "Johannes",
                "lines": [
                  "Lampen inde brænder lavt, og det blå mørke udenfor begynder at slippe taget.",
                  "Over sundet bliver der en grå stribe. Det er ikke morgen endnu — men det er på vej. Halv seks bliver det, før nogen har rørt registret."
                ]
              }
            },
            {
              "set_tod": "halv seks"
            }
          ]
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
              "Lyset flakker i vintermorgenen. Sneen knirker under mine støvler, mens jeg venter."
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
      ],
      "when": [
        {
          "if": {
            "tod": [
              "før daggry"
            ]
          },
          "prompt": "Gå ind på kontoret",
          "actions": [
            {
              "say": {
                "who": "Johannes",
                "lines": [
                  "Låst. Bag ruderne er der mørkt — kun ovnen gløder svagt inde i lokalet.",
                  "Kontoret åbner ikke af sig selv. Jeg må vente til dagen er rigtig: gråt lys over sundet, lygten slukket, halv seks."
                ]
              }
            }
          ]
        }
      ]
    },
    {
      "id": "sundet",
      "x": 560,
      "kind": "ambience",
      "label": "Sundet",
      "prompt": "Se over sundet",
      "actions": [
        {
          "say": {
            "who": "Johannes",
            "lines": [
              "Egernsund ligger og hvæser: mørkt vand, som har travlt mod havet.",
              "Her deler vandet to lande og en hel del slægtshistorier. I dag står kun en smal stribe gråt lys på det."
            ]
          }
        }
      ]
    },
    {
      "id": "broen",
      "x": 588,
      "kind": "ambience",
      "label": "Broen",
      "prompt": "Se på broen",
      "actions": [
        {
          "say": {
            "who": "Johannes",
            "lines": [
              "Jernbjælker i kulden. Broen forbinder krydstogt med de små huse på den anden side — som en titelblad forbinder to kapitler.",
              "Sne ligger på vandreturene som hvidt papir, som ikke er beskrevet endnu."
            ]
          }
        }
      ]
    },
    {
      "id": "teglvaerket",
      "x": 26,
      "kind": "ambience",
      "label": "Teglværksskorstenen",
      "prompt": "Se mod teglværket",
      "actions": [
        {
          "say": {
            "who": "Johannes",
            "lines": [
              "På den anden side rager en teglværksskorsten op i det blå mørke. Røgen står stille — selv den sover.",
              "Stenene herfra bygger huse i to lande. Et barn født i nat kommer til at bo under en af dem, tror jeg."
            ]
          }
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
      "Navnet står nu med blæk. Klokken er halv syv, og sneen falder tættere.",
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
          ],
          "chatter": [
            "Skriget er skiftet ud med søvn. Det koster en hel nat hver gang — og det gør det værd hver gang.",
            "Kaffen står klar til, når kontoret åbner. Nyfødt i huset: alt andet kan vente."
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
          ],
          "react": [
            {
              "if": {
                "has": "registerside"
              },
              "lines": [
                "'Lorenz Heinrich Frederiksen, født 12. januar 1932 kl. halv seks — adressen passer til huset ved sundet. Stempler og underskrift.'",
                "'Siden kommer i bogen. Sedlen er din — arkiver husker ikke folk, kun sedler.'"
              ],
              "actions": [
                {
                  "hand_over": {
                    "item": "registerside",
                    "to": "clerk",
                    "flag": "registret-ført",
                    "note": "[DOKUMENTERET] Indførselssiden er verificeret og arkiveret i Egernsund civile fødselsregister 1932 nr. 4 (BSID 37658, billede 125); kvittering udleveret."
                  }
                },
                {
                  "give": "kvittering"
                }
              ]
            }
          ],
          "chatter": [
            "Blæk tørrer i Januarluften, hvis det får lov. Derfor holder jeg bogen i varmen ved ovnen.",
            "Nummer tre i år var en dreng fra over broen. Nummer fire blev barnet fra i nat."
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
                  "Kontoristen kigger mig over skulderen. 'Skriv det, som bogen siger,' mumler han."
                ]
              }
            },
            {
              "puzzle": "register"
            }
          ],
          "when": [
            {
              "if": {
                "solved": [
                  "register"
                ]
              },
              "prompt": "Slå indførslen op",
              "actions": [
                {
                  "say": {
                    "who": "Johannes",
                    "lines": [
                      "Indførslen står nu i bogen. Anders løfter siden på kanten: 'Siden skal verificeres — tag den med til mig, så ser jeg adressen efter.'",
                      "Han rækker mig indførselssiden. Blækket er tørt; papiret let som en vinterfugl."
                    ]
                  }
                },
                {
                  "give": "registerside"
                }
              ]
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
  },
  "clock": {
    "tods": [
      "før daggry",
      "halv seks"
    ],
    "start": "før daggry",
    "styles": {
      "før daggry": {
        "kind": "tint",
        "color": "rgba(30,36,62,0.40)"
      },
      "halv seks": {
        "kind": "tint",
        "color": "rgba(126,142,168,0.14)"
      }
    }
  },
  "hint": {
    "nudge": [
      "Bygaden er kort, men klokken står stille for nogen. Se på lyset i vinduet."
    ],
    "help": [
      "Fødselsvinduet viser, hvor tidlig det er. Først når lyset er gråt over sundet, åbner kontoret — og sidet med siden, som skal vises til kontoristen."
    ]
  },
  "items": {
    "registerside": {
      "name": "Indførselssiden",
      "desc": [
        "Siden med indførsel nummer fire — frisk blæk: Lorenz Heinrich Frederiksen, 12. januar 1932 kl. 05:30.",
        "Anders vil se adressen verificeret, før siden kommer tilbage i bogen."
      ],
      "found_at": "Egernsund registerkontor",
      "give_only_to": "clerk"
    },
    "kvittering": {
      "name": "Kvitteringsseddel",
      "desc": [
        "En lille seddel i stiliseret håndskrift: 'Indført og forsynet. Egernsund registratur 1932, nr. 4.'",
        "Beviset på, at bogen tog imod siden — og på at jeg var der, da det skete."
      ],
      "found_at": "Egernsund registerkontor"
    }
  },
  "landmarks": [
    "sundet",
    "broen",
    "teglvaerket"
  ]
}
```
