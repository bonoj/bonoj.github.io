import {compile} from './authoring.mjs';
import {create,defaults} from './engine.mjs';
export const specimens=[
  {
    "schemaVersion": 1,
    "id": "Innsmouth",
    "intent": "Inherited industrial fabric, wet isolation and declining upkeep",
    "seed": 73,
    "duration": 150,
    "initial": {
      "rainfall": 0,
      "industry": 2.8,
      "resource": 2.5,
      "survey": 0.1
    },
    "interventions": [
      {
        "tick": 61,
        "overrides": {
          "rainfall": 1.5,
          "maintenance": 0.2,
          "industry": 0.2
        },
        "rationale": "Decline and sustained flooding"
      }
    ],
    "expectations": [
      "Low access and retained industrial fabric"
    ],
    "provenance": [
      "Interpretive brief, not canonical geography"
    ]
  },
  {
    "schemaVersion": 1,
    "id": "Arkham",
    "intent": "Institutional continuity and standardized occupation",
    "seed": 73,
    "duration": 150,
    "initial": {
      "rainfall": 0,
      "survey": 3,
      "institution": 2.8,
      "route": 2.5,
      "maintenance": 2
    },
    "interventions": [],
    "expectations": [
      "High alignment and market share"
    ],
    "provenance": [
      "Interpretive brief, not canonical geography"
    ]
  },
  {
    "schemaVersion": 1,
    "id": "Cinder Reach",
    "intent": "Resource-driven growth followed by organized redevelopment",
    "seed": 73,
    "duration": 150,
    "initial": {
      "rainfall": 0,
      "industry": 3,
      "resource": 2.8,
      "survey": 0
    },
    "interventions": [
      {
        "tick": 76,
        "overrides": {
          "industry": 0.2,
          "survey": 2.8,
          "route": 2.5,
          "reuse": 3
        },
        "rationale": "Shift from extraction toward surveyed occupation"
      }
    ],
    "expectations": [
      "Mixed construction practice"
    ],
    "provenance": [
      "Interpretive brief, not canonical geography"
    ]
  },
  {
    "schemaVersion": 1,
    "id": "Control",
    "intent": "Common default pressures with explicit dry climate",
    "seed": 73,
    "duration": 150,
    "initial": {
      "rainfall": 0
    },
    "interventions": [],
    "expectations": [],
    "provenance": [
      "Interpretive brief, not canonical geography"
    ]
  }
];
export function specimenHistory(d,seed=d.seed){const c=compile({...d,seed},defaults),w=create(seed),frames=[structuredClone(w.state)];for(const p of c.pressures){w.step(p);frames.push(structuredClone(w.state));}return {w,frames,compiled:c};}
