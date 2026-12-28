// Each step lists the preferred control and alternatives for this view.
const tracks = {
  "draw": {
    "id": "draw",
    "steps": [
      [
        [
          "trace",
          "[data-act=pencil]"
        ]
      ],
      [
        [
          "draw",
          ".terrain .front, .terrain"
        ]
      ],
      [
        [
          "grade",
          "[data-act=grade]"
        ]
      ],
      [
        [
          "leave",
          "[data-act=back]"
        ],
        [
          "compare",
          "[data-act=journey]"
        ]
      ]
    ],
    "keep": false
  },
  "predict": {
    "id": "predict",
    "steps": [
      [
        [
          "meet",
          ".terrain"
        ]
      ],
      [
        [
          "guess",
          "#work .choices"
        ]
      ],
      [
        [
          "why",
          "#reason"
        ]
      ],
      [
        [
          "open",
          "[data-act=grade]"
        ]
      ],
      [
        [
          "leave",
          "[data-act=back]"
        ],
        [
          "compare",
          "[data-act=journey]"
        ]
      ]
    ],
    "keep": false
  },
  "result": {
    "id": "result",
    "steps": [
      [
        [
          "feedback",
          "#work .feedback, #work .follow"
        ]
      ],
      [
        [
          "repeat",
          "#work [data-act=again]"
        ]
      ],
      [
        [
          "record",
          "#work [data-act=record]"
        ]
      ],
      [
        [
          "leave",
          "[data-act=back]"
        ],
        [
          "compare",
          "[data-act=journey]"
        ]
      ]
    ],
    "keep": false
  },
  "rain": {
    "id": "rain",
    "steps": [
      [
        [
          "gauge",
          "#lab.basin .terrain .dropLabels, #lab.basin .terrain .front, #lab.basin .terrain"
        ],
        [
          "water",
          ".terrain .dropLabels"
        ],
        [
          "water",
          ".terrain .front"
        ],
        [
          "wet",
          ".terrain"
        ]
      ],
      [
        [
          "upstream",
          "#lab.basin #catchmentHint, #lab.basin .reachKey"
        ],
        [
          "shift",
          "#steps"
        ],
        [
          "follow",
          "[data-w=fly]"
        ],
        [
          "compare",
          "[data-act=journey]"
        ]
      ],
      [
        [
          "observeP",
          "#lab.basin #probe"
        ],
        [
          "basin",
          "[data-act=catchment]"
        ]
      ],
      [
        [
          "drawReady",
          "#lab.basin [data-act=drawTask]:not(:disabled)"
        ],
        [
          "drawSmall",
          "#lab.basin [data-act=drawTask]:disabled"
        ],
        [
          "point",
          "#probe"
        ],
        [
          "catchment",
          "[data-act=catchment]"
        ]
      ],
      [
        [
          "practice",
          "@a:challenge"
        ],
        [
          "practiceMenu",
          "$about"
        ]
      ],
      [
        [
          "backMap",
          "[data-terrain=ridge]"
        ]
      ]
    ],
    "keep": false
  },
  "sight": {
    "id": "sight",
    "steps": [
      [
        [
          "planFirst",
          "[data-w=scope][data-v=plan][aria-pressed=false]"
        ],
        [
          "planFirst",
          "[data-do=flatMap][aria-pressed=false]"
        ],
        [
          "map",
          "#mapPane"
        ]
      ],
      [
        [
          "sketch",
          "if:[data-do=reveal]|#cross"
        ],
        [
          "compareLine",
          "#cross"
        ]
      ],
      [
        [
          "vote",
          ".ballot"
        ],
        [
          "check",
          "#stats .reading"
        ]
      ],
      [
        [
          "reveal",
          "[data-do=reveal]"
        ],
        [
          "peak",
          "[data-do=goPeak]"
        ],
        [
          "check",
          "#stats .reading"
        ]
      ],
      [
        [
          "height",
          "#raiseTarget"
        ],
        [
          "scope",
          "[data-w=scope][data-v=model], [data-do=raised]"
        ],
        [
          "menu",
          ".terrainModes"
        ]
      ],
      [
        [
          "switch",
          "[data-terrain=rain]"
        ],
        [
          "menu",
          ".terrainModes"
        ]
      ]
    ],
    "keep": false
  }
}
export function chooseTrack() {
  if (document.querySelector("body.rain .taskHead ~ * [data-act=pencil], body.rain #work [data-act=pencil]")) return tracks.draw
  if (document.querySelector("body.rain #work #reason")) return tracks.predict
  if (document.querySelector("body.rain #work [data-act=again]")) return tracks.result
  if (document.querySelector("body.rain")) return tracks.rain
  return tracks.sight
}
