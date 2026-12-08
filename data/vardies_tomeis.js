// Ωράρια Βαρδιών (8ωρα) & Τομείς Ευθύνης Α.Τ. Καλαμαριάς
window.ANAF_DATA = window.ANAF_DATA || {};
window.ANAF_DATA.vardiesTomeis = {
  "shifts": [
    {
      "id": "proini",
      "code": "Π",
      "label": "Πρωινή (06:00–14:00)",
      "from": "06:00",
      "to": "14:00",
      "nextDay": false,
      "durationHours": 8,
      "keywords": [
        "πρωινη",
        "βαρδια π",
        "εξι με δεκατεσσερις",
        "06 00",
        "0600"
      ]
    },
    {
      "id": "apogevmatini",
      "code": "Α",
      "label": "Απογευματινή (14:00–22:00)",
      "from": "14:00",
      "to": "22:00",
      "nextDay": false,
      "durationHours": 8,
      "keywords": [
        "απογευματινη",
        "βαρδια α",
        "δεκατεσσερις με εικοσιδυο",
        "14 00",
        "1400"
      ]
    },
    {
      "id": "nykterini",
      "code": "Ν",
      "label": "Νυχτερινή (22:00–06:00 επόμενης)",
      "from": "22:00",
      "to": "06:00",
      "nextDay": true,
      "durationHours": 8,
      "keywords": [
        "νυχτερινη",
        "βαρδια ν",
        "εικοσιδυο με εξι",
        "22 00",
        "2200"
      ]
    }
  ],
  "sectors": [
    {
      "id": "kalamaria",
      "label": "Καλαμαριά",
      "kind": "standard",
      "keywords": [
        "καλαμαρια",
        "τομεας καλαμαριας",
        "μονο καλαμαρια"
      ]
    },
    {
      "id": "kalamaria_xarilaou_analipsi",
      "label": "Καλαμαριά και Χαριλάου-Ανάληψη",
      "kind": "dual",
      "keywords": [
        "διπλος τομεας",
        "διπλο",
        "καλαμαρια και χαριλαου",
        "καλαμαρια χαριλαου αναληψη",
        "χαριλαου αναληψη",
        "χαριλαου",
        "αναληψη"
      ]
    }
  ]
};
