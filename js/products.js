/*
 * Bloomora product catalogue.
 * The future admin site can replace this file (or load the same shape from an API).
 *
 * price: number in USD, or null = "Price on request" (confirmed on WhatsApp).
 * image: photo path, or null to draw an illustrated bracelet from `beads`.
 * options: choices shown in the quick view (e.g. colours). Optional.
 * personalize: shows a short text field (e.g. initials). Optional.
 */
window.BLOOMORA = {
  shop: {
    name: "Bloomora",
    whatsapp: "96176701035", // +961 76 701 035, digits only
    phoneDisplay: "+961 76 701 035",
    instagram: null, // add the new Instagram URL here later
    currency: "USD",
  },

  categories: [
    { id: "flowers", name: "Flowers" },
    { id: "bracelets", name: "Bracelets" },
  ],

  products: [
    // ---------- Flowers ----------
    {
      id: "blush-burgundy",
      category: "flowers",
      name: "Blush & Burgundy Bouquet",
      tagline: "Pink and burgundy roses with a butterfly",
      description:
        "Seven handmade satin roses in soft pink and deep burgundy, wrapped in cream and gold and finished with a sparkling butterfly.",
      image: "images/blush-burgundy-bouquet.jpg",
      price: null,
      badge: "Bestseller",
    },
    {
      id: "gold-pearl",
      category: "flowers",
      name: "Gold & Pearl Bouquet",
      tagline: "Metallic gold and pearl white roses",
      description:
        "Shiny gold and pearl white satin roses in a golden wrap. A good fit for graduations, anniversaries and other big days.",
      image: "images/gold-pearl-bouquet.jpg",
      price: null,
    },
    {
      id: "royal-blue",
      category: "flowers",
      name: "Royal Blue Bouquet",
      tagline: "Blue and white roses with a silver butterfly",
      description:
        "Royal blue, sky blue and white ribbon roses wrapped in navy polka-dot paper, topped with a silver butterfly.",
      image: "images/royal-blue-butterfly.jpg",
      price: null,
    },
    {
      id: "red-white",
      category: "flowers",
      name: "Red & White Bouquet",
      tagline: "Red and white roses, the classic",
      description:
        "Glossy red and white satin roses in a shimmering red wrap. A classic bouquet that never wilts.",
      image: "images/red-white-bouquet.jpg",
      price: null,
      badge: "Classic",
    },
    {
      id: "custom-bouquet",
      category: "flowers",
      name: "Custom Bouquet",
      tagline: "Your colours, your size",
      description:
        "Tell us your colours, wrapping and size, and we'll make a bouquet just for you.",
      image: "images/mixed-bouquets.jpg",
      price: null,
      badge: "Made for you",
      personalize: { label: "Colours you'd like", placeholder: "e.g. pink & white, 9 roses", max: 60 },
    },
    {
      id: "single-rose",
      category: "flowers",
      name: "Single Rose",
      tagline: "One wrapped rose in your colour",
      description:
        "One satin ribbon rose in lilac wrapping with a gold edge and a ribbon bow. A small gift for any day.",
      image: "images/lavender-rose.jpg",
      price: null,
      options: { label: "Colour", values: ["Lavender", "Fuchsia", "Red", "White", "Blue"] },
    },
    {
      id: "rose-duo",
      category: "flowers",
      name: "Rose Duo",
      tagline: "Two roses with baby's breath",
      description:
        "Two handmade roses wrapped in cream and gold with dried baby's breath and a flowing satin ribbon.",
      image: "images/blue-duo.jpg",
      price: null,
      options: { label: "Colour", values: ["Blue", "Fuchsia", "Red", "White"] },
    },

    // ---------- Bracelets ----------
    {
      id: "braided-cord",
      category: "bracelets",
      name: "Braided Cord Bracelet",
      tagline: "Adjustable, for everyone",
      description:
        "A hand-braided cord bracelet with a sliding knot, so it fits any wrist. Simple, everyday, unisex.",
      image: null,
      beads: { style: "cord" },
      price: null,
      badge: "Unisex",
      options: {
        label: "Colour",
        values: ["Black", "Fuchsia", "Navy", "Sand"],
        swatches: { Black: "#1f1a24", Fuchsia: "#d4007f", Navy: "#1e2a4a", Sand: "#c9b48a" },
      },
    },
    {
      id: "stone-beads",
      category: "bracelets",
      name: "Stone Bead Bracelet",
      tagline: "Matte stone beads on a stretch band",
      description:
        "Matte natural-look stone beads on a strong stretch band. A clean, minimal bracelet that anyone can wear.",
      image: null,
      beads: { style: "beads" },
      price: null,
      badge: "Unisex",
      options: {
        label: "Colour",
        values: ["Onyx", "Rose quartz", "Tiger eye", "White jade"],
        swatches: { Onyx: "#2b2730", "Rose quartz": "#f2b8cf", "Tiger eye": "#a86b2d", "White jade": "#ece8e1" },
      },
    },
    {
      id: "pearl-blossom",
      category: "bracelets",
      name: "Pearl Blossom Bracelet",
      tagline: "Pearls with a small rose charm",
      description:
        "A dainty pearl bracelet with a small rose charm. It goes well with any of our bouquets.",
      image: null,
      beads: { style: "pearl" },
      price: null,
      options: {
        label: "Charm",
        values: ["Fuchsia rose", "White rose", "Gold rose"],
        swatches: { "Fuchsia rose": "#d4007f", "White rose": "#ffffff", "Gold rose": "#c9a24a" },
      },
    },
    {
      id: "crystal",
      category: "bracelets",
      name: "Crystal Bracelet",
      tagline: "Faceted beads with a soft sparkle",
      description:
        "Faceted crystal beads on a stretch band that catch the light with every move.",
      image: null,
      beads: { style: "crystal" },
      price: null,
      options: {
        label: "Colour",
        values: ["Fuchsia", "Clear", "Smoke"],
        swatches: { Fuchsia: "#e0479e", Clear: "#e9eef5", Smoke: "#7d7684" },
      },
    },
    {
      id: "initial",
      category: "bracelets",
      name: "Name Bracelet",
      tagline: "Letter beads with any name",
      description:
        "Letter beads spelling the name, initials or word you choose, finished with accent beads.",
      image: null,
      beads: { style: "letters" },
      price: null,
      badge: "Personalised",
      personalize: { label: "Name or initials", placeholder: "e.g. LINA", max: 10 },
      options: {
        label: "Accent colour",
        values: ["Fuchsia", "Black", "White"],
        swatches: { Fuchsia: "#d4007f", Black: "#1f1a24", White: "#ffffff" },
      },
    },
  ],
};
