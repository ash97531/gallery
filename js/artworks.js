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
 */

const ARTIST = {
  name: "Snigdha",
  studio: "Goltoo Arts",
  tagline: "Ink, colour and resin, made by hand.",
  location: "Bengaluru, India",
  email: "snigdhasiddharth03@gmail.com",
  instagram: "https://instagram.com/yourhandle",
  about: [
    "Snigdha makes everything here by hand, under the studio name Goltoo Arts: fine-line ink drawings, folk-inspired paintings, pastels, and resin jewellery set with real pressed flowers.",
    "Much of it starts from Indian tradition (Kathakali faces, Warli villages, mandala gods) and ends up somewhere more personal: a lantern on a wet night, a duck in a cowboy hat, two dancers against an orange sky.",
  ],
  portrait: "images/art/palace-2.jpg",
};

/* Every piece has a catalogue photo (-1) and a styled photo (-2): on a wall for paintings, in a scene for jewellery. */
const art = (name, wall = "On the wall") => [
  { src: `images/art/${name}-1.jpg`, label: "Artwork" },
  { src: `images/art/${name}-2.jpg`, label: wall },
];

const ARTWORKS = [
  // ── Paintings ──
  { id: 1, title: "Krishna and Sudama", medium: "Acrylic on canvas", series: "Paintings", image: "images/art/palace-1.jpg", featured: true,
    note: "Krishna washes the feet of his childhood friend Sudama in a rose-pink palace.", views: art("palace") },
  { id: 2, title: "Kathakali", medium: "Acrylic on canvas board", series: "Paintings", image: "images/art/kathakali-1.jpg", featured: true,
    note: "The painted face and crown of a Kathakali dancer, set against black.", views: art("kathakali") },
  { id: 3, title: "Two Dancers", year: 2025, medium: "Acrylic on paper", series: "Paintings", image: "images/art/dancers-1.jpg", featured: true,
    note: "Two silhouettes mid-turn against a burnt-orange sky.", views: art("dancers") },
  { id: 4, title: "Peacock in the Orange Tree", year: 2025, medium: "Acrylic on paper", series: "Paintings", image: "images/art/peacock-1.jpg", featured: true,
    note: "A peacock perched in a fruiting tree, on a field of bright yellow.", views: art("peacock") },
  { id: 5, title: "Adorned", medium: "Acrylic on canvas", series: "Paintings", image: "images/art/woman-jewels-1.jpg",
    note: "A dancer in temple jewellery, framed by her own hands.", views: art("woman-jewels") },
  { id: 6, title: "Toucan", medium: "Watercolour and acrylic on paper", series: "Paintings", image: "images/art/toucan-1.jpg",
    note: "A toucan on a branch over a green and yellow wash.", views: art("toucan") },
  { id: 7, title: "Buddha", medium: "Mixed media on paper", series: "Paintings", image: "images/art/buddha-1.jpg",
    note: "A calm face built from layers of warm, scraped colour.", views: art("buddha") },
  { id: 8, title: "Birdsong", medium: "Watercolour and ink on paper", series: "Paintings", image: "images/art/woman-bird-1.jpg",
    note: "A woman with leaves in her hair listens to the bird on her shoulder.", views: art("woman-bird") },

  // ── Ink, pencil & charcoal ──
  { id: 9, title: "Skull & Roots", medium: "Charcoal on paper", series: "Ink & Charcoal", image: "images/art/skull-1.jpg", featured: true,
    note: "A skull overtaken by branching roots.",
    views: [
      ...art("skull"),
      { src: "images/skull-framed.jpg",   label: "Framed" },
      { src: "images/skull-gallery.jpg",  label: "Gallery wall" },
      { src: "images/skull-interior.jpg", label: "At home" },
    ] },
  { id: 10, title: "The Dancer and the Crane", year: 2025, medium: "Ink on paper", series: "Ink & Charcoal", image: "images/art/dancer-crane-1.jpg",
    note: "A classical dancer and a crane, matching each other's lines.", views: art("dancer-crane") },
  { id: 11, title: "Ganesha", year: 2024, medium: "Ink on paper", series: "Ink & Charcoal", image: "images/art/ganesha-pencil-1.jpg",
    note: "Ganesha's head in fine pen work, every surface patterned.", views: art("ganesha-pencil") },
  { id: 12, title: "Om Ganesha", year: 2025, medium: "Ink on paper", series: "Ink & Charcoal", image: "images/art/ganesha-ink-1.jpg",
    note: "Ganesha drawn as a single flowing Om, wrapped in mandala arcs.", views: art("ganesha-ink") },
  { id: 13, title: "Young Krishna", year: 2025, medium: "Graphite on paper", series: "Ink & Charcoal", image: "images/art/krishna-1.jpg",
    note: "Krishna in a peacock-feather crown, drawn in soft pencil.", views: art("krishna") },
  { id: 14, title: "Laughter", medium: "Charcoal on paper", series: "Ink & Charcoal", image: "images/art/portrait-laugh-1.jpg",
    note: "A charcoal portrait caught mid-laugh." },

  // ── Folk art & mandala ──
  { id: 15, title: "Durga", medium: "Ink and acrylic on paper", series: "Folk Art", image: "images/art/durga-1.jpg", featured: true,
    note: "The goddess in black and white, her crown opening into a mandala.", views: art("durga") },
  { id: 16, title: "Mandala Ganesha", medium: "Acrylic and ink", series: "Folk Art", image: "images/art/mandala-ganesha-1.jpg",
    note: "A small Ganesha at the centre of rings of green and gold petals.", views: art("mandala-ganesha") },
  { id: 17, title: "Warli Village", medium: "Warli painting, acrylic on cloth", series: "Folk Art", image: "images/art/warli-1.jpg",
    note: "A Warli border of dancers and pots around a woman at the grinding stone.", views: art("warli") },

  // ── Oil pastels ──
  { id: 18, title: "Lantern", medium: "Oil pastel on paper", series: "Pastels", image: "images/art/lantern-1.jpg",
    note: "A street lantern glowing on a grey night.", views: art("lantern") },
  { id: 19, title: "Cowboy Duck", medium: "Oil pastel on paper", series: "Pastels", image: "images/art/duck-1.jpg",
    note: "A duck in a straw hat and red bandana.", views: art("duck") },
  { id: 20, title: "Frog", medium: "Oil pastel on paper", series: "Pastels", image: "images/art/frog-1.jpg",
    note: "A frog looking straight back at you through the rain.", views: art("frog") },

  // ── Resin jewellery ──
  { id: 21, title: "Pressed Bloom Earrings", medium: "Resin and dried flowers, silver-tone hooks", series: "Resin Jewelry", image: "images/art/earrings-red-1.jpg", featured: true,
    note: "Oval resin drops holding real pink blossoms.",
    views: [
      { src: "images/art/earrings-red-1.jpg", label: "Product" },
      { src: "images/art/earrings-red-2.jpg", label: "On the stand" },
      { src: "images/earrings-hanging.jpg",   label: "Hanging" },
      { src: "images/earrings-side.jpg",      label: "Side" },
    ] },
  { id: 22, title: "Violet Statice Earrings", medium: "Resin and dried flowers, silver-tone hooks", series: "Resin Jewelry", image: "images/art/earrings-violet-1.jpg",
    note: "Purple statice and golden grass sealed in clear resin.",
    views: [
      { src: "images/art/earrings-violet-1.jpg", label: "Product" },
      { src: "images/art/earrings-violet-2.jpg", label: "On the stand" },
    ] },
  { id: 24, title: "Fangs Pendant", medium: "Painted resin in a brass bezel", series: "Resin Jewelry", image: "images/art/pendant-1.jpg",
    note: "A grinning black-and-red face, sculpted and painted by hand.",
    views: [
      { src: "images/art/pendant-1.jpg", label: "Product" },
      { src: "images/art/pendant-2.jpg", label: "On slate" },
    ] },
];

/*
 * Made-to-order pieces, shown in the "Customizables" section with a live builder.
 * Each option group's choices carry the colours the preview uses:
 *   Flowers → `petal` and `petal2`, Flakes → `flake`, Ring → `ring`.
 */
const CUSTOMIZABLES = [
  { id: 201, title: "Initial Key Ring", medium: "Resin, dried flowers and metal flakes", series: "Customizables", image: "images/art/keychain-1.jpg",
    note: "Your letter, poured in clear resin around real pressed flowers.",
    letter: "S",
    views: [
      { src: "images/art/keychain-1.jpg", label: "Product" },
      { src: "images/art/keychain-2.jpg", label: "Styled" },
    ],
    options: [
      { name: "Flowers", choices: [
        { label: "Blue & gold", petal: "#6f86c9", petal2: "#d8b25a" },
        { label: "Rose pink",   petal: "#d9506b", petal2: "#f2a2b3" },
        { label: "Violet",      petal: "#7d55b5", petal2: "#c9a2e8" },
        { label: "Sunflower",   petal: "#f0b429", petal2: "#e57a2e" },
      ] },
      { name: "Flakes", choices: [
        { label: "Gold",   flake: "#d4a944" },
        { label: "Silver", flake: "#c3c7cd" },
        { label: "None",   flake: "transparent" },
      ] },
      { name: "Ring", choices: [
        { label: "Silver", ring: "#b9bcc2" },
        { label: "Gold",   ring: "#c9a24a" },
      ] },
    ] },
];
