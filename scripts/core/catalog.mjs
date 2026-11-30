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
export function templateFor(id="generic"){
  const t=catalog.templates.find(t=>t.id===id);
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
export function artworkChoices(){return [...catalog.templates.map(t=>({title:t.title,path:ROOT+t.image})),...supplementalArtwork.map(a=>({title:a.title,path:ROOT+a.path}))];}
