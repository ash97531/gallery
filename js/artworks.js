/*
 * ─────────────────────────────────────────────────────────────
 *  YOUR GALLERY CONTENT. This is the only file you need to edit.
 * ─────────────────────────────────────────────────────────────
 *  1. Drop your images into the /images folder (jpg, png, webp, svg).
 *  2. Add one entry per artwork below.
 *  3. Set `featured: true` on the pieces you want in the
 *     "Current Exhibition" hall (5 to 7 works looks best).
 *  `series` drives the filter buttons in the Collection section.
 */

const ARTIST = {
  name: "Your Name",
  tagline: "Paintings about light, memory and the quiet in between.",
  location: "Bengaluru, India",
  email: "hello@yourname.art",
  instagram: "https://instagram.com/yourhandle",
  about: [
    "I paint the moments that are easy to miss: late light on a wall, the color of a street after rain, the shape a memory takes when you stop trying to hold it.",
    "My work moves between bold abstraction and soft landscape, mostly in acrylic and gouache on paper and canvas. Each series starts as a sketchbook page and ends somewhere I didn't plan.",
  ],
  portrait: "images/art-03.svg",
};

const ARTWORKS = [
  // `views` (optional) adds extra photos the visitor can flip through in the artwork viewer.
  { id: 101, title: "Skull & Roots",          year: 2026, medium: "Charcoal on paper, framed", size: "", series: "Charcoal",    image: "images/skull-framed.jpg", featured: true,
    note: "Original charcoal drawing: a skull overtaken by branching roots.",
    views: [
      { src: "images/skull-framed.jpg",   label: "Framed" },
      { src: "images/skull-gallery.jpg",  label: "Gallery wall" },
      { src: "images/skull-interior.jpg", label: "At home" },
      { src: "images/skull-corridor.jpg", label: "Corridor" },
    ] },
  { id: 102, title: "Pressed Bloom Earrings", year: 2026, medium: "Resin and dried flowers, silver-tone hooks", size: "", series: "Resin Jewelry", image: "images/earrings-hanging.jpg", featured: true,
    note: "Handmade resin drops holding real pressed blossoms.",
    views: [
      { src: "images/earrings-hanging.jpg", label: "Hanging" },
      { src: "images/earrings-front.jpg",   label: "Front" },
      { src: "images/earrings-side.jpg",    label: "Side" },
      { src: "images/earrings-angle.jpg",   label: "Three-quarter" },
    ] },
  { id: 1,  title: "Evening Strata",     year: 2026, medium: "Acrylic on canvas",   size: "60 × 75 cm",  series: "Color Fields", image: "images/art-01.svg", featured: true,
    note: "Three bands of dusk, stacked the way the sky does it over the lake." },
  { id: 2,  title: "Orbit No. 4",        year: 2026, medium: "Gouache on paper",    size: "45 × 60 cm",  series: "Orbits",       image: "images/art-02.svg", featured: true,
    note: "A study in pull: everything in this frame is falling toward the center." },
  { id: 3,  title: "Low Tide",           year: 2025, medium: "Acrylic on canvas",   size: "90 × 68 cm",  series: "Landscapes",   image: "images/art-03.svg", featured: true,
    note: "Painted from memory the morning after a long walk on the shore." },
  { id: 4,  title: "Assembly",           year: 2025, medium: "Mixed media",         size: "70 × 70 cm",  series: "Shapes",       image: "images/art-04.svg", featured: false,
    note: "Cut-paper shapes arranged until they stopped arguing." },
  { id: 5,  title: "Static",             year: 2025, medium: "Ink on paper",        size: "40 × 55 cm",  series: "Lines",        image: "images/art-05.svg", featured: true,
    note: "Four hundred lines drawn without lifting attention." },
  { id: 6,  title: "Hill Sun",           year: 2025, medium: "Acrylic on board",    size: "90 × 60 cm",  series: "Landscapes",   image: "images/art-06.svg", featured: true,
    note: "The sun sits exactly where it sat in the photograph I didn't take." },
  { id: 7,  title: "Blue Hour Bands",    year: 2024, medium: "Acrylic on canvas",   size: "60 × 80 cm",  series: "Color Fields", image: "images/art-07.svg", featured: false,
    note: "The ten minutes after sunset, divided into its parts." },
  { id: 8,  title: "Orbit No. 1",        year: 2024, medium: "Gouache on paper",    size: "50 × 67 cm",  series: "Orbits",       image: "images/art-08.svg", featured: false,
    note: "Where the Orbits series began." },
  { id: 9,  title: "Current",            year: 2024, medium: "Acrylic on canvas",   size: "100 × 75 cm", series: "Landscapes",   image: "images/art-09.svg", featured: true,
    note: "Layered translucent washes, one for each day I worked on it." },
  { id: 10, title: "Playground",         year: 2024, medium: "Mixed media",         size: "60 × 60 cm",  series: "Shapes",       image: "images/art-10.svg", featured: false,
    note: "Made for, and partly with, my niece." },
  { id: 11, title: "Weather Report",     year: 2023, medium: "Ink on paper",        size: "40 × 55 cm",  series: "Lines",        image: "images/art-11.svg", featured: false,
    note: "A monsoon afternoon, translated into marks." },
  { id: 12, title: "Coastal Morning",    year: 2023, medium: "Acrylic on board",    size: "90 × 60 cm",  series: "Landscapes",   image: "images/art-12.svg", featured: false,
    note: "Warm sun, cold water." },
  { id: 13, title: "Saffron Field",      year: 2023, medium: "Acrylic on canvas",   size: "60 × 75 cm",  series: "Color Fields", image: "images/art-13.svg", featured: false,
    note: "Painted in one sitting, which almost never happens." },
  { id: 14, title: "Orbit No. 2",        year: 2023, medium: "Gouache on paper",    size: "45 × 60 cm",  series: "Orbits",       image: "images/art-14.svg", featured: false,
    note: "The quietest of the Orbits." },
  { id: 15, title: "Ripple Study",       year: 2022, medium: "Acrylic on paper",    size: "100 × 75 cm", series: "Landscapes",   image: "images/art-15.svg", featured: false,
    note: "An early piece, kept because it still teaches me something." },
];
