/*
  Fortabella catalog — the one file to edit when the shop grows.

  Add a sticker: copy one product block, give it a new unique `id`, put its
  image in shared/products/, and it appears everywhere (shop grid,
  filters, product page, cart). Then run tools/stripe-sync.mjs so Stripe
  can sell it (see stripe/README.md).
  Bilingual designs: list both under `versions` (id "en" / "es"). Shoppers
  pick a version on the product page; the site's language picks the default.
  Add a category: add it to `categories`, then use its id on products.

  Prices, sizes, finishes and descriptions were confirmed by the client for launch
  (2026-12-03). The sticker images are the client's real designs.
*/
window.FORTABELLA = {
  currency: "USD",
  // Stripe checkout: the address of the checkout Worker (stripe/worker.js), e.g.
  // "https://checkout.fortabellashop.com/checkout". Empty = the cart shows the
  // "checkout opens when the shop launches" note. Prices charged come from Stripe,
  // so after changing a price here run tools/stripe-sync.mjs (see stripe/README.md).
  checkoutApi: "https://checkout.fortabellashop.com/checkout",
  // Shipping, charged on the Stripe checkout page. Amounts in dollars.
  //   flat:     the shipping charge on every order
  //   freeOver: orders whose sticker subtotal reaches this ship free (0 = never free)
  // null = not decided yet: checkout then charges no shipping and the cart shows no
  // free-shipping line. After changing these, run tools/stripe-sync.mjs --apply, copy
  // the shipping lines it prints into stripe/wrangler.toml and redeploy the Worker.
  shipping: { flat: 1.5, freeOver: 20 },
  instagram: "https://www.instagram.com/fortabellashop",

  // Reassurance shown under the buy button and in the cart.
  // Confirmed by the client for launch (2026-12-03).
  trust: [
    { en: "Carefully packaged for safe delivery", es: "Empacado con cuidado para una entrega segura" },
    { en: "Waterproof vinyl, made for your water bottle", es: "Vinil a prueba de agua, hecho para tu botella" },
    { en: "From a Latina-owned shop", es: "De una tienda de una Latina" }
  ],

  categories: [
    { id: "glam",  name: { en: "Gym & glam",          es: "Gym y glamour" } },
    { id: "vida",  name: { en: "Coffee & companions", es: "Cafecito y compañía" } },
    { id: "fortabella", name: { en: "Fortabella Signature", es: "Fortabella Signature" } },
    { id: "packs", name: { en: "Packs",               es: "Paquetes" } }
  ],

  products: [
    {
      id: "lifting-and-lashes",
      name: { en: "Lifting and Lashes", es: "Pesas y Pestañas" },
      meaning: { en: "In English or en español", es: "En español o in English" },
      category: "glam",
      price: 4.5,
      featured: true,
      versions: [
        { id: "en", name: "Lifting and Lashes", meaning: { en: "Lifting and lashes", es: "Pesas y pestañas" }, image: "../shared/products/lifting-and-lashes-en.webp" },
        { id: "es", name: "Pesas y Pestañas", meaning: { en: "Weights and lashes", es: "Pesas y pestañas" }, image: "../shared/products/lifting-and-lashes-es.webp" }
      ],
      description: {
        en: "Chrome Old English lettering, a loaded barbell and long lashes, finished with a rose. For the woman who never skips leg day or mascara.",
        es: "Letras góticas en cromo, una barra con discos y pestañas largas, con una rosa. Para la que nunca falta al gym ni al rímel."
      },
      specs: { size: "3 x 2 in", finish: { en: "Waterproof vinyl", es: "Vinil a prueba de agua" } }
    },
    {
      id: "cafecito-y-kettlebells",
      name: { en: "Cafecito y Kettlebells", es: "Cafecito y Kettlebells" },
      meaning: { en: "Coffee and kettlebells", es: "Café y pesas rusas" },
      category: "vida",
      price: 4.5,
      featured: true,
      image: "../shared/products/cafecito-y-kettlebells.webp",
      description: {
        en: "A painted cafecito cup between two 50 lb kettlebells, with roses. For the morning ritual before the workout.",
        es: "Una tacita de cafecito pintada entre dos pesas rusas de 50 lb, con flores. Para el ritual de la mañana antes de entrenar."
      },
      specs: { size: "3 in", finish: { en: "Waterproof vinyl", es: "Vinil a prueba de agua" } }
    },
    {
      id: "pets-and-heavy-sets",
      name: { en: "I Love Pets and Heavy Sets", es: "Patitas y Pesas" },
      meaning: { en: "In English or en español", es: "En español o in English" },
      category: "vida",
      price: 4.5,
      featured: true,
      versions: [
        { id: "en", name: "I Love Pets and Heavy Sets", meaning: { en: "I love pets and heavy sets", es: "Amo a mis mascotas y las series pesadas" }, image: "../shared/products/pets-and-heavy-sets-en.webp" },
        { id: "es", name: "Patitas y Pesas", meaning: { en: "Little paws and weights", es: "Patitas y pesas" }, image: "../shared/products/pets-and-heavy-sets-es.webp" }
      ],
      description: {
        en: "Two dogs and two cats resting on a barbell, framed in red roses. For every lifter whose best training partner has four legs.",
        es: "Dos perritos y dos gatitos sobre una barra, entre rosas rojas. Para quien entrena con su mejor compañía de cuatro patas."
      },
      specs: { size: "3 in", finish: { en: "Waterproof vinyl", es: "Vinil a prueba de agua" } }
    },
    {
      id: "lipstick-and-lifting",
      name: { en: "I Love Lipstick and Lifting", es: "Amo el Labial y Levantar Pesas" },
      meaning: { en: "In English or en español", es: "En español o in English" },
      category: "glam",
      price: 4.5,
      featured: true,
      versions: [
        { id: "en", name: "I Love Lipstick and Lifting", meaning: { en: "I love lipstick and lifting", es: "Amo el labial y levantar pesas" }, image: "../shared/products/lipstick-and-lifting-en.webp" },
        { id: "es", name: "Amo el Labial y Levantar Pesas", meaning: { en: "I love lipstick and lifting weights", es: "Amo el labial y levantar pesas" }, image: "../shared/products/lipstick-and-lifting-es.webp" }
      ],
      description: {
        en: "A red lipstick in a painted floral case beside a pair of 25 lb dumbbells. Glam and gains, both.",
        es: "Un labial rojo con estuche de flores junto a un par de mancuernas de 25 lb. Glamour y fuerza, las dos."
      },
      specs: { size: "3 in", finish: { en: "Waterproof vinyl", es: "Vinil a prueba de agua" } }
    },
    {
      // added 2026-12-05: the logo as a sticker; price, names, size and category from the client.
      // No `meaning`: the name isn't a translation, so cards and the product page skip that line.
      id: "fortabella-signature",
      name: { en: "Fortabella Signature", es: "La Fortaleza Es Belleza" },
      category: "fortabella",
      price: 4.5,
      featured: true,
      image: "../shared/products/fortabella-signature.webp",
      description: {
        en: "The Fortabella logo: cream Old English lettering edged in gold, crimson wild roses and gold filigree, over the motto Strength is beauty, La fortaleza es belleza.",
        es: "El logo de Fortabella: letras góticas color crema con borde dorado, rosas silvestres carmesí y filigrana dorada, sobre el lema Strength is beauty, La fortaleza es belleza."
      },
      specs: { size: "3 x 2 in", finish: { en: "Waterproof vinyl", es: "Vinil a prueba de agua" } }
    },
    {
      id: "paquete-inicial",
      name: { en: "Starter Pack", es: "Paquete Inicial" },
      meaning: { en: "All four designs, one envelope", es: "Los cuatro diseños, un sobre" },
      category: "packs",
      price: 15,
      featured: false,
      includes: ["lifting-and-lashes", "cafecito-y-kettlebells", "pets-and-heavy-sets", "lipstick-and-lifting"],
      // the pack comes all-English or all-Spanish; it stays one card on split grids
      split: false,
      versions: [
        { id: "en", name: { en: "Starter Pack, English", es: "Paquete Inicial, en inglés" } },
        { id: "es", name: { en: "Starter Pack, Spanish", es: "Paquete Inicial, en español" } }
      ],
      description: {
        en: "One of each design in one envelope, all in the language you choose. A first set for you, or a gift for your gym friend.",
        es: "Uno de cada diseño en un sobre, todos en el idioma que elijas. Tu primer set, o un regalo para tu amiga del gym."
      },
      specs: { size: { en: "4 stickers", es: "4 stickers" }, finish: { en: "Waterproof vinyl", es: "Vinil a prueba de agua" } },
      art: { shape: "pack" }
    }
  ]
};
