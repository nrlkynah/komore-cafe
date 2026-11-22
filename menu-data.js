/*
 * KOMORE — central configuration
 * ------------------------------------------------------------
 * Everything a café owner would want to change lives in this file:
 * brand, theme colours, currency, categories, menu items, location,
 * opening hours and social links. index.html and script.js read from here.
 *
 * All items, prices, hours and the location are FICTIONAL DEMO CONTENT.
 */

window.KOMORE_CONFIG = {
  brand: {
    name: "KOMORE",
    subtitle: "Matcha & Coffee House",
    tagline: "A little pause, a lot of matcha.",
    heroLine: "Slow down. Sip something good.",
    // Optional logo image path. Leave empty to use the typographic wordmark.
    logo: "",
    // Small Japanese accent shown in the hero, with its meaning.
    // 木漏れ日 (komorebi) = sunlight filtering through the leaves of trees.
    accentJp: "木漏れ日",
    accentMeaning: "komorebi — sunlight through the leaves",
    description:
      "At KOMORE, we believe the best moments happen when life slows down. From carefully whisked matcha to thoughtfully prepared coffee, every cup is an invitation to pause and enjoy the present."
  },

  // Overrides the CSS custom properties in styles.css (:root).
  theme: {
    ivory: "#F6F5EF",
    mist: "#DCE4D3",
    sage: "#9CAE91",
    forest: "#566D52",
    deep: "#334333",
    wood: "#B89D7A"
  },

  currency: {
    prefix: "RM",
    decimals: 0 // set to 2 for prices like RM14.50
  },

  // `id` must match each item's `category`. "all" is added automatically.
  categories: [
    { id: "matcha", label: "Matcha" },
    { id: "coffee", label: "Coffee" },
    { id: "tea", label: "Tea" },
    { id: "pastries", label: "Pastries" },
    { id: "desserts", label: "Desserts" }
  ],

  // The item opened by the "Featured Special" section.
  featuredItemId: "strawberry-matcha-latte",

  /*
   * Menu items
   * - image: base file name in assets/images/ (expects NAME-800.webp and NAME-1600.webp).
   *          Use null to show a styled placeholder until a real photo is available.
   * - badge: "BESTSELLER", "NEW" or null
   * - availability: short label shown in the detail view, or null
   * - notes: ingredients or tasting notes
   */
  items: [
    // ---------- MATCHA ----------
    {
      id: "signature-iced-matcha",
      name: "Signature Iced Matcha",
      category: "matcha",
      price: 14,
      badge: "BESTSELLER",
      description: "Stone-ground matcha poured over cold fresh milk. Clean, grassy and gently sweet.",
      notes: ["Uji-style matcha", "Fresh milk", "Light cane syrup", "Served iced"],
      availability: null,
      image: "signature-iced-matcha",
      alt: "Iced matcha latte in a tall glass with a black straw, the green matcha settling over white milk"
    },
    {
      id: "strawberry-matcha-latte",
      name: "Strawberry Matcha Latte",
      category: "matcha",
      price: 17,
      badge: "NEW",
      description: "Layers of house strawberry purée, cold milk and vivid matcha. Stir before you sip.",
      notes: ["Strawberry purée", "Fresh milk", "Ceremonial-grade matcha", "Bright, creamy, lightly tart"],
      availability: "Seasonal special",
      image: "strawberry-matcha-latte",
      alt: "Three-layered strawberry matcha latte in a clear glass jar: red strawberry purée, white milk and green matcha"
    },
    {
      id: "matcha-cloud",
      name: "Matcha Cloud",
      category: "matcha",
      price: 18,
      badge: null,
      description: "Our hot matcha latte finished with a soft, velvety cloud of steamed milk foam.",
      notes: ["Matcha", "Steamed milk", "Silky microfoam", "Smooth, round, mellow"],
      availability: null,
      image: "matcha-cloud",
      alt: "Hot matcha latte with leaf latte art in a white cup on a dark wooden table"
    },
    {
      id: "hot-ceremonial-matcha",
      name: "Hot Ceremonial Matcha",
      category: "matcha",
      price: 15,
      badge: null,
      description: "Whisked to order with water just off the boil. Pure matcha, nothing added.",
      notes: ["Ceremonial-grade matcha", "Soft water at 80°C", "Umami, vegetal, lingering finish"],
      availability: null,
      image: "hot-ceremonial-matcha",
      alt: "Hot matcha in handmade ceramic cups beside a dish of matcha powder and a bamboo scoop"
    },

    // ---------- COFFEE ----------
    {
      id: "iced-spanish-latte",
      name: "Iced Spanish Latte",
      category: "coffee",
      price: 15,
      badge: "BESTSELLER",
      description: "Double espresso, cold milk and a touch of condensed milk for a rich, rounded sweetness.",
      notes: ["Double espresso", "Fresh milk", "Condensed milk", "Caramel, cocoa, creamy"],
      availability: null,
      image: "iced-spanish-latte",
      alt: "Iced latte in a glass with espresso swirling through the milk"
    },
    {
      id: "vanilla-oat-latte",
      name: "Vanilla Oat Latte",
      category: "coffee",
      price: 17,
      badge: null,
      description: "Espresso with steamed oat milk and house vanilla syrup. Plant-based by default.",
      notes: ["Espresso", "Oat milk", "House vanilla syrup", "Soft, nutty, warming"],
      availability: null,
      image: "vanilla-oat-latte",
      alt: "Hand holding a latte with rosetta latte art against a pale background"
    },
    {
      id: "classic-americano",
      name: "Classic Americano",
      category: "coffee",
      price: 10,
      badge: null,
      description: "Two shots of our seasonal espresso lengthened with hot water. Simple and honest.",
      notes: ["Double espresso", "Hot water", "Dark chocolate, toasted nuts"],
      availability: "Also served iced",
      image: "classic-americano",
      alt: "Top-down view of black coffee in a white cup on a pale grey surface"
    },
    {
      id: "flat-white",
      name: "Flat White",
      category: "coffee",
      price: 13,
      badge: null,
      description: "A short, strong ristretto with a thin layer of silky steamed milk.",
      notes: ["Ristretto", "Steamed milk", "Balanced, velvety, bold"],
      availability: null,
      image: "flat-white",
      alt: "Flat white with tulip latte art in a white cup and saucer on a wooden table"
    },

    // ---------- TEA ----------
    {
      id: "hojicha-latte",
      name: "Hojicha Latte",
      category: "tea",
      price: 16,
      badge: null,
      description: "Roasted Japanese green tea with steamed milk. Toasty, low in caffeine, very comforting.",
      notes: ["Hojicha (roasted green tea)", "Steamed milk", "Roasted, caramel, nutty"],
      availability: null,
      image: null, // no accurate licensed photo found yet — see assets/images/CREDITS.md
      alt: "Hojicha latte"
    },
    {
      id: "yuzu-sparkling-tea",
      name: "Yuzu Sparkling Tea",
      category: "tea",
      price: 15,
      badge: "NEW",
      description: "Cold-brewed green tea, yuzu citrus and sparkling water over ice.",
      notes: ["Cold-brew green tea", "Yuzu", "Sparkling water", "Zesty, floral, refreshing"],
      availability: null,
      image: "yuzu-sparkling-tea",
      alt: "Two tall glasses of iced citrus tea with fresh citrus slices, thyme and copper straws"
    },
    {
      id: "jasmine-green-tea",
      name: "Jasmine Green Tea",
      category: "tea",
      price: 11,
      badge: null,
      description: "Green tea leaves scented with jasmine blossoms, served in a pot for one.",
      notes: ["Jasmine-scented green tea", "Served hot, in a pot", "Floral, delicate, clean"],
      availability: null,
      image: null, // no accurate licensed photo found yet — see assets/images/CREDITS.md
      alt: "Jasmine green tea"
    },

    // ---------- PASTRIES ----------
    {
      id: "butter-croissant",
      name: "Butter Croissant",
      category: "pastries",
      price: 9,
      badge: null,
      description: "Laminated with cultured butter over three days. Crisp outside, honeycomb inside.",
      notes: ["Cultured butter", "French flour", "Served warm with butter"],
      availability: "Baked fresh each morning",
      image: "butter-croissant",
      alt: "Golden butter croissant on a white plate with a pat of butter and a knife"
    },
    {
      id: "almond-croissant",
      name: "Almond Croissant",
      category: "pastries",
      price: 12,
      badge: "BESTSELLER",
      description: "Twice-baked croissant filled with almond frangipane, topped with flaked almonds.",
      notes: ["Almond frangipane", "Flaked almonds", "Icing sugar", "Contains nuts"],
      availability: null,
      image: "almond-croissant",
      alt: "Almond croissants dusted with icing sugar and flaked almonds"
    },
    {
      id: "matcha-mille-feuille",
      name: "Matcha Mille-Feuille",
      category: "pastries",
      price: 14,
      badge: "NEW",
      description: "Caramelised puff pastry layered with matcha crème pâtissière and piped matcha cream.",
      notes: ["Puff pastry", "Matcha crème pâtissière", "Matcha cream", "Contains dairy, egg, gluten"],
      availability: null,
      image: "matcha-mille-feuille",
      alt: "Matcha mille-feuille with piped green matcha cream on a white plate dusted with matcha"
    },

    // ---------- DESSERTS ----------
    {
      id: "basque-burnt-cheesecake",
      name: "Basque Burnt Cheesecake",
      category: "desserts",
      price: 19,
      badge: "BESTSELLER",
      description: "Deeply caramelised top, soft and barely-set creamy centre. Best enjoyed slightly warm.",
      notes: ["Cream cheese", "Fresh cream", "Free-range eggs", "Caramelised top"],
      availability: "Limited slices daily",
      image: "basque-burnt-cheesecake",
      alt: "Slice of burnt Basque cheesecake with a caramelised top and creamy centre"
    },
    {
      id: "strawberry-shortcake",
      name: "Strawberry Shortcake",
      category: "desserts",
      price: 18,
      badge: null,
      description: "Japanese-style chiffon sponge, lightly sweetened cream and fresh strawberries.",
      notes: ["Chiffon sponge", "Chantilly cream", "Fresh strawberries"],
      availability: null,
      image: "strawberry-shortcake",
      alt: "Slice of strawberry shortcake with cream layers and a strawberry on top"
    },
    {
      id: "matcha-tiramisu",
      name: "Matcha Tiramisu",
      category: "desserts",
      price: 20,
      badge: null,
      description: "Matcha-soaked sponge layered with mascarpone cream, served in a glass.",
      notes: ["Mascarpone", "Matcha", "Sponge fingers", "Contains dairy, egg, gluten"],
      availability: null,
      image: "matcha-tiramisu",
      alt: "Matcha tiramisu layered in a glass, dusted with powder, with small purple flowers beside it"
    }
  ],

  location: {
    name: "Demo Café",
    area: "Kuala Lumpur, Malaysia",
    // Set a real address and a Google Maps link to show the map button.
    address: "",
    mapUrl: ""
  },

  hours: {
    label: "Demo hours — for illustration only",
    rows: [
      { days: "Monday – Friday", time: "8:00 am – 6:00 pm" },
      { days: "Saturday – Sunday", time: "9:00 am – 7:00 pm" }
    ]
  },

  // Leave url empty to hide a link. Nothing is shown until at least one is set.
  social: [
    { label: "Instagram", url: "" },
    { label: "TikTok", url: "" },
    { label: "Facebook", url: "" }
  ]
};
