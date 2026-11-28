# Project Brief: "POTHE POTHE" — Interactive Bangladeshi Wedding Invitation Web App

Build an interactive, mobile-first Bangladeshi wedding invitation web app inspired by Utshobi's flagship **"POTHE POTHE"** (`WEDDING · NO. 01`) design, matching the exact aesthetic and structure in `reference_pothe_pothe.jpg`:

## 1. Visual Theme & Custom SVG Artwork
- **Color Palette:** Burgundy (`#7A1C2E`), warm cream/parchment (`#FBF6EC`), truck-art mustard gold (`#D99B26`), terracotta crimson (`#B93728`), royal indigo (`#224B7A`), and Sylhet tea-garden green (`#2C6E49`).
- **Bangladeshi Truck-Art Signboard (Hero & Event Stops):**
  - Ornate arched wooden/metal crown at top featuring sunburst rays, lotus/hibiscus flower, and white doves.
  - Cream title plaque with cursive title (*"Biye"* / *"বিয়ে"*) flanked by red roses & folk-art vertical borders.
  - Stacked colorful painted wooden planks for event subtitle, date, time, and venue address.
  - Yellow Bangladeshi truck number plate (`ঢাকা মেট্রো-গ ১৯-২০২৭`), hanging tassels/chains, reflector lights, twin tires, and mudflap action buttons (`Open in Maps` & `Add to calendar`).
- **Animated Backdrop & Road Scene:**
  - Soft misty sky + layered lush green Sylhet tea-garden hills with parallax depth.
  - Bottom highway road with dashed lane lines, an animated green Bangladeshi CNG auto-rickshaw, and a vintage burgundy bridal convertible car decorated with floral garlands carrying the bride & groom.

## 2. Interactive Mechanics & Features
- **Cinematic Tap-to-Open Cover:** Guests tap the cover signboard so it swings upward (3D CSS physics) and drives over the hill crest into the tea-garden road trip.
- **Scroll-Driven Road Trip (Up to 6 Events):** Scrolling moves the hills and vehicles smoothly while each event (**Gaye Holud**, **Biye**, **Bou-bhat**) arrives sequentially as a custom truck-art roadside signboard stop.
- **One-Tap `EN | বাংলা` Toggle:** Pill switch at top-right toggling all copy, dates, and numerals seamlessly between English and Bangla (`Galada` / `Hind Siliguri` + `Playfair Display`).
- **Live Countdown Timer:** Ticking `Days · Hours · Minutes · Seconds` to the wedding day (with Bangla numeral support when switched to বাংলা).
- **Per-Event Actions:** Working `Open in Maps` links and one-tap `.ics` / Google Calendar `Add to calendar` buttons on every signboard stop.
- **Soft Background Music Toggle:** Floating burgundy audio button (`🔊`) at bottom-right starting gentle instrumental wedding music after the tap-to-open interaction.
- **Guest RSVP Modal:** Clean folk-art styled RSVP sheet (`Going / Maybe / Can't`, guest count, wishes) with optional one-tap WhatsApp confirmation.
