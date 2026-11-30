// Generated from assets/evidence/catalog.json and assets/themes/fantasy/theme.json; parity tested.
import {ROOT} from "../constants.mjs";
export const catalog = {
  "schemaVersion": 1,
  "templates": [
    {
      "id": "correspondence",
      "title": "Letter or correspondence",
      "image": "assets/evidence/correspondence.webp",
      "fields": [
        {
          "id": "field1",
          "label": "Sender"
        },
        {
          "id": "field2",
          "label": "Recipient"
        },
        {
          "id": "field3",
          "label": "Contents"
        }
      ]
    },
    {
      "id": "diary",
      "title": "Journal or diary page",
      "image": "assets/evidence/diary.webp",
      "fields": [
        {
          "id": "field1",
          "label": "Author"
        },
        {
          "id": "field2",
          "label": "Date"
        },
        {
          "id": "field3",
          "label": "Entry"
        }
      ]
    },
    {
      "id": "map",
      "title": "Map fragment",
      "image": "assets/evidence/map.webp",
      "fields": [
        {
          "id": "field1",
          "label": "Region"
        },
        {
          "id": "field2",
          "label": "Markings"
        },
        {
          "id": "field3",
          "label": "Observations"
        }
      ]
    },
    {
      "id": "portrait",
      "title": "Sketch or portrait",
      "image": "assets/evidence/portrait.webp",
      "fields": [
        {
          "id": "field1",
          "label": "Subject"
        },
        {
          "id": "field2",
          "label": "Artist"
        },
        {
          "id": "field3",
          "label": "Identifying features"
        }
      ]
    },
    {
      "id": "analysis",
      "title": "Alchemical or medical analysis",
      "image": "assets/evidence/analysis.webp",
      "fields": [
        {
          "id": "field1",
          "label": "Sample"
        },
        {
          "id": "field2",
          "label": "Findings"
        },
        {
          "id": "field3",
          "label": "Conclusion"
        }
      ]
    },
    {
      "id": "symbol",
      "title": "Religious or occult symbol",
      "image": "assets/evidence/symbol.webp",
      "fields": [
        {
          "id": "field1",
          "label": "Identification"
        },
        {
          "id": "field2",
          "label": "Origin"
        },
        {
          "id": "field3",
          "label": "Significance"
        }
      ]
    },
    {
      "id": "wanted",
      "title": "Wanted poster",
      "image": "assets/evidence/wanted.webp",
      "fields": [
        {
          "id": "field1",
          "label": "Subject"
        },
        {
          "id": "field2",
          "label": "Accusation"
        },
        {
          "id": "field3",
          "label": "Description"
        }
      ]
    },
    {
      "id": "official",
      "title": "Official record",
      "image": "assets/evidence/official.webp",
      "fields": [
        {
          "id": "field1",
          "label": "Authority"
        },
        {
          "id": "field2",
          "label": "Date"
        },
        {
          "id": "field3",
          "label": "Record"
        }
      ]
    },
    {
      "id": "ledger",
      "title": "Ledger or financial record",
      "image": "assets/evidence/ledger.webp",
      "fields": [
        {
          "id": "field1",
          "label": "Account"
        },
        {
          "id": "field2",
          "label": "Transactions"
        },
        {
          "id": "field3",
          "label": "Discrepancies"
        }
      ]
    },
    {
      "id": "physical",
      "title": "Monster tracks or physical evidence",
      "image": "assets/evidence/physical.webp",
      "fields": [
        {
          "id": "field1",
          "label": "Discovery location"
        },
        {
          "id": "field2",
          "label": "Properties"
        },
        {
          "id": "field3",
          "label": "Analysis"
        }
      ]
    },
    {
      "id": "witness",
      "title": "Witness statement",
      "image": "assets/evidence/witness.webp",
      "fields": [
        {
          "id": "field1",
          "label": "Witness"
        },
        {
          "id": "field2",
          "label": "Circumstances"
        },
        {
          "id": "field3",
          "label": "Testimony"
        }
      ]
    },
    {
      "id": "artifact",
      "title": "Strange artifact",
      "image": "assets/evidence/artifact.webp",
      "fields": [
        {
          "id": "field1",
          "label": "Description"
        },
        {
          "id": "field2",
          "label": "Origin"
        },
        {
          "id": "field3",
          "label": "Observed properties"
        }
      ]
    },
    {
      "id": "generic",
      "title": "Generic evidence",
      "image": "assets/evidence/generic.webp",
      "fields": [
        {
          "id": "field1",
          "label": "Description"
        },
        {
          "id": "field2",
          "label": "Observations"
        },
        {
          "id": "field3",
          "label": "Findings"
        }
      ]
    }
  ]
};
export const theme = {
  "id": "fantasy",
  "name": "The Investigator’s Study",
  "background": "assets/themes/fantasy/board.webp",
  "width": 1672,
  "height": 941,
  "safeArea": {
    "x": 0.065,
    "y": 0.075,
    "width": 0.86,
    "height": 0.765
  },
  "provenance": "OpenAI image generation for Greene Gaming, 2026-11-30; converted to WebP at native resolution",
  "sha256": "aef433ca27ee959caa425fe99673c55e30df42a55e35a52e52b4b5e4050b67b7"
};
export const scifiTheme = {
  "id": "scifi",
  "name": "Cyber-Noir Investigation Board",
  "background": "assets/themes/scifi/board.webp",
  "width": 1672,
  "height": 941,
  "layoutId": "scifi-standard",
  "slots": [
    {
      "id": "slot-1",
      "x": 0.198565,
      "y": 0.091392,
      "width": 0.181818,
      "height": 0.10627
    },
    {
      "id": "slot-2",
      "x": 0.169856,
      "y": 0.252922,
      "width": 0.181818,
      "height": 0.099894
    },
    {
      "id": "slot-3",
      "x": 0.156699,
      "y": 0.405951,
      "width": 0.187799,
      "height": 0.104145
    },
    {
      "id": "slot-4",
      "x": 0.156699,
      "y": 0.563231,
      "width": 0.187799,
      "height": 0.10627
    },
    {
      "id": "slot-5",
      "x": 0.172249,
      "y": 0.722635,
      "width": 0.192584,
      "height": 0.10627
    },
    {
      "id": "slot-6",
      "x": 0.172249,
      "y": 0.875664,
      "width": 0.216507,
      "height": 0.063762
    },
    {
      "id": "slot-7",
      "x": 0.617225,
      "y": 0.091392,
      "width": 0.183014,
      "height": 0.10627
    },
    {
      "id": "slot-8",
      "x": 0.648325,
      "y": 0.252922,
      "width": 0.181818,
      "height": 0.099894
    },
    {
      "id": "slot-9",
      "x": 0.655502,
      "y": 0.405951,
      "width": 0.187799,
      "height": 0.104145
    },
    {
      "id": "slot-10",
      "x": 0.655502,
      "y": 0.563231,
      "width": 0.187799,
      "height": 0.10627
    },
    {
      "id": "slot-11",
      "x": 0.633971,
      "y": 0.722635,
      "width": 0.19378,
      "height": 0.10627
    },
    {
      "id": "slot-12",
      "x": 0.61244,
      "y": 0.875664,
      "width": 0.216507,
      "height": 0.063762
    }
  ],
  "subjectPortrait": {
    "x": 0.433014,
    "y": 0.31881,
    "width": 0.135167,
    "height": 0.250797
  },
  "subjectName": {
    "x": 0.429426,
    "y": 0.588735,
    "width": 0.144737,
    "height": 0.053135
  },
  "integratedSubjectFrame": true,
  "provenance": "OpenAI image generation for Greene Gaming, 2026-11-30",
  "sha256": "4e98ca36efdaf11cf391f507fc183a28e7af754f2ff3593f4d70831e3f3aaac5"
};
export const scifiCatalog = {
  "schemaVersion": 1,
  "sourceRepository": "bobzap66/gg-murder-in-metal-city",
  "sourceCommit": "c27e9dd099db4905160797b32f17d6abc116c1c5",
  "templates": [
    {
      "id": "recovered-datapad",
      "title": "Recovered Datapad",
      "image": "assets/evidence/scifi/recovered-datapad.webp",
      "fields": [
        {
          "id": "field1",
          "label": "Subject or owner"
        },
        {
          "id": "field2",
          "label": "Contents"
        },
        {
          "id": "field3",
          "label": "Investigator notes"
        }
      ],
      "sha256": "90f48f0df10305b7403d88c1a05c3d51181ff3a52cefe10f5a49fcf3c09b2ecb"
    },
    {
      "id": "drone-scan",
      "title": "Drone Programming Scan",
      "image": "assets/evidence/scifi/drone-scan.webp",
      "fields": [
        {
          "id": "field1",
          "label": "Drone designation"
        },
        {
          "id": "field2",
          "label": "Programming findings"
        },
        {
          "id": "field3",
          "label": "Investigator notes"
        }
      ],
      "sha256": "ddea14bc12d06c7c6db7796f357da14f9c1e9fce7c8fdd3903036c9a2f04a8d1"
    },
    {
      "id": "query-log",
      "title": "Query Log",
      "image": "assets/evidence/scifi/query-log.webp",
      "fields": [
        {
          "id": "field1",
          "label": "Log source"
        },
        {
          "id": "field2",
          "label": "Relevant queries"
        },
        {
          "id": "field3",
          "label": "Investigator notes"
        }
      ],
      "sha256": "4f9bf55970cfb86d5a00e403143b7a1c9194f5927b6e601b4fc865006b8c84ab"
    },
    {
      "id": "storage-cache",
      "title": "Storage Cache",
      "image": "assets/evidence/scifi/storage-cache.webp",
      "fields": [
        {
          "id": "field1",
          "label": "Location"
        },
        {
          "id": "field2",
          "label": "Recovered contents"
        },
        {
          "id": "field3",
          "label": "Investigator notes"
        }
      ],
      "sha256": "c8b442f50757ef73b8a298d2cca3fe4ff15b90acc45bd8572f09dcc71eaf6db3"
    },
    {
      "id": "memory-log",
      "title": "Memory Log",
      "image": "assets/evidence/scifi/memory-log.webp",
      "fields": [
        {
          "id": "field1",
          "label": "Log source"
        },
        {
          "id": "field2",
          "label": "Recovered memories"
        },
        {
          "id": "field3",
          "label": "Investigator notes"
        }
      ],
      "sha256": "18ec2ba28ad151f7be45969b524b9c07691cb8a4652096d363fa322c0a314a9f"
    },
    {
      "id": "recovered-communications",
      "title": "Recovered Communications",
      "image": "assets/evidence/scifi/recovered-communications.webp",
      "fields": [
        {
          "id": "field1",
          "label": "Origin"
        },
        {
          "id": "field2",
          "label": "Message contents"
        },
        {
          "id": "field3",
          "label": "Investigator notes"
        }
      ],
      "sha256": "535c2c221824dbd73bf1a527cc15df85d7e7873199d9fd5be5ddde7b038a8676"
    },
    {
      "id": "witness-transaction",
      "title": "Witness / Transaction",
      "image": "assets/evidence/scifi/witness-transaction.webp",
      "fields": [
        {
          "id": "field1",
          "label": "Witness or subject"
        },
        {
          "id": "field2",
          "label": "Transaction details"
        },
        {
          "id": "field3",
          "label": "Investigator notes"
        }
      ],
      "sha256": "3bf00036ce752c6286d2aa1151f62da96a62617273c0221ddd0875daf9934a32"
    },
    {
      "id": "dispatch-anomaly",
      "title": "Security Dispatch Anomaly",
      "image": "assets/evidence/scifi/dispatch-anomaly.webp",
      "fields": [
        {
          "id": "field1",
          "label": "Dispatch record"
        },
        {
          "id": "field2",
          "label": "Observed discrepancy"
        },
        {
          "id": "field3",
          "label": "Investigator notes"
        }
      ],
      "sha256": "c8f41d6f34652a263c8fabc0469a60496c3f1856ebda7b54c5b1a835f194a3f0"
    },
    {
      "id": "security-footage",
      "title": "Compromised Security Footage",
      "image": "assets/evidence/scifi/security-footage.webp",
      "fields": [
        {
          "id": "field1",
          "label": "Recording source"
        },
        {
          "id": "field2",
          "label": "Key observations"
        },
        {
          "id": "field3",
          "label": "Investigator notes"
        }
      ],
      "sha256": "70f3198abe9b13026994aa028c4593b76c0bffebcdbe19c040d352494d49cf38"
    },
    {
      "id": "access-authorization",
      "title": "Access Authorization",
      "image": "assets/evidence/scifi/access-authorization.webp",
      "fields": [
        {
          "id": "field1",
          "label": "Access record"
        },
        {
          "id": "field2",
          "label": "User or origin"
        },
        {
          "id": "field3",
          "label": "Investigator notes"
        }
      ],
      "sha256": "0178d58e8b26606fbe6b1875a50ff4ec749fceebcebc7473fd798a253490af46"
    },
    {
      "id": "archive-analysis",
      "title": "Archive Crime Scene Analysis",
      "image": "assets/evidence/scifi/archive-analysis.webp",
      "fields": [
        {
          "id": "field1",
          "label": "Scene location"
        },
        {
          "id": "field2",
          "label": "Forensic findings"
        },
        {
          "id": "field3",
          "label": "Investigator notes"
        }
      ],
      "sha256": "bb302868ba40d41fa452cb317b102afab4ff5b503bf32ce3db1cb51b8d0312ac"
    },
    {
      "id": "forensic-analysis",
      "title": "Forensic Analysis",
      "image": "assets/evidence/scifi/forensic-analysis.webp",
      "fields": [
        {
          "id": "field1",
          "label": "Scene details"
        },
        {
          "id": "field2",
          "label": "Evidence collected"
        },
        {
          "id": "field3",
          "label": "Investigator notes"
        }
      ],
      "sha256": "b69d2b9263d9e574072f6e0521b850849bc1ec331be27e7a731b1e7961f07b93"
    }
  ]
};
export const themes = Object.freeze({fantasy:theme,scifi:scifiTheme});
export function themeFor(id="fantasy"){
  if(!Object.hasOwn(themes,id))throw Error("Unsupported board theme.");
  return themes[id];
}
export function layoutForTheme(id="fantasy"){return themeFor(id).layoutId??"standard";}
export function templatesFor(themeId="fantasy"){
  themeFor(themeId);
  const fantasy=catalog.templates,scifi=scifiCatalog.templates;
  return themeId==="scifi"?[...scifi,...fantasy]:[...fantasy,...scifi];
}
export function templateFor(id="generic"){
  const t=templatesFor().find(t=>t.id===id);
  if(!t)throw Error("Choose a valid evidence template.");
  return t;
}
export const templateImage=id=>ROOT+templateFor(id).image;

// Supplemental images are alternatives, not new evidence types.
export const supplementalArtwork = [
  {
    "title": "Empty Vial",
    "path": "assets/evidence/extras/empty-vial.webp"
  },
  {
    "title": "Dagger",
    "path": "assets/evidence/extras/dagger.webp"
  },
  {
    "title": "Scrap of Paper",
    "path": "assets/evidence/extras/scrap-paper.webp"
  },
  {
    "title": "Bag of Coins",
    "path": "assets/evidence/extras/coin-pouch.webp"
  },
  {
    "title": "Dwarven Witness",
    "path": "assets/evidence/extras/witness-dwarf-male.webp"
  },
  {
    "title": "Coded Message",
    "path": "assets/evidence/extras/coded-message.webp"
  },
  {
    "title": "Runed Talisman",
    "path": "assets/evidence/extras/runed-talisman.webp"
  },
  {
    "title": "Alchemical Reagent",
    "path": "assets/evidence/extras/alchemical-reagent.webp"
  }
];
export const scifiSupplementalArtwork = [
  {
    "title": "Damaged Datapad",
    "path": "assets/evidence/scifi/extras/damaged-datapad.webp"
  },
  {
    "title": "Access Card",
    "path": "assets/evidence/scifi/extras/access-card.webp"
  },
  {
    "title": "Digital Map Fragment",
    "path": "assets/evidence/scifi/extras/map-fragment.webp"
  },
  {
    "title": "Bagged Physical Evidence",
    "path": "assets/evidence/scifi/extras/bagged-evidence.webp"
  },
  {
    "title": "Recovered Scrap Document",
    "path": "assets/evidence/scifi/extras/scrap-document.webp"
  },
  {
    "title": "Sample Vial",
    "path": "assets/evidence/scifi/extras/sample-vial.webp"
  },
  {
    "title": "Circuit Fragment",
    "path": "assets/evidence/scifi/extras/circuit-fragment.webp"
  },
  {
    "title": "Drone Schematic",
    "path": "assets/evidence/scifi/extras/drone-schematic.webp"
  },
  {
    "title": "Biometric Analysis",
    "path": "assets/evidence/scifi/extras/biometric-analysis.webp"
  },
  {
    "title": "Cybernetic Witness",
    "path": "assets/evidence/scifi/extras/witness-cybernetic.webp"
  }
];
export function artworkChoices(filter="all",preferred="fantasy"){
  const make=(ts,extras,genre)=>[...ts.map(t=>({title:t.title,path:ROOT+t.image,genre})),...extras.map(a=>({title:a.title,path:ROOT+a.path,genre}))];
  const f=make(catalog.templates,supplementalArtwork,"fantasy"),s=make(scifiCatalog.templates,scifiSupplementalArtwork,"scifi");
  if(filter==="fantasy")return f;
  if(filter==="scifi")return s;
  return preferred==="scifi"?[...s,...f]:[...f,...s];
}
