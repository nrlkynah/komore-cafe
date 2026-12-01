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
  // Japanese Editorial x Zen Minimalism palette
  theme: {
    ivory: "#FBF6EA",   // warm cream (page)
    mist: "#F1EAD8",    // deeper cream (section washes)
    stone: "#E2DAC4",   // lines, frames
    sage: "#A9C27A",    // soft matcha
    forest: "#3F6420",  // matcha green for text on cream: 6.4:1
    deep: "#1F3014",    // deep forest (text, dark rooms): 14:1 on cream
    wood: "#B89D7A"
  },

  currency: {
    prefix: "RM",
    decimals: 0 // set to 2 for prices like RM14.50
  },

  // `id` must match each item's `category`. "all" is added automatically.
  categories: [
    // jp + intro are shown as chapter headings when the whole menu is displayed
    { id: "matcha", label: "Matcha", jp: "抹茶", intro: "Stone-ground and whisked to order." },
    { id: "coffee", label: "Coffee", jp: "珈琲", intro: "Pulled slowly from a seasonal espresso." },
    { id: "tea", label: "Tea", jp: "お茶", intro: "Roasted leaves, blossoms and a little sparkle." },
    { id: "pastries", label: "Pastries", jp: "焼き菓子", intro: "Baked in-house every morning." },
    { id: "desserts", label: "Desserts", jp: "甘味", intro: "Small, sweet endings." }
  ],

  /*
   * The Komore Pour: the scroll-driven ritual under the hero.
   * Each scene uses a photo from assets/images (NAME-800.webp / NAME-1600.webp).
   * Optional: video: "assets/video/NAME.mp4" plays muted and looped while its scene is on screen
   * (the photo stays as its poster and as the fallback).
   * focus / focusMobile = CSS object-position for the crop.
   */
  pour: {
    title: "The Komore Pour",
    jp: "お点前",
    scenes: [
      { id: "beginning", no: "01", title: "The Beginning", jp: "始まり",
        text: "Stone-ground matcha, sifted into a small bowl. The chasen waits beside the chawan.",
        image: "pour-matcha-powder", focus: "50% 30%", focusMobile: "50% 28%",
        alt: "Top-down view of bright green matcha powder in a small white bowl with a bamboo scoop, and a bamboo whisk resting in a grey tea bowl" },
      { id: "whisk", no: "02", title: "The Whisk", jp: "点てる",
        text: "A bamboo chasen, a quick wrist, until a fine jade foam rises.",
        image: "whisk-video-frame", w2: 1366, video: "assets/video/komore-whisk.mp4",
        focus: "50% 50%", focusMobile: "38% 50%",
        alt: "Hands whisking matcha in a grey ceramic bowl with a bamboo chasen, beside a dish of matcha powder" },
      { id: "pour", no: "03", title: "The Pour", jp: "注ぐ",
        text: "Poured slowly over cold milk, the green drifts down and settles into layers.",
        image: "pour-video-frame", w2: 1080, video: "assets/video/komore-pour.mp4", staticImage: "pour-matcha-stream",
        focus: "50% 40%", focusMobile: "50% 38%",
        alt: "Bright green matcha poured from a white jug in a thin stream into a tall glass of milk" },
      { id: "reveal", no: "04", title: "The Reveal", jp: "一服",
        text: "A little pause, a lot of matcha. Yours, whenever you are ready.",
        image: "hero-matcha-latte", w2: 2400, focus: "46% 42%", focusMobile: "46% 40%",
        alt: "The finished iced matcha latte in a ribbed glass on a white marble table in soft daylight",
        cta: "Explore the menu" }
    ]
  },

  // "The green line-up": four drinks shown on coloured sets under the journal (ids from items below)
  lineup: [
    { id: "signature-iced-matcha", color: "#F3DC8E" },
    { id: "matcha-cloud",          color: "#CFE0B0" },
    { id: "yuzu-sparkling-tea",    color: "#F1C9C4" },
    { id: "matcha-mille-feuille",  color: "#FBF8F1" }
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
   * - serve: drinks only. ["hot"], ["iced"] or ["hot", "iced"]. Omit for food.
   *          Drives the Hot / Iced labels and the Hot / Iced filter.
   */
  items: [
    // ---------- MATCHA ----------
    {
      id: "signature-iced-matcha",
      serve: ["iced"],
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
      serve: ["iced"],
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
      serve: ["hot"],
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
      serve: ["hot"],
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
      serve: ["iced"],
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
      serve: ["hot"],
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
      serve: ["hot", "iced"],
      name: "Classic Americano",
      category: "coffee",
      price: 10,
      badge: null,
      description: "Two shots of our seasonal espresso lengthened with hot water. Simple and honest.",
      notes: ["Double espresso", "Hot water", "Dark chocolate, toasted nuts"],
      availability: null,
      image: "classic-americano",
      alt: "Top-down view of black coffee in a white cup on a pale grey surface"
    },
    {
      id: "flat-white",
      serve: ["hot"],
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
      serve: ["hot"],
      name: "Hojicha Latte",
      jp: "ほうじ茶",
      category: "tea",
      price: 16,
      badge: null,
      description: "Roasted Japanese green tea with steamed milk. Toasty, low in caffeine, very comforting.",
      notes: ["Hojicha (roasted green tea)", "Steamed milk", "Roasted, caramel, nutty"],
      availability: null,
      image: null, // no accurate free photo of a hojicha *latte* exists yet — see assets/images/CREDITS.md
      alt: "Hojicha latte"
    },
    {
      id: "yuzu-sparkling-tea",
      serve: ["iced"],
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
      serve: ["hot"],
      name: "Jasmine Green Tea",
      category: "tea",
      price: 11,
      badge: null,
      description: "Green tea leaves scented with jasmine blossoms, served in a pot for one.",
      notes: ["Jasmine-scented green tea", "Served hot, in a pot", "Floral, delicate, clean"],
      availability: null,
      image: "jasmine-green-tea",
      alt: "Steaming cup of amber jasmine tea in a glass cup on a wooden garden table, with white jasmine blossoms beside it"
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
