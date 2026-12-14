const DATA = {
  campuses: [
    { id: "treskow", name: "Campus Treskowallee" },
    { id: "wilhelminenhof", name: "Campus Wilhelminenhof" }
  ],
  equipment: [
    "Beamer",
    "Whiteboard",
    "Monitor",
    "Videokonferenz"
  ],
  rooms: [
    {
      id: "a101",
      name: "Raum A101",
      campusId: "treskow",
      capacity: 6,
      equipment: ["Beamer", "Whiteboard"]
    },
    {
      id: "b204",
      name: "Raum B204",
      campusId: "treskow",
      capacity: 12,
      equipment: ["Beamer", "Monitor", "Videokonferenz"]
    },
    {
      id: "w015",
      name: "Raum W015",
      campusId: "wilhelminenhof",
      capacity: 4,
      equipment: ["Whiteboard"]
    },
    {
      id: "w220",
      name: "Raum W220",
      campusId: "wilhelminenhof",
      capacity: 20,
      equipment: ["Beamer", "Whiteboard", "Videokonferenz"]
    }
  ],
  timeSlots: [
    "09:00-11:00",
    "11:00-13:00",
    "13:00-15:00",
    "15:00-17:00"
  ]
};
