IMG Practice: iPhone prototype
==============================

Open index.html. Everything runs in the browser with no server or internet needed.

What is inside
  index.html      the app
  css/            fonts and base styles
  js/             the app: screens (js/screens), practice zone data (js/zones.js), maps (js/maps.js)
  assets/maps/    aerial maps for zones 6 to 9 (zones 6 and 7: 6.22 px per ft, zones 8 and 9: 6.47 px per yd)
  assets/fonts/   Barlow Condensed and Archivo (SIL Open Font License, licenses included)
  assets/icons/   home screen icons

How it behaves
  - Built for iPhone portrait. It scales to the phone width and scrolls on taller screens.
  - Your name, sessions, scores and progress are stored on the device only (localStorage). Nothing is sent anywhere.
  - There is no sample data. Every score, percentage and chart is worked out from what the player logs.
  - Player / Coach switch is on the home screen.
  - Coach view is a full editor:
      Putting drills (zones 6 and 7): tap the green to place holes and ball spots, drag to move them, nudge distance and direction,
        reorder, name, save. Distances are measured from the photo scale.
      Short game courses (zones 8 and 9): place flags and shots; the lie of every shot is read from the photo. Shot test or up & down.
      Quiz builder: write multiple choice questions. Players play them in Golf IQ under Coach's questions.
  - Sharing: every drill, course and question has a Share button that makes a short code (or a file). The player opens Import on the
    home screen and pastes it. What a coach builds is stored on that phone until it is shared.
  - Hole 10 uses the hand-drawn map from the design. Speed / Range is marked as coming soon.

Practice zones
  Zone 6 and 7: putting greens (lag putting). Zone 8 and 9: chipping greens (short game, up and down).
  Ball spots are placed on the lie you ask for (fringe, fairway, rough, bunker) using the aerial photo itself.

To try it on an iPhone, ask the helpdesk team in Harmony about hosting it securely inside the company.
