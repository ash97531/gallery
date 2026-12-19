/*
 * ─────────────────────────────────────────────────────────────
 *  YOUR GALLERY CONTENT. This is the only file you need to edit.
 * ─────────────────────────────────────────────────────────────
 *  1. Drop your images into the /images folder (jpg, png, webp, svg).
 *  2. Add one entry per artwork below.
 *  3. Set `featured: true` on the pieces you want in the
 *     "Current Exhibition" hall (5 to 7 works looks best).
 *  `series` drives the filter buttons in the Collection section.
 *  `year` and `size` are optional: leave them out when unknown.
 *  `customize: "earrings"` adds a "Customise" badge that opens the
 *  customise page with that piece selected.
 */

const ARTIST = {
  name: "Snigdha",
  studio: "Snigdha Arts",
  tagline: "Ink, colour, resin and clay. Every piece made by hand, and made only once.",
  location: "Lucknow, India",
  email: "snigdhasiddharth03@gmail.com",
  instagram: "https://www.instagram.com/snigdhaa_pages_/",
  about: [
    "Snigdha makes everything here by hand: fine-line ink drawings, folk-inspired paintings, pastels, clay keyrings, and resin jewellery set with real pressed flowers.",
    "Much of it starts from Indian tradition (Kathakali faces, Warli villages, mandala gods) and ends up somewhere more personal: a lantern on a wet night, a duck in a cowboy hat, two dancers against an orange sky.",
  ],
  portrait: "images/art/palace-2.jpg",
};

/*
 * Sayings shown in the big quote bands between sections. Each band picks one group and
 * fades through its lines. Wrap the word to colour in <em>.
 *   hero: the small line on the front page
 *   art:  why handmade work matters     gift: for visitors thinking of a present
 */
const SAYINGS = [
  { group: "hero", text: "Art can't be <em>copied</em>. It can only be praised." },
  { group: "hero", text: "Thinking of a gift? Give them something <em>no one else</em> has." },
  { group: "hero", text: "Every piece here exists exactly <em>once</em>." },
  { group: "art",  text: "Art is beautiful because it can't be <em>copied</em>. It can only be praised." },
  { group: "art",  text: "A print can be copied. A <em>brushstroke</em> can't." },
  { group: "art",  text: "Made by hand, so no two are ever <em>the same</em>." },
  { group: "art",  text: "Every piece here exists exactly <em>once</em>." },
  { group: "gift", text: "Thinking of gifting someone? Give them a feeling that's <em>theirs alone</em>." },
  { group: "gift", text: "Got a gift to give? Make it <em>one of a kind</em>." },
  { group: "gift", text: "The best gifts aren't bought off a shelf. They're <em>made</em>." },
  { group: "gift", text: "Give them something they'll <em>keep</em>, not something they'll use up." },
];

/* Every piece has a catalogue photo (-1) and a styled photo (-2): on a wall for paintings, in a scene for jewellery. */
const art = (name, wall = "On the wall") => [
  { src: `images/art/${name}-1.jpg`, label: "Artwork" },
  { src: `images/art/${name}-2.jpg`, label: wall },
];

const ARTWORKS = [
  // ── Paintings ──
  { id: 1, title: "Krishna and Sudama", medium: "Acrylic on canvas", series: "Paintings", image: "images/art/palace-1.jpg", featured: true,
    note: "Krishna washes the feet of his childhood friend Sudama in a rose-pink palace.", views: art("palace", "Haveli room") },
  { id: 2, title: "Kathakali", medium: "Acrylic on canvas board", series: "Paintings", image: "images/art/kathakali-1.jpg", featured: true,
    note: "The painted face and crown of a Kathakali dancer, set against black.", views: art("kathakali", "Dining room") },
  { id: 3, title: "Two Dancers", year: 2025, medium: "Acrylic on paper", series: "Paintings", image: "images/art/dancers-1.jpg", featured: true,
    note: "Two silhouettes mid-turn against a burnt-orange sky.", views: art("dancers", "Living room") },
  { id: 4, title: "Peacock in the Orange Tree", year: 2025, medium: "Acrylic on paper", series: "Paintings", image: "images/art/peacock-1.jpg", featured: true,
    note: "A peacock perched in a fruiting tree, on a field of bright yellow.", views: art("peacock", "Breakfast nook") },
  { id: 5, title: "Adorned", medium: "Acrylic on canvas", series: "Paintings", image: "images/art/woman-jewels-1.jpg",
    note: "A dancer in temple jewellery, framed by her own hands.", views: art("woman-jewels", "Dressing room") },
  { id: 6, title: "Toucan", medium: "Watercolour and acrylic on paper", series: "Paintings", image: "images/art/toucan-1.jpg",
    note: "A toucan on a branch over a green and yellow wash.", views: art("toucan", "On the veranda") },
  { id: 7, title: "Buddha", medium: "Mixed media on paper", series: "Paintings", image: "images/art/buddha-1.jpg",
    note: "A calm face built from layers of warm, scraped colour.", views: art("buddha", "Meditation room") },
  { id: 8, title: "Beauty", medium: "Watercolour and ink on paper", series: "Paintings", image: "images/art/woman-bird-1.jpg",
    note: "A woman with leaves in her hair listens to the bird on her shoulder.", views: art("woman-bird", "Reading corner") },
  { id: 25, title: "Starry Portrait", medium: "Acrylic and marker on paper", series: "Paintings", image: "images/art/starry-1.jpg", featured: true,
    note: "A red-bearded man in a straw hat, set inside a swirling starry night.", views: art("starry", "In the studio") },
  { id: 26, title: "Night Lantern", year: 2025, medium: "Watercolour and ink on paper", series: "Paintings", image: "images/art/lantern-blue-1.jpg",
    note: "A wrought-iron lantern glowing against a deep blue dusk.", views: art("lantern-blue", "On the dresser") },
  { id: 30, title: "Grin", medium: "Acrylic on paper", series: "Paintings", image: "images/art/skeleton-1.jpg", featured: true,
    note: "A grinning skeleton under an orange harvest sky, bats overhead.", views: art("skeleton", "In the lounge") },

  // ── Ink, pencil & charcoal ──
  { id: 9, title: "Skull & Roots", medium: "Charcoal on paper", series: "Ink & Charcoal", image: "images/art/skull-1.jpg", featured: true,
    note: "A skull overtaken by branching roots.",
    views: [
      ...art("skull", "In the study"),
      { src: "images/skull-framed.jpg",   label: "Framed" },
      { src: "images/skull-gallery.jpg",  label: "Gallery wall" },
      { src: "images/skull-interior.jpg", label: "At home" },
    ] },
  { id: 10, title: "The Dancer and the Crane", year: 2025, medium: "Ink on paper", series: "Ink & Charcoal", image: "images/art/dancer-crane-1.jpg",
    note: "A classical dancer and a crane, matching each other's lines.", views: art("dancer-crane", "In the hallway") },
  { id: 11, title: "Ganesha", year: 2024, medium: "Ink on paper", series: "Ink & Charcoal", image: "images/art/ganesha-pencil-1.jpg",
    note: "Ganesha's head in fine pen work, every surface patterned.", views: art("ganesha-pencil", "Puja alcove") },
  { id: 12, title: "Om Ganesha", year: 2025, medium: "Ink on paper", series: "Ink & Charcoal", image: "images/art/ganesha-ink-1.jpg",
    note: "Ganesha drawn as a single flowing Om, wrapped in mandala arcs.", views: art("ganesha-ink", "On the stairs") },
  { id: 13, title: "Young Krishna", year: 2025, medium: "Graphite on paper", series: "Ink & Charcoal", image: "images/art/krishna-1.jpg",
    note: "Krishna in a peacock-feather crown, drawn in soft pencil.", views: art("krishna", "Blue salon") },
  { id: 14, title: "Abdul Kalam", medium: "Charcoal on paper", series: "Ink & Charcoal", image: "images/art/portrait-laugh-1.jpg",
    note: "Dr A. P. J. Abdul Kalam caught mid-laugh, in charcoal." },
  { id: 28, title: "Shri Ram", year: 2025, medium: "Charcoal on paper", series: "Ink & Charcoal", image: "images/art/rama-1.jpg", featured: true,
    note: "Shri Ram with his bow, crowned and garlanded, in soft charcoal.", views: art("rama", "Prayer corner") },
  { id: 31, title: "Abdul Kalam", year: 2024, medium: "Graphite and charcoal on paper", series: "Ink & Charcoal", image: "images/art/kalam-1.jpg",
    note: "Dr A. P. J. Abdul Kalam resting his chin on one hand, half a smile, in soft graphite." },

  // ── Fan art ──
  { id: 27, title: "Goku", medium: "Marker and pastel on paper", series: "Fan Art", image: "images/art/goku-1.jpg",
    note: "Goku mid-transformation, hair blazing gold.", views: art("goku", "In the loft") },
  { id: 29, title: "Jiraiya", year: 2025, medium: "Charcoal on paper", series: "Fan Art", image: "images/art/naruto-1.jpg",
    note: "Naruto and Jiraiya sharing one face, the young and the old.", views: art("naruto", "Above the desk") },

  // ── Folk art & mandala ──
  { id: 15, title: "Ma Durga", medium: "Ink and acrylic on paper", series: "Folk Art", image: "images/art/durga-1.jpg", featured: true,
    note: "Ma Durga in black and white, her crown opening into a mandala.", views: art("durga", "In the café") },
  { id: 16, title: "Mandala Ganesha", medium: "Acrylic and ink", series: "Folk Art", image: "images/art/mandala-ganesha-1.jpg",
    note: "A small Ganesha at the centre of rings of green and gold petals.", views: art("mandala-ganesha", "Above the bed") },
  { id: 17, title: "Warli Village", medium: "Warli painting, acrylic on cloth", series: "Folk Art", image: "images/art/warli-1.jpg",
    note: "A Warli border of dancers and pots around a woman at the grinding stone.", views: art("warli", "Farmhouse wall") },

  // ── Oil pastels ──
  { id: 18, title: "Lantern", medium: "Oil pastel on paper", series: "Pastels", image: "images/art/lantern-1.jpg",
    note: "A street lantern glowing on a grey night.", views: art("lantern", "In the kitchen") },
  { id: 19, title: "Cowboy Duck", medium: "Oil pastel on paper", series: "Pastels", image: "images/art/duck-1.jpg",
    note: "A duck in a straw hat and red bandana.", views: art("duck", "In the nursery") },
  { id: 20, title: "Frog", medium: "Oil pastel on paper", series: "Pastels", image: "images/art/frog-1.jpg",
    note: "A frog looking straight back at you through the rain.", views: art("frog", "In the bathroom") },

  // ── Resin jewellery ──
  { id: 21, title: "Pressed Bloom Earrings", medium: "Resin and dried flowers, silver-tone hooks", series: "Resin Jewelry", image: "images/art/earrings-red-1.jpg", featured: true, customize: "earrings",
    note: "Oval resin drops holding real pink blossoms.",
    views: [
      { src: "images/art/earrings-red-1.jpg", label: "Product" },
      { src: "images/art/earrings-red-2.jpg", label: "On the stand" },
      { src: "images/earrings-hanging.jpg",   label: "Hanging" },
      { src: "images/earrings-side.jpg",      label: "Side" },
    ] },
  { id: 22, title: "Violet Statice Earrings", medium: "Resin and dried flowers, silver-tone hooks", series: "Resin Jewelry", image: "images/art/earrings-violet-1.jpg", customize: "earrings",
    note: "Purple statice and golden grass sealed in clear resin.",
    views: [
      { src: "images/art/earrings-violet-1.jpg", label: "Product" },
      { src: "images/art/earrings-violet-2.jpg", label: "On the stand" },
    ] },

  { id: 34, title: "Blush Initial", medium: "Resin, dried flowers and silver leaf, on a split ring", series: "Resin Jewelry", image: "images/art/keyring-a-1.jpg", customize: "keyring",
    note: "A letter A in swirled pink resin, half clear, holding pressed flowers and flakes of silver leaf, with a little round flower charm beside it.",
    views: [
      { src: "images/art/keyring-a-1.jpg", label: "Product" },
      { src: "images/art/keyring-a-2.jpg", label: "Hanging" },
      { src: "images/art/keyring-a-3.jpg", label: "As made" },
    ] },
  // ── Clay art: sculpted by hand, painted and varnished. Made to order (customise page, "clay"). ──
  { id: 32, title: "Miles Morales", medium: "Clay, painted by hand and varnished, on a keyring", series: "Clay Art", image: "images/art/clay-miles-1.jpg", customize: "clay",
    note: "The black-and-red mask, sculpted in clay with raised eyes, every web line painted by hand.",
    views: [
      { src: "images/art/clay-miles-1.jpg", label: "Product" },
      { src: "images/art/clay-miles-2.jpg", label: "In hand" },
    ] },
  { id: 33, title: "Deadpool", medium: "Clay, painted by hand and varnished, on a keyring", series: "Clay Art", image: "images/art/clay-deadpool-1.jpg", customize: "clay",
    note: "A palm-sized mask in deep red, with the black eye patches and seams picked out by hand.",
    views: [
      { src: "images/art/clay-deadpool-1.jpg", label: "Product" },
      { src: "images/art/clay-deadpool-2.jpg", label: "In hand" },
    ] },
  { id: 24, title: "Venom", medium: "Clay, painted by hand, in a brass bezel", series: "Clay Art", image: "images/art/clay-venom-1.jpg", customize: "clay",
    note: "Venom's grin in black and red, sculpted in clay and painted by hand.",
    views: [
      { src: "images/art/clay-venom-1.jpg", label: "Product" },
      { src: "images/art/pendant-1.jpg", label: "On stone" },
      { src: "images/art/pendant-2.jpg", label: "On slate" },
    ] },
];


/* The hero deck on the home page: up to 8 artwork ids, top card first. */
const HERO_DECK = [25, 1, 30, 2, 28, 9, 4, 21];
/* The artwork whose wall photo sits behind the front page when no card is picked. */
const HERO_BACKDROP = 17;

/*
 * Gallery walls on the home page: a few works hung together in one room.
 * Each wall is a photo made in Gemini from the real artworks (see gemini-prompts.md).
 *   wall:   colour of the tab swatch (terracotta, charcoal, tile, sage, navy, blush)
 *   photo:  file in images/walls, 3:2 landscape
 *   alt:    what the photo shows
 *   pieces: artwork id and where its frame sits in the photo, as % of the photo:
 *           left and top of the frame, then its width and height. Tapping that area
 *           opens the artwork. Remeasure these whenever a photo is replaced.
 */
const WALLS = [
  {
    name: "Haveli Salon", pattern: "Salon cluster", wall: "terracotta", photo: "images/walls/wall-1-haveli.jpg",
    alt: "Five paintings hung salon-style on warm terracotta, above a carved teak console with diyas and marigolds.",
    text: "A loose salon hang on warm terracotta, the way old haveli walls collect pictures over the years. The largest painting anchors the middle and the rest gather around it.",
    tip: "Lay the frames out on the floor first, then keep the gaps between them about the same.",
    pieces: [
      { id: 1, box: [35.2, 19.2, 29.3, 54] },
      { id: 2, box: [16, 12.7, 17, 32.2] },
      { id: 15, box: [16, 48.3, 17, 32.4] },
      { id: 4, box: [66.8, 12.9, 18.7, 35.4] },
      { id: 17, box: [66.8, 51.7, 18.7, 27.7] },
    ],
  },
  {
    name: "The Ink Study", pattern: "Grid of four", wall: "charcoal", photo: "images/walls/wall-2-ink.jpg",
    alt: "Four ink and charcoal drawings in a two-by-two grid on a charcoal wall, above a walnut writing desk.",
    text: "Four black-and-white drawings in a tight grid above a writing desk. On a dark wall the white mats glow, and matching frames turn four drawings into one piece.",
    tip: "Keep every gap exactly the same. A grid only works when it is precise.",
    pieces: [
      { id: 9, box: [31.6, 9.9, 17.4, 32.1] },
      { id: 10, box: [51, 9.9, 17.3, 32.1] },
      { id: 11, box: [31.6, 44.4, 17.4, 32.4] },
      { id: 13, box: [51, 44.4, 17.3, 32.4] },
    ],
  },
  {
    name: "Kitchen Ledge", pattern: "Leaning on a ledge", wall: "tile", photo: "images/walls/wall-3-kitchen.jpg",
    alt: "Four pastels leaning on an oak picture ledge against white subway tile, above a butcher-block counter.",
    text: "Bright pastels leaning on a picture ledge above the counter, overlapping a little. Nothing is nailed down, so the line-up can change with the seasons.",
    tip: "Start with the tallest piece at one end and let the heights step down.",
    pieces: [
      { id: 6, box: [14.5, 22.5, 19, 40.8] },
      { id: 18, box: [33.5, 29.5, 18.3, 34.2] },
      { id: 20, box: [51.8, 23.7, 16.8, 40] },
      { id: 19, box: [68.6, 32.2, 16.4, 31.5] },
    ],
  },
  {
    name: "Quiet Corner", pattern: "Row of three", wall: "sage", photo: "images/walls/wall-4-sage.jpg",
    alt: "Three paintings in a row on a sage wall, above a light oak bench with a linen throw.",
    text: "A calm row of three on soft sage, centred on Buddha. The two side pieces are the same size, so the eye settles in the middle.",
    tip: "Hang the centre of the row at eye level, about 150 cm from the floor.",
    pieces: [
      { id: 8, box: [15.7, 18, 20.9, 41.2] },
      { id: 7, box: [39.5, 18, 20.9, 41.2] },
      { id: 12, box: [63.2, 18, 21, 41.2] },
    ],
  },
  {
    name: "Up the Stairs", pattern: "Staircase climb", wall: "navy", photo: "images/walls/wall-5-stairs.jpg",
    alt: "Four frames climbing a navy staircase wall, each one a step higher than the last.",
    text: "Four bold pieces climbing with the staircase, each one a step higher than the last. Deep navy makes the bright colours jump.",
    tip: "Follow the angle of the handrail and keep each frame the same height above it.",
    pieces: [
      { id: 27, box: [17.1, 37.5, 14.5, 27] },
      { id: 29, box: [34.3, 27, 14.4, 27.3] },
      { id: 25, box: [51.2, 15.6, 14.4, 27.3] },
      { id: 30, box: [68.3, 4.9, 14, 27.3] },
    ],
  },
  {
    name: "Blush Hallway", pattern: "Off-centre balance", wall: "blush", photo: "images/walls/wall-6-blush.jpg",
    alt: "One large portrait beside three smaller frames on a blush hallway wall, above a brass console with roses.",
    text: "One large portrait balanced by three smaller pieces beside it. The hang is lopsided on purpose but still feels even.",
    tip: "Line up the top or bottom edges of neighbouring frames so the group holds together.",
    pieces: [
      { id: 5, box: [15.6, 13.8, 29, 51.4] },
      { id: 28, box: [47.2, 13.8, 12.6, 24.3] },
      { id: 26, box: [47.2, 40.9, 12.6, 24.6] },
      { id: 16, box: [62, 22.2, 20.9, 35.2] },
    ],
  },
];

/*
 * ─────────────────────────────────────────────────────────────
 *  CUSTOMISE PAGE (customize.html)
 * ─────────────────────────────────────────────────────────────
 *  pieces:  what can be ordered, and which shapes each one comes in.
 *           A shape with `letters` asks for text (up to that many characters).
 *  designs: what is set inside the resin.
 *  colours: flower colours; the preview cycles through each list.
 *  examples: real pieces shown on the page; clicking one loads its settings.
 */
const CUSTOM = {
  pieces: [
    { id: "keyring",  label: "Key ring", note: "A chunky resin charm on a split ring.",
      shapes: [
        { id: "letter",   label: "Letter",   letters: 1 },
        { id: "circle",   label: "Circle" },
        { id: "heart",    label: "Heart" },
        { id: "hexagon",  label: "Hexagon" },
        { id: "star",     label: "Star" },
        { id: "teardrop", label: "Teardrop" },
        { id: "square",   label: "Square" },
      ] },
    { id: "earrings", label: "Earrings", note: "A matching pair on hooks.",
      shapes: [
        { id: "teardrop", label: "Teardrop" },
        { id: "oval",     label: "Oval" },
        { id: "circle",   label: "Circle" },
        { id: "heart",    label: "Heart" },
        { id: "hexagon",  label: "Hexagon" },
        { id: "star",     label: "Star" },
        { id: "letter",   label: "Initial", letters: 1 },
      ] },
    { id: "bracelet", label: "Bracelet", note: "A wristband, a bangle or an initial in a resin bead.",
      shapes: [
        { id: "beads",  label: "Initial bead", letters: 1 },
        { id: "bangle", label: "Resin bangle" },
        { id: "heart",  label: "Heart charm" },
        { id: "circle", label: "Circle charm" },
        { id: "star",   label: "Star charm" },
      ] },
    { id: "nosering", label: "Nose ring", note: "A tiny stud or a hoop with a resin drop.",
      shapes: [
        { id: "flower", label: "Flower stud" },
        { id: "circle", label: "Round stud" },
        { id: "heart",  label: "Heart stud" },
        { id: "star",   label: "Star stud" },
        { id: "hoop",   label: "Hoop" },
      ] },
  ],
  designs: [
    { id: "blooms",  label: "Pressed blooms" },
    { id: "petals",  label: "Petal confetti" },
    { id: "fern",    label: "Fern & leaves" },
    { id: "breath",  label: "Baby's breath" },
    { id: "swirl",   label: "Ink swirl" },
  ],
  colours: [
    { label: "Blue & gold",    colors: ["#6f86c9", "#d8b25a"] },
    { label: "Rose pink",      colors: ["#d9506b", "#f2a2b3"] },
    { label: "Violet",         colors: ["#7d55b5", "#c9a2e8"] },
    { label: "Sunflower",      colors: ["#f0b429", "#e57a2e"] },
    { label: "Ruby red",       colors: ["#b3202f", "#e0525a"] },
    { label: "Meadow mix",     colors: ["#d9506b", "#f0b429", "#7d55b5", "#5fa8e8"] },
  ],
  tints: [
    { label: "Crystal clear", color: "rgba(255,255,255,0.5)" },
    { label: "Blush",         color: "rgba(244,170,185,0.55)" },
    { label: "Sea glass",     color: "rgba(150,212,200,0.55)" },
    { label: "Amber",         color: "rgba(232,170,80,0.5)" },
    { label: "Smoky",         color: "rgba(120,120,128,0.5)" },
    { label: "Midnight",      color: "rgba(30,40,90,0.75)" },
  ],
  flakes: [
    { label: "Gold",        color: "#d4a944" },
    { label: "Silver",      color: "#c3c7cd" },
    { label: "Rose gold",   color: "#e0a593" },
    { label: "Copper",      color: "#b8693d" },
    { label: "Holographic", color: "holo" },
    { label: "None",        color: "none" },
  ],
  metals: [
    { label: "Silver",    color: "#b9bcc2" },
    { label: "Gold",      color: "#c9a24a" },
    { label: "Rose gold", color: "#d39a87" },
  ],
  examples: [
    { image: "images/art/keychain-1.jpg",       label: "Initial key ring",
      preset: { piece: "keyring", shape: "letter", text: "S", design: "blooms", colour: "Blue & gold", flakes: "Gold", metal: "Silver" } },
    { image: "images/art/earrings-red-1.jpg",    label: "Pressed bloom earrings",
      preset: { piece: "earrings", shape: "oval", design: "blooms", colour: "Rose pink", tint: "Crystal clear", flakes: "None", metal: "Silver" } },
    { image: "images/art/earrings-violet-1.jpg", label: "Violet statice earrings",
      preset: { piece: "earrings", shape: "teardrop", design: "breath", colour: "Violet", tint: "Crystal clear", flakes: "Gold", metal: "Silver" } },
    { image: "images/art/keyring-a-1.jpg",      label: "Blush initial A",
      preset: { piece: "keyring", shape: "letter", text: "A", design: "breath", colour: "Rose pink", tint: "Blush", flakes: "Silver", metal: "Silver" } },
    { image: "images/art/keychain-2.jpg",       label: "Key ring, styled",
      preset: { piece: "keyring", shape: "letter", text: "A", design: "petals", colour: "Meadow mix", flakes: "Gold", metal: "Gold" } },
  ],
};
