// Ωράρια (8ωρα) & Τομείς Ευθύνης Εποχούμενης Περιπολίας Α.Τ. Καλαμαριάς
window.ANAF_DATA = window.ANAF_DATA || {};
window.ANAF_DATA.vardiesTomeis = {
  "shifts": [
    {
      "id": "proini",
      "label": "06:00–14:00 (8ωρο)",
      "from": "06:00",
      "to": "14:00",
      "nextDay": false,
      "durationHours": 8
    },
    {
      "id": "apogevmatini",
      "label": "14:00–22:00 (8ωρο)",
      "from": "14:00",
      "to": "22:00",
      "nextDay": false,
      "durationHours": 8
    },
    {
      "id": "nykterini",
      "label": "22:00–06:00 επόμ. (8ωρο)",
      "from": "22:00",
      "to": "06:00",
      "nextDay": true,
      "durationHours": 8
    }
  ],
  "sectors": [
    {
      "id": "kalamaria",
      "label": "Καλαμαριά",
      "kind": "standard"
    },
    {
      "id": "kalamaria_xarilaou_analipsi",
      "label": "Καλαμαριά και Χαριλάου-Ανάληψη",
      "kind": "dual"
    }
  ]
};
