# V5.83 source quay waterline clipping
Base 8127ae23061eb2fcccee260cef926c5494600f0d V5.82. V5.80 browser CI 47954367007 still active; regression 260/260, terrain and QA pass. Retain source pier rings and priority water levels. Replace fixed three-probe classification with exact polygon intersection cuts on existing outward probe line; unresolved dry/ambiguous sections tracked. Three specialized test bodies passed in V8 harness with adapted imports/asserts (not native Node or browser). Reconstructed actual archived source data and existing affine projection in pure JS, old/new metrics in model units (not real metres):
[
  {
    "i": 0,
    "oldWet": 0.6738005573542275,
    "oldFaces": 40,
    "newWet": 0.6738005573542274,
    "newFaces": 12,
    "total": 0.6738005573542274,
    "pending": 0,
    "cuts": 0,
    "lengths": {
      "sea": 0.6738005573542274
    }
  },
  {
    "i": 1,
    "oldWet": 0.9227897780657921,
    "oldFaces": 50,
    "newWet": 0.9218069377151759,
    "newFaces": 12,
    "total": 0.9566839231486202,
    "pending": 0.034876985433444405,
    "cuts": 3,
    "lengths": {
      "sea": 0.9218069377151759
    }
  }
]
No claim of new survey or structural supports. Same-SHA WebGL and actual visual comparison pending. Do not interrupt running candidate CI or change main approval.
