# Kapitel 06 — Husmændene i Nordenbro (Magleby, Langeland, 1877–1915)

## Research basis

Based on the public, curated genealogy repository `sloev/tree`, pinned to tree
commit `bc2eaecd3b2ee69d54b3fe19b3500161e12406f1`.
Primary references: `content/stories/husmaendene-i-nordenbro.md`,
`content/claims/gerda-kresten.md`, `content/claims/gerda-kresten-mother.md`,
`content/people/g_kresten.md`, `content/people/p56.md`, `content/people/p28.md`,
`content/people/p29.md`.

Documented facts used in this chapter:
- Kresten (Christen Henriksen Jørgensen) was born 3 November 1877 in Søndenbro,
  Magleby parish. The 1877 baptism entry names Lars Thomsen Larsen (18 years
  old) as father and "Marthe Jørgensen" as mother, with no husband mentioned
  (Link-Lives, Magleby baptism 1877).
- The 1880 and 1890 censuses list Kresten with Jørgen Christensen and Karen
  Andersen as foster child ("plejebarn", household role 'andet'). His
  confirmation (1893) and his marriage (26 July 1907) both name Lars Thomsen
  Larsen as father.
- The Magleby death register shows Lars Larsen, husfæster at Framose, died
  24 April 1907 — not 1904, as a commercial genealogy site writes (Link-Lives;
  Dødsliste for Sydlangeland 1900–1970).
- Two candidates for Kresten's mother: (A) Marthe Christine Jørgensen (b.
  25 January 1837, Tryggelev; married Thomas Rasmussen Jespersen 1861; still
  alive in 1921) and (B) Marthe Jørgensen (b. 9 October 1852, daughter of
  Jørgen Christensen (Stougaard) and Karen Andersen; died 27 August 1878). The
  foster-family pattern points toward B, but the research explicitly keeps the
  choice open. A commercial site's three further children for one Marthe
  Jørgensen do not appear under her name in Magleby church records.
- The commercial tree also traces the line to Bornholm; the censuses show the
  family stayed on South Langeland.
- Lars Thomsen Larsen married Hansine Pedersen (26 November 1881, Magleby) and
  died 22 December 1915, 56 years old, husmand at Fredmose, Nordenbro. The
  family's handwritten ancestor chart notes "De mistede 5 børn"; four losses
  are documented: Olga Mathilde (1894) and Otto (27), Axel (23) and Hans Sigurd
  (17) in 1910–11. Kresten is not named in the chart — the field is partly
  covered by an ink blot.

## What the player can learn

1. A register beats a commercial tree: check the death register and correct the
   date — three years change hands.
2. An open question is answered with weights, not guesses: one baptism line,
   two Marthes, a foster-family pattern — and no proof.
3. Husmænd and daglejere rarely left deeds or photographs; church books,
   censuses and death registers are their main traces.

## Required conclusion

The player transcribes the corrected death date (24 April 1907) and hears both
Marthe candidates weighed. The chapter must NOT decide which Marthe was
Kresten's mother, and must present the Bornholm trace only as a corrected error
of a commercial genealogy site.

## Historical and visual boundaries

- The farm scene is a schematic gameplay illustration of the Fredmose/Framose
  households, not a reconstruction of Magleby 1877–1915.
- Kresten's and Hansine's dialogue is fictionalized from documented records; no
  verbatim quotation.
- Kresten's death year and place are unknown in the public research and are not
  shown. The two Marthe candidates appear only as candidates; neither is cast
  as "the mother".
- The ink blot on the ancestor chart is presented as it is documented — an
  incomplete source, not a secret.

## Open research question

Which Marthe Jørgensen was Kresten's mother remains uafklaret: the baptism
names only her, the foster-family pattern supports candidate B, but that is not
proof. Kresten's death year and place are also unfound.

## Game data

```game
{
  "id": "ch06",
  "order": 6,
  "title": "Husmændene i Nordenbro",
  "place": "Magleby, Nordenbro",
  "date": "1877–1915",
  "room": "nordenbro",
  "worldWidth": 640,
  "objective": "Ret dødsdatoen ud fra registret — og lær, hvorfor Krestens mor ikke kan vælges endnu.",
  "intro": [
    "Sydlangeland, østkysten, 1870'erne: små huse og hårdt vejr. En husmandsplads i Fredmose, kort vej fra kirken i Magleby.",
    "Det her er ikke en historie om gårde. Det er en historie om dem, der efterlod få dokumenter — og om det spørgsmål, dokumenterne lader stå åbent."
  ],
  "button": [
    "Jeg holder knappen op mod den grå himmel. Ingen kilde siger, hvis jakke den sad på.",
    "Det er i orden at skrive 'ukendt'. Det har jeg lært her."
  ],
  "epilogue": [
    "Dødsregistret siger 24. april 1907. Slægtswebstedet siger 1904. Registret vinder — hver gang.",
    "Dåbsindførslen fra 1877 nævner kun én mor: 'Marthe Jørgensen'. To Marther er mulige. Fosterfamilien peger på den ene — men et fingerpeg er ikke et bevis.",
    "Spørgsmålet om Krestens mor forbliver uafklaret. Og det er ikke en fejl i historien. Det er historien, som den faktisk ser ud."
  ],
  "conclusion": "Dokumenteret: Kresten født 3. november 1877 i Søndenbro, Magleby, i dåbsindførslen med Lars Thomsen Larsen (18 år) som far og kun 'Marthe Jørgensen' som mor, ingen ægtemand nævnt; plejebarn hos Jørgen Christensen og Karen Andersen (FT 1880, 1890); konfirmation 1893 og vielse 26. juli 1907 nævner begge Lars Thomsen Larsen som far. Dødsregistret: Lars Larsen, husfæster i Framose, død 24. april 1907 — ikke 1904, som et slægtswebsted skriver. Hvem af de to Marthe Jørgensen der var Krestens mor, forbliver uafklaret; slægtslinjen forblev på Sydlangeland ifølge tællingerne, og Bornholm-sporet er korrigeret.",
  "keepsake": {
    "id": "baptism-copy",
    "name": "Afskrift af dåbsindførslen, Magleby 1877"
  },
  "notes": [
    "[DOKUMENTERET] Dåb Magleby 1877: Christen Henriksen Jørgensen født 3.11.1877 i Søndenbro; far: Lars Thomsen Larsen (18 år); mor: 'Marthe Jørgensen' — ingen ægtemand i indførslen (Link-Lives).",
    "[DOKUMENTERET] FT 1880 og 1890: Kresten som plejebarn ('andet') hos Jørgen Christensen og Karen Andersen; konfirmation 1893 og vielse 26.7.1907 nævner begge Lars Thomsen Larsen som far.",
    "[DOKUMENTERET] Magleby dødsregister: Lars Larsen, husfæster i Framose, død 24. april 1907 (Link-Lives; Dødsliste Sydlangeland 1900–1970). Korrigerer slægtswebstedets 1904. Tællingerne viser, at familien forblev på Sydlangeland — Bornholm-sporet i et kommercielt træ er forkert.",
    "[FORTOLKNING] To kandidater til Krestens mor: (A) Marthe Christine Jørgensen, f. 1837 Tryggelev, gift 1861 med Thomas Rasmussen Jespersen, levede til 1921; (B) Marthe Jørgensen, f. 1852, datter af Jørgen Christensen og Karen Andersen, død 27.8.1878. Fosterfamilien peger mod B — ikke bevis. Kresten står ikke på anetavlen; felterne er delvist dækket af en blækplet."
  ],
  "npcs": [
    {
      "id": "kresten",
      "base": "man",
      "name": "Kresten",
      "x": 150,
      "look": {
        "hair": "#4a3828",
        "cloth": "#5a5248",
        "accent": "#3a3a30",
        "boot": "#2a2622",
        "skin": "#e0b090"
      },
      "dialog": [
        "Jeg hedder Christen — familien kalder mig Kresten. I tællingerne fra 1880 og 1890 står jeg hos Jørgen Christensen og Karen Andersen som 'andet': plejebarn.",
        "Min dåb i 1877 nævner kun min mor: Marthe Jørgensen. Ingen mand ved hendes side i indførslen. Min konfirmation og min vielse — begge nævner Lars Thomsen Larsen som far.",
        "Forskningen har fundet to Marther i sognet. Den ene var gift og levede længe. Den anden var plejefamiliens egen datter og døde allerede i 1878. Jeg vælger ikke. Jeg lader beviserne tale."
      ],
      "after": [
        "Anetavlen nævner mig ikke — felterne er delvist dækket af en blækplet. Nu står jeg her alligevel, med kildehenvisninger i lommen."
      ],
      "routine": [
        {
          "anim": "work",
          "t": 5,
          "face": 1
        },
        {
          "walk": 124
        },
        {
          "wait": 2
        },
        {
          "walk": 150
        },
        {
          "face": -1,
          "t": 2
        }
      ]
    },
    {
      "id": "hansine",
      "base": "woman",
      "name": "Hansine",
      "x": 420,
      "look": {
        "hair": "#3a2e24",
        "cloth": "#6e5a6a",
        "accent": "#d8c8a8",
        "boot": "#3a2c22",
        "skin": "#e8b088"
      },
      "dialog": [
        "Jeg giftede mig med Lars i 1881, her i Magleby. Senere boede vi som husmandsfolk i Fredmose, Nordenbro.",
        "Slægtswebsteder siger, at familien rejste til Bornholm. Tællingerne siger noget andet: vi blev boende her på Sydlangeland, år efter år. Tællingerne vinder.",
        "Vi mistede fem børn. Olga som lille — og Otto, Axel og Hans Sigurd i 1910 og 1911, 27, 23 og 17 år gamle. Anetavlen bruger kun tre ord om det: 'De mistede 5 børn.'"
      ],
      "after": [
        "Lars døde i 1915, 56 år gammel. Jeg var enke i 1921. Kirkebøgerne husker os alle — dag for dag."
      ],
      "routine": [
        {
          "wait": 3
        },
        {
          "walk": 376
        },
        {
          "anim": "reach",
          "t": 2,
          "face": -1
        },
        {
          "walk": 420
        },
        {
          "wait": 3
        }
      ]
    }
  ],
  "props": [
    {
      "type": "tree",
      "x": 34
    },
    {
      "type": "fence",
      "x": 90
    },
    {
      "type": "cart",
      "x": 250
    },
    {
      "type": "well",
      "x": 360
    },
    {
      "type": "crate",
      "x": 545
    },
    {
      "type": "bush",
      "x": 605
    }
  ],
  "hotspots": [
    {
      "id": "death-list",
      "x": 480,
      "label": "Dødslisten",
      "prompt": "Slå dødsregistret op",
      "actions": [
        {
          "say": {
            "who": "Johannes",
            "lines": [
              "Dødsregistret for Magleby, trykt og præcist: navn, stilling, bopæl, alder, dødsdato.",
              "Reglen fra Egernsund gælder her også: skriv det, bogen siger — ikke det, et slægtswebsted gætter."
            ]
          }
        },
        {
          "puzzle": "dodsdato"
        }
      ]
    },
    {
      "id": "baptism-book",
      "x": 360,
      "label": "Kirkebogen 1877",
      "prompt": "Slå dåben op",
      "actions": [
        {
          "say": {
            "who": "Johannes",
            "lines": [
              "Indførslen er kort. Et navn, en dato, to forældre — og en mor uden mand ved sin side.",
              "Plejefamilien i tællingerne er netop Jørgen Christensen og Karen Andersen — forældrene til én af de to Marther. Peger det? Ja. Beviser det? Nej."
            ]
          }
        }
      ]
    },
    {
      "id": "ancestor-chart",
      "x": 555,
      "label": "Anetavlen",
      "prompt": "Undersøg anetavlen",
      "actions": [
        {
          "say": {
            "who": "Johannes",
            "lines": [
              "Familiens håndskrevne anetavle. Efter Lars Thomsen Larsen er felterne delvist dækket af en blækplet.",
              "Kresten står ikke på den. En blækplet er ikke en kilde — den er en manglende kilde. Det er en anden ting."
            ]
          }
        },
        {
          "note": "[FORTOLKNING] Anetavlen nævner ikke Kresten; skemaets felt er delvist dækket af en blækplet. En ufuldstændig kilde er også en kilde."
        }
      ]
    },
    {
      "id": "fredmose",
      "x": 250,
      "label": "Fredmose-pladsen",
      "prompt": "Se husmandspladsen",
      "actions": [
        {
          "say": {
            "who": "Johannes",
            "lines": [
              "Husmænd og daglejere efterlod få skøder og ingen portrætter. Kirkebog, tælling, dødsliste — det er hele deres arkiv.",
              "Framose. Fredmose. Nordenbro. Tre stednavne — og en hel slægtslinje mellem dem."
            ]
          }
        }
      ]
    },
    {
      "id": "door-huset",
      "x": 205,
      "kind": "door",
      "label": "Husmandshuset",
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
    "dodsdato": {
      "type": "slot",
      "title": "Ret datoerne ud",
      "template": "Dødsregistret, Magleby: Lars Larsen, husfæster i Framose, døde {0} — ikke i {1}, som slægtswebstedet skriver.",
      "blanks": [
        {
          "options": [
            "24. april 1907",
            "24. april 1904",
            "4. april 1907"
          ],
          "correct": "24. april 1907"
        },
        {
          "options": [
            "1904",
            "1907",
            "1915"
          ],
          "correct": "1904"
        }
      ],
      "wrongFeedback": "Registret bestemmer — ikke slægtswebstedet. Tjek dag, måned og år igen.",
      "success": [
        "24. april 1907. Tre år skiller registret fra slægtswebstedet — og registret er den originale kilde.",
        "Én rettelse klaret. To Marther tilbage. Og ingen af dem kan vælges endnu."
      ],
      "note": "[DOKUMENTERET] Magleby dødsregister: Lars Larsen, husfæster, Framose, død 24. april 1907 (Link-Lives; Dødsliste Sydlangeland 1900–1970). Korrigerer slægtswebstedets angivelse 1904.",
      "successWho": "Johannes"
    }
  },
  "final": {
    "x": 630,
    "label": "Syd gennem sognet",
    "requires": [
      "dodsdato"
    ],
    "lockedSay": [
      "Dødslisten er åben, men datoerne er ikke rettet endnu."
    ],
    "say": [
      "To Marther. Én dåbslinje. Et spørgsmål, der med vilje står åbent.",
      "Fra Langeland går sporet nu op over landet: til familien Gedde, tolv børn og et billede fra 1895."
    ]
  },
  "critters": [
    {
      "type": "sheep",
      "x": 100,
      "range": 18
    },
    {
      "type": "sheep",
      "x": 122,
      "range": 14
    },
    {
      "type": "hen",
      "x": 318,
      "range": 18
    },
    {
      "type": "hen",
      "x": 336,
      "range": 14
    }
  ],
  "scenes": {
    "huset": {
      "title": "Husmandshuset",
      "room": "husmandshus",
      "worldWidth": 260,
      "critters": [
        {
          "type": "hen",
          "x": 236,
          "range": 10
        }
      ],
      "hotspots": [
        {
          "id": "huset-door",
          "x": 30,
          "kind": "door",
          "label": "Døren",
          "prompt": "Gå ud i Fredmose",
          "actions": [
            {
              "goto": "main",
              "x": 205
            }
          ]
        },
        {
          "id": "huset-hearth",
          "x": 82,
          "kind": "ambience",
          "label": "Ildstedet",
          "prompt": "Se på ildstedet",
          "actions": [
            {
              "say": {
                "who": "Johannes",
                "lines": [
                  "Et åbent ildsted med en gryde over gløderne. Sådan så mange husmandshuse ud.",
                  "Rummet er spillets illustration — ikke en gengivelse af Krestens eget hus."
                ]
              }
            }
          ]
        },
        {
          "id": "huset-alcove",
          "x": 145,
          "kind": "ambience",
          "label": "Alkoven",
          "prompt": "Se på alkovesengen",
          "actions": [
            {
              "say": {
                "who": "Johannes",
                "lines": [
                  "En alkoveseng bag et ternet forhæng. I et husmandshus sov man tæt, ofte hele familien i ét rum."
                ]
              }
            }
          ]
        },
        {
          "id": "huset-wheel",
          "x": 200,
          "kind": "ambience",
          "label": "Rokken",
          "prompt": "Se på rokken",
          "actions": [
            {
              "say": {
                "who": "Johannes",
                "lines": [
                  "Rokken snurrer langsomt. Uld blev til garn her om aftenen, mens vejret gik hen over taget."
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
