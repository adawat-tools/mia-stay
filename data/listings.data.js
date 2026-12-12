/* ============================================================================
   Mia Studio lodging platform - LISTING DATA
   ============================================================================
   THIS IS THE ONLY FILE THAT CHANGES WHEN A UNIT IS ADDED, EDITED OR REMOVED.
   The pages read this file at load. No code change, no build step, no rebuild.

   BUILD      v0.2-launchprep
   SCHEMA     listings-1        (documented in docs/DATA-SHAPE.md)
   DATA       synthetic         (no real unit, host, price, photo or address)
   UPDATED    2026-12-12

   TO ADD A REAL, APPROVED UNIT LATER
   1. Copy one object in window.MIA.LISTINGS and change every field.
   2. Keep the same field names and types. Do not add fields the pages do not
      read; they will be ignored silently.
   3. Set DATA_KIND below to "approved-real" only when every unit in this file
      has passed the intake and review form (docs/unit-intake-form.html).
   4. Run tools/check-listings.mjs before uploading. It refuses URLs, phone
      numbers, email addresses and duplicate ids.
   5. Upload this one file to the host. Nothing else needs to change.

   Until step 3 happens, the pages must keep saying the data is synthetic.
   ========================================================================== */

window.MIA = window.MIA || {};
window.MIA.SCHEMA_VERSION = "listings-1";
window.MIA.DATA_KIND = "synthetic";
window.MIA.DATA_UPDATED = "2026-12-12";
window.MIA.BUILD = "0.2.0-launchprep";


window.MIA.CITIES = ["Vellhaven", "Ferrow Quay", "Larch Hollow", "Ostmere"];

/* Hard constraints the guest can insist on. A listing either meets one or it does not. */
window.MIA.DEALBREAKERS = [
  { key: "stepFree",   label: "Step-free entrance" },
  { key: "desk",       label: "Desk and chair" },
  { key: "blackout",   label: "Blackout curtains" },
  { key: "kitchen",    label: "Full kitchen" },
  { key: "lateCheckin",label: "Check-in after 22:00" },
  { key: "parking",    label: "Parking on site" },
  { key: "pets",       label: "Pets welcome" },
  { key: "quiet",      label: "Quiet street at night" }
];

window.MIA.LISTINGS = [
  {
    id: "linen-loft",
    name: "The Linen Loft",
    kind: "Loft",
    city: "Vellhaven",
    area: "Old Quarter",
    hue: 24,
    sleeps: 3, beds: 2, baths: 1, minNights: 2,
    nightly: 132, cleaning: 38, serviceRate: 0.08, taxRate: 0.07,
    host: "Ada Verrin", hostLabel: "Fictional host, 4 places listed",
    responseHours: 2, cancelRecord: "0 cancellations in the last 41 stays",
    checkInFrom: "15:00", checkInTo: "21:00",
    lateRule: "Self check-in box until 23:00. After that, no entry until 07:00.",
    features: { stepFree: false, desk: true, blackout: true, kitchen: true, lateCheckin: false, parking: false, pets: false, quiet: false },
    bestFor: ["Work trips", "Solo stays"],
    notFor: ["Late arrivals", "Anyone who needs a lift"],
    drawback: "Second floor, stairs only, and the market below runs until 23:00 on weeknights.",
    blurb: "A converted textile loft over a covered market hall. One long room for living, a mezzanine bed deck, and a small kitchen along the back wall. Light from both ends in the afternoon.",
    tags: ["loft", "market", "city centre", "stairs", "bright"]
  },
  {
    id: "quiet-room",
    name: "The Quiet Room",
    kind: "Studio",
    city: "Vellhaven",
    area: "Lantern Row",
    hue: 200,
    sleeps: 2, beds: 1, baths: 1, minNights: 1,
    nightly: 96, cleaning: 22, serviceRate: 0.08, taxRate: 0.07,
    host: "Juno Park", hostLabel: "Fictional host, 1 place listed",
    responseHours: 6, cancelRecord: "1 cancellation in the last 28 stays",
    checkInFrom: "14:00", checkInTo: "23:30",
    lateRule: "Keypad entry any hour. The host sends the code by message in the real flow, not here.",
    features: { stepFree: true, desk: true, blackout: true, kitchen: false, lateCheckin: true, parking: false, pets: false, quiet: true },
    bestFor: ["Sleeping well", "Short city breaks"],
    notFor: ["Cooking much", "Two separate beds"],
    drawback: "No real kitchen: a kettle, a fridge and a microwave, and the nearest shop is a nine-minute walk.",
    blurb: "One room behind a courtyard, built for quiet. Double-glazed onto a pedestrian lane with no bars or restaurants. Small desk under the window, bed at the back.",
    tags: ["studio", "quiet", "courtyard", "compact", "central"]
  },
  {
    id: "bramble-court",
    name: "Bramble Court",
    kind: "Cottage",
    city: "Larch Hollow",
    area: "Orchard End",
    hue: 96,
    sleeps: 5, beds: 3, baths: 2, minNights: 3,
    nightly: 168, cleaning: 55, serviceRate: 0.08, taxRate: 0.07,
    host: "Milo Brandt", hostLabel: "Fictional host, 2 places listed",
    responseHours: 12, cancelRecord: "0 cancellations in the last 19 stays",
    checkInFrom: "16:00", checkInTo: "20:00",
    lateRule: "No late arrivals. The host meets guests at the gate.",
    features: { stepFree: false, desk: false, blackout: true, kitchen: true, lateCheckin: false, parking: true, pets: true, quiet: true },
    bestFor: ["Families", "Long weekends"],
    notFor: ["Working stays", "Arriving after 20:00"],
    drawback: "Two of the three bedrooms are up a narrow cottage stair, and there is no desk anywhere in the house.",
    blurb: "A stone cottage at the end of an orchard lane. Big kitchen table, wood stove in the front room, garden with a shed full of bikes. Gravel drive with room for two cars.",
    tags: ["cottage", "garden", "family", "parking", "rural"]
  },
  {
    id: "northlight-studio",
    name: "Northlight Studio",
    kind: "Studio",
    city: "Ferrow Quay",
    area: "Harbour Steps",
    hue: 210,
    sleeps: 2, beds: 1, baths: 1, minNights: 1,
    nightly: 118, cleaning: 30, serviceRate: 0.08, taxRate: 0.07,
    host: "Perrin Vale", hostLabel: "Fictional host, 3 places listed",
    responseHours: 1, cancelRecord: "2 cancellations in the last 60 stays",
    checkInFrom: "15:00", checkInTo: "23:00",
    lateRule: "Lockbox at the door, code sent the morning of arrival.",
    features: { stepFree: true, desk: true, blackout: false, kitchen: true, lateCheckin: true, parking: false, pets: false, quiet: false },
    bestFor: ["Working stays", "Photographers"],
    notFor: ["Sleeping in past sunrise", "Light sleepers"],
    drawback: "North-facing with thin curtains, so the room is bright from about 05:30 in summer. The harbour bar below is audible on weekends.",
    blurb: "A working studio on the top floor of a former net store, kept as a place to draw and stay. Long bench desk, north glass, small galley kitchen, shower room.",
    tags: ["studio", "harbour", "desk", "light", "work"]
  },
  {
    id: "salt-house",
    name: "Salt House",
    kind: "House",
    city: "Ferrow Quay",
    area: "Quay Head",
    hue: 190,
    sleeps: 6, beds: 4, baths: 2, minNights: 2,
    nightly: 214, cleaning: 70, serviceRate: 0.08, taxRate: 0.07,
    host: "The Quay Head Company", hostLabel: "Fictional host, 6 places listed",
    responseHours: 3, cancelRecord: "1 cancellation in the last 74 stays",
    checkInFrom: "15:00", checkInTo: "23:00",
    lateRule: "Keypad entry any hour, with a night porter on the quay until 02:00.",
    features: { stepFree: true, desk: true, blackout: true, kitchen: true, lateCheckin: true, parking: true, pets: true, quiet: true },
    bestFor: ["Groups", "Mixed work and holiday stays"],
    notFor: ["Anyone wanting the cheapest week"],
    drawback: "The most expensive place in the sample, and the fourth bedroom is small enough that it only really suits one person.",
    blurb: "A wide quayside house with the front rooms looking over the water. Kitchen and dining on the ground floor, four bedrooms above, courtyard parking behind.",
    tags: ["house", "waterfront", "group", "parking", "quiet"]
  },
  {
    id: "pine-ridge-cabin",
    name: "Pine Ridge Cabin",
    kind: "Cabin",
    city: "Larch Hollow",
    area: "Pine Ridge",
    hue: 140,
    sleeps: 4, beds: 2, baths: 1, minNights: 2,
    nightly: 148, cleaning: 45, serviceRate: 0.08, taxRate: 0.07,
    host: "Ines Halloway", hostLabel: "Fictional host, 1 place listed",
    responseHours: 8, cancelRecord: "0 cancellations in the last 22 stays",
    checkInFrom: "16:00", checkInTo: "21:00",
    lateRule: "No late arrivals: the track up is unlit.",
    features: { stepFree: false, desk: false, blackout: false, kitchen: true, lateCheckin: false, parking: true, pets: true, quiet: true },
    bestFor: ["Walking", "Bringing a dog"],
    notFor: ["Working stays", "Arriving after dark"],
    drawback: "No desk and no blackout blinds, and the last stretch of the track is gravel that a low car will not like.",
    blurb: "A timber cabin halfway up the ridge, heated by a stove and a back boiler. Two bedrooms, one bathroom, a long veranda, and nothing else for a kilometre.",
    tags: ["cabin", "forest", "walking", "dog", "remote"]
  },
  {
    id: "ostmere-courtyard-flat",
    name: "Ostmere Courtyard Flat",
    kind: "Flat",
    city: "Ostmere",
    area: "Mill Quarter",
    hue: 32,
    sleeps: 2, beds: 1, baths: 1, minNights: 1,
    nightly: 88, cleaning: 25, serviceRate: 0.08, taxRate: 0.07,
    host: "Tobias Crane", hostLabel: "Fictional host, 5 places listed",
    responseHours: 5, cancelRecord: "3 cancellations in the last 52 stays",
    checkInFrom: "15:00", checkInTo: "22:00",
    lateRule: "Lockbox until midnight, then the host asks for a morning arrival.",
    features: { stepFree: true, desk: false, blackout: false, kitchen: true, lateCheckin: false, parking: false, pets: false, quiet: false },
    bestFor: ["Cheap city breaks"],
    notFor: ["Working stays", "Light sleepers"],
    drawback: "The cheapest listing in the sample, and it shows: a sofa instead of a desk, thin curtains, and the courtyard is a loading bay on weekday mornings.",
    blurb: "A one-bedroom flat at the back of a converted mill, reached through a shared courtyard. Kitchen along one wall, bedroom at the quiet end, no view to speak of.",
    tags: ["flat", "budget", "mill", "central", "small"]
  },
  {
    id: "cartwright-rooms",
    name: "The Cartwright Rooms",
    kind: "Flat",
    city: "Ostmere",
    area: "Cartwright Lane",
    hue: 280,
    sleeps: 3, beds: 2, baths: 1, minNights: 2,
    nightly: 126, cleaning: 34, serviceRate: 0.08, taxRate: 0.07,
    host: "Ruth Alvi", hostLabel: "Fictional host, 2 places listed",
    responseHours: 2, cancelRecord: "0 cancellations in the last 37 stays",
    checkInFrom: "14:00", checkInTo: "23:00",
    lateRule: "Keypad entry any hour.",
    features: { stepFree: true, desk: true, blackout: true, kitchen: false, lateCheckin: true, parking: false, pets: false, quiet: true },
    bestFor: ["Working stays", "Two friends"],
    notFor: ["Cooking every night"],
    drawback: "No kitchen: a small pantry with a kettle and a fridge, and the lane has one cafe that closes at 16:00.",
    blurb: "Two rooms on the first floor of a lane house: a bedroom with a proper desk, and a sitting room that takes a second bed. Quiet side of the quarter.",
    tags: ["flat", "desk", "quiet", "two rooms", "central"]
  },
  {
    id: "kestrel-garden-studio",
    name: "Kestrel Garden Studio",
    kind: "Studio",
    city: "Vellhaven",
    area: "Kestrel Gardens",
    hue: 110,
    sleeps: 2, beds: 1, baths: 1, minNights: 2,
    nightly: 104, cleaning: 28, serviceRate: 0.08, taxRate: 0.07,
    host: "Wren Fielding", hostLabel: "Fictional host, 1 place listed",
    responseHours: 4, cancelRecord: "0 cancellations in the last 15 stays",
    checkInFrom: "15:00", checkInTo: "21:30",
    lateRule: "No late arrivals; the gate is locked at 22:00.",
    features: { stepFree: true, desk: true, blackout: true, kitchen: false, lateCheckin: false, parking: true, pets: false, quiet: true },
    bestFor: ["Writing", "Quiet weekends"],
    notFor: ["Late arrivals", "Cooking"],
    drawback: "No kitchen and a hard 22:00 gate, so a late train means a night elsewhere.",
    blurb: "A studio at the bottom of a walled garden, one step from the lawn. Desk facing the hedge, bed under the window, shower room, kettle and fridge but no hob.",
    tags: ["studio", "garden", "quiet", "desk", "parking"]
  },
  {
    id: "old-salt-store",
    name: "Old Salt Store",
    kind: "Loft",
    city: "Ferrow Quay",
    area: "Net Row",
    hue: 260,
    sleeps: 4, beds: 2, baths: 1, minNights: 2,
    nightly: 176, cleaning: 50, serviceRate: 0.08, taxRate: 0.07,
    host: "Sable Court Lettings", hostLabel: "Fictional host, 9 places listed",
    responseHours: 3, cancelRecord: "4 cancellations in the last 88 stays",
    checkInFrom: "15:00", checkInTo: "22:30",
    lateRule: "Lockbox until 01:00.",
    features: { stepFree: false, desk: true, blackout: false, kitchen: true, lateCheckin: true, parking: false, pets: true, quiet: false },
    bestFor: ["Groups of four", "Dogs"],
    notFor: ["Mobility needs", "Early nights"],
    drawback: "One flight of outside steps to the door, no blackout blinds, and Net Row is a working street from 06:00.",
    blurb: "The upper floor of a salt store, opened up into one big room with a mezzanine. Original beams, a long table, a kitchen that was built for a crew.",
    tags: ["loft", "warehouse", "dog", "group", "character"]
  },
  {
    id: "hillside-bothy",
    name: "Hillside Bothy",
    kind: "Cabin",
    city: "Larch Hollow",
    area: "High Field",
    hue: 60,
    sleeps: 2, beds: 1, baths: 1, minNights: 2,
    nightly: 72, cleaning: 20, serviceRate: 0.08, taxRate: 0.07,
    host: "Osric Bell", hostLabel: "Fictional host, 1 place listed",
    responseHours: 14, cancelRecord: "1 cancellation in the last 12 stays",
    checkInFrom: "17:00", checkInTo: "20:00",
    lateRule: "No late arrivals. The host walks guests up.",
    features: { stepFree: false, desk: false, blackout: false, kitchen: false, lateCheckin: false, parking: true, pets: false, quiet: true },
    bestFor: ["One night off-grid"],
    notFor: ["Anyone with a suitcase", "Working stays"],
    drawback: "No kitchen, no desk, a shared water tap outside, and a 20:00 arrival cut-off that rules out most trains.",
    blurb: "A single stone room on the hill with a stove, a bed and a view down the valley. Water from a tap in the yard, shower in the farm building below.",
    tags: ["bothy", "off-grid", "walking", "basic", "cheap"]
  },
  {
    id: "marlowe-house",
    name: "Marlowe House",
    kind: "House",
    city: "Ostmere",
    area: "Charter Square",
    hue: 340,
    sleeps: 8, beds: 5, baths: 3, minNights: 3,
    nightly: 232, cleaning: 80, serviceRate: 0.08, taxRate: 0.07,
    host: "The Charter Square Co.", hostLabel: "Fictional host, 3 places listed",
    responseHours: 6, cancelRecord: "0 cancellations in the last 31 stays",
    checkInFrom: "16:00", checkInTo: "23:00",
    lateRule: "Keypad entry any hour.",
    features: { stepFree: true, desk: true, blackout: true, kitchen: true, lateCheckin: true, parking: true, pets: false, quiet: false },
    bestFor: ["Large groups", "Family gatherings"],
    notFor: ["Pets", "Anyone wanting a quiet square"],
    drawback: "Sits on a square with two bars, so the front bedrooms are loud until closing, and pets are not allowed anywhere in the house.",
    blurb: "A five-bedroom townhouse on the square, laid out over three floors with a kitchen big enough to cook for eight. Small walled yard at the back, one parking space.",
    tags: ["house", "group", "family", "central", "large"]
  }
];
