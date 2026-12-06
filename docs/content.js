/* SPOR chapter content: add future locations and discoveries here, not in the engine. */
window.SPOR_CONTENT = {
  chapters: {
    chapter01: {
      title: "Kapitel 01 · Gården", scene: "farmstead",
      startObjective: "Find ud af, hvem der kalder fra gården.",
      opening: {speaker:"Johannes",lines:["Det var bare en gammel knap. Men da jeg holdt den mod fotografiet, blev lyden fra huset pludselig helt tæt på.","Som om nogen stod på den anden side af døren. Og ventede."]},
      endingLines: ["Der er et fotografi bag brædderne. En ung mand står ved gårdens port — med hånden på skulderen af en dreng.","På bagsiden står der: “Til den, der kommer efter os. Se efter stjernen, når huset tier.”","Det er Ane. Hun ventede på, at nogen i familien skulle høre klokken igen. Og nu ved jeg, at billedet viser min egen familie."],
      endFlag: "chapter01Complete",
      completionObjective: "Et nyt spor peger videre mod Kapitel 02.",
      completionPrerequisites: ["signalPulled", "ancestorRevealed"],
      next: { title: "Kapitel 02 · Mosen", status: "Kommer snart" }
    }
  },
  scenes: {
    farmstead: {
      width: 1840, floor: 438, background: "./assets/farmstead-world.svg",
      world: {platforms:[{x:0,y:438,w:1840,h:100},{x:1050,y:300,w:300,h:18},{x:1420,y:300,w:250,h:18}],ladder:{x:1090,top:300,bottom:438},beam:{x:755,y:425,w:74,h:13}},
      actors: [
        {id:"ancestor",type:"person",x:420,y:438,label:"Ane",radius:76},
        {id:"keepsake",type:"keepsake",x:270,y:438,label:"Johannes’ messingknap",radius:48},
        {id:"beam",type:"beam",x:755,y:438,label:"En løs egetræsbjælke",radius:54},
        {id:"barn-door",type:"door",x:1040,y:438,label:"Den fastklemte stalddør",radius:100},
        {id:"pulley",type:"pulley",x:1150,y:300,label:"Loftets hejseværk",radius:70},
        {id:"secret",type:"secret",x:1515,y:300,label:"En løs gulvplanke",radius:48},
        {id:"reveal",type:"reveal",x:1645,y:300,label:"Noget gemt bag brædderne",radius:65},
        {id:"herbs",type:"detail",x:165,y:438,label:"Urtebedet",radius:48},
        {id:"lantern",type:"detail",x:610,y:438,label:"Den gamle lygte",radius:48},
        {id:"tracks",type:"detail",x:875,y:438,label:"Sporene i mudderet",radius:48},
        {id:"nest",type:"detail",x:1265,y:300,label:"Reden under tagskægget",radius:52},
        {id:"trough",type:"detail",x:1580,y:438,label:"Vandtruget",radius:78}
      ]
    }
  },
  characters: {
    ancestor: {
      name:"Ane",
      firstMeeting:[
        "Du kom alligevel. Jeg vidste ikke, om nogen ville finde tilbage.",
        "Jeg hed Ane. Jeg passede gården, mens de andre drog bort. Da uvejret kom, nåede jeg aldrig at sende beskeden videre.",
        "Lygten skal tændes, og klokken på loftet skal lyde. Så kan du se, hvad jeg gemte til den næste i familien."
      ],
      afterPuzzle:[
        "Nu kan jeg høre den igen. Den lyd, der fortalte os, at vi stadig hørte sammen.",
        "Jeg gemte et billede bag brædderne. Ikke for at skjule det for dig — men for at vente på, at du var klar.",
        "Følg stjernen. Den fører dig til stedet, hvor vores historie begyndte."
      ],
      repeat:["Lygten først. Så hejseværket på loftet. Du vil vide, når klokken svarer."]
    }
  },
  discoveries: {
    herbs:{observation:"Timian og salvie. Nogen har passet bedet for nylig.",journal:"Urtebedet er stadig passet."},
    lantern:{observation:"Glasset er koldt. Men der er olie nok til én sidste flamme.",journal:"Den gamle lygte kan stadig tændes."},
    tracks:{observation:"Friske hjulspor. Vognen er kommet efter regnen — og kørt tom herfra.",journal:"Friske hjulspor i gårdens mudder."},
    nest:{observation:"Tre små æg ligger lunt i reden under bjælken.",journal:"En rede med tre æg under loftets bjælke."},
    trough:{observation:"Vandet er stille, men bladet drejer stadig rundt.",journal:"Vandet i truget bevæger sig uden vind."}
  },
  secrets: {
    loft: {speaker:"Johannes",lines:["Brættet er løst. Under det ligger en lille stofpose.","En messingnøgle og en lap papir med den samme skæve stjerne. Det må være gemt med vilje."]}
  },
  puzzles: {
    signal:{
      title:"Gårdens kald", objective:"Tænd lygten, og aktivér hejseværket på loftet.",
      requirements:["lanternLit","signalPulled"],
      steps:[
        {actor:"lantern",flag:"lanternLit",objective:"Lygten brænder. Find hejseværket på loftet."},
        {actor:"pulley",requires:"lanternLit",flag:"signalPulled",objective:"Klokken svarer. Find Ane igen."}
      ]
    }
  },
  journal:{
    base:"Johannes er kommet til en gård, der føles som et sted, han har savnet.",
    entries:{
      beamPicked:"Bjælken blev brugt som vægtstang til at få stalddøren fri.",
      lanternLit:"Lygten blev tændt. Et varmt lys vågnede i gården.",
      signalPulled:"Hejseværket fik den gamle klokke til at lyde.",
      secretFound:"En skjult pose med en nøgle og et stjernemærke.",
      revealFound:"Et fotografi med en besked til den, der kommer efter."
    }
  }
};
