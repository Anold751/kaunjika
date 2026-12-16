
export type Product = {
  id: string;
  name: string;
  category: string;
  price: number;
  image: string;
  images: string[];
  colors: string[];
  sizes: string[];
  description: string;
};

export type Outfit = {
  id: string;
  name: string;
  price: number;
  image: string;
};

export type Model = {
  id: string;
  name: string;
  image: string;
  label: string;
  outfits: Outfit[];
};

const photo = (id: string, width = 900) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=85`;

export const models: Model[] = [
  {
    id: "model-1",
    name: "AMARA",
    label: "THE MINIMALIST",
    image: photo("photo-1534528741775-53994a69daeb", 1200),
    outfits: [
      { id: "look1-top", name: "Essential fitted top", price: 32000, image: photo("photo-1551163943-3f6a855d1153", 300) },
      { id: "look1-bottom", name: "Tailored wide-leg trousers", price: 58000, image: photo("photo-1506629905607-d9e3d3f3f5e3", 300) },
      { id: "look1-shoe", name: "Everyday leather sneakers", price: 95000, image: photo("photo-1542291026-7eec264c27ff", 300) },
    ],
  },
  {
    id: "model-2",
    name: "KAI",
    label: "THE STREET EDIT",
    image: photo("photo-1506794778202-cad84cf45f1d", 1200),
    outfits: [
      { id: "look2-top", name: "Oversized street tee", price: 28000, image: photo("photo-1521572163474-6864f9cf17ab", 300) },
      { id: "look2-bottom", name: "Relaxed cargo pants", price: 62000, image: photo("photo-1515886657613-9f3515b0c78f", 300) },
      { id: "look2-shoe", name: "Classic runner sneakers", price: 105000, image: photo("photo-1552346154-21d32810aba3", 300) },
    ],
  },
  {
    id: "model-3",
    name: "ZURI",
    label: "THE STATEMENT",
    image: photo("photo-1531123897727-8f129e1688ce", 1200),
    outfits: [
      { id: "look3-top", name: "Statement jacket", price: 85000, image: photo("photo-1551028719-00167b16eac5", 300) },
      { id: "look3-bottom", name: "Classic denim", price: 55000, image: photo("photo-1541099649105-f69ad21f3246", 300) },
      { id: "look3-shoe", name: "Urban high-tops", price: 115000, image: photo("photo-1525966222134-fcfa99b8ae77", 300) },
    ],
  },
  {
    id: "model-4",
    name: "NOAH",
    label: "THE CLASSIC",
    image: photo("photo-1500648767791-00dcc994a43e", 1200),
    outfits: [
      { id: "look4-top", name: "Premium cotton shirt", price: 42000, image: photo("photo-1603252110481-7ba873bf42ab", 300) },
      { id: "look4-bottom", name: "Straight-fit trousers", price: 52000, image: photo("photo-1473966968600-fa801b869a1a", 300) },
      { id: "look4-shoe", name: "Low-profile sneakers", price: 98000, image: photo("photo-1525966222134-fcfa99b8ae77", 300) },
    ],
  },
  {
    id: "model-5",
    name: "NIA",
    label: "THE CONTEMPORARY",
    image: photo("photo-1524504388940-b1c1722653e1", 1200),
    outfits: [
      { id: "look5-top", name: "Modern cropped jacket", price: 72000, image: photo("photo-1548126032-079a0fb0099d", 300) },
      { id: "look5-bottom", name: "Relaxed denim jeans", price: 55000, image: photo("photo-1541099649105-f69ad21f3246", 300) },
      { id: "look5-shoe", name: "Everyday fashion sneakers", price: 110000, image: photo("photo-1542291026-7eec264c27ff", 300) },
    ],
  },
  {
    id: "model-6",
    name: "LEO",
    label: "THE EXPERIMENTAL",
    image: photo("photo-1501196354995-cbb51c65aaea", 1200),
    outfits: [
      { id: "look6-top", name: "Graphic oversized tee", price: 35000, image: photo("photo-1521572163474-6864f9cf17ab", 300) },
      { id: "look6-bottom", name: "Utility street trousers", price: 65000, image: photo("photo-1515886657613-9f3515b0c78f", 300) },
      { id: "look6-shoe", name: "Statement sneakers", price: 125000, image: photo("photo-1552346154-21d32810aba3", 300) },
    ],
  },
];

export const clothing: Product[] = [
  {
    id: "cloth-01", name: "Essential Oversized Tee", category: "T-SHIRTS", price: 28000,
    image: photo("photo-1521572163474-6864f9cf17ab"), images: [photo("photo-1521572163474-6864f9cf17ab"), photo("photo-1503342217505-b0a15ec3261c")],
    colors: ["Ivory", "Black", "Green"], sizes: ["S", "M", "L", "XL"],
    description: "An everyday essential with a relaxed oversized silhouette.",
  },
  {
    id: "cloth-02", name: "Signature Street Jacket", category: "JACKETS", price: 85000,
    image: photo("photo-1551028719-00167b16eac5"), images: [photo("photo-1551028719-00167b16eac5")],
    colors: ["Black", "Brown"], sizes: ["S", "M", "L", "XL"],
    description: "A statement layer designed for everyday expression.",
  },
  {
    id: "cloth-03", name: "Classic Denim", category: "JEANS", price: 55000,
    image: photo("photo-1541099649105-f69ad21f3246"), images: [photo("photo-1541099649105-f69ad21f3246")],
    colors: ["Blue", "Black"], sizes: ["28", "30", "32", "34", "36"],
    description: "A timeless denim fit for your everyday rotation.",
  },
  {
    id: "cloth-04", name: "Urban Cargo Pants", category: "TROUSERS", price: 62000,
    image: photo("photo-1515886657613-9f3515b0c78f"), images: [photo("photo-1515886657613-9f3515b0c78f")],
    colors: ["Olive", "Black"], sizes: ["S", "M", "L", "XL"],
    description: "Utility-inspired style with a relaxed fit.",
  },
  {
    id: "cloth-05", name: "Premium White Shirt", category: "SHIRTS", price: 42000,
    image: photo("photo-1603252110481-7ba873bf42ab"), images: [photo("photo-1603252110481-7ba873bf42ab")],
    colors: ["White", "Black"], sizes: ["S", "M", "L", "XL"],
    description: "Clean lines and a versatile modern silhouette.",
  },
  {
    id: "cloth-06", name: "Contemporary Blazer", category: "JACKETS", price: 95000,
    image: photo("photo-1591047139829-d91aecb6caea"), images: [photo("photo-1591047139829-d91aecb6caea")],
    colors: ["Black", "Charcoal"], sizes: ["S", "M", "L", "XL"],
    description: "A refined statement for elevated everyday dressing.",
  },
  {
    id: "cloth-07", name: "Relaxed Hoodie", category: "HOODIES", price: 68000,
    image: photo("photo-1556821840-3a63f95609a7"), images: [photo("photo-1556821840-3a63f95609a7")],
    colors: ["Green", "Black", "Grey"], sizes: ["S", "M", "L", "XL"],
    description: "A relaxed layer built for comfort and style.",
  },
  {
    id: "cloth-08", name: "Everyday Sweatshirt", category: "SWEATSHIRTS", price: 58000,
    image: photo("photo-1578768079052-aa76e52ff62e"), images: [photo("photo-1578768079052-aa76e52ff62e")],
    colors: ["Ivory", "Burgundy"], sizes: ["S", "M", "L", "XL"],
    description: "An easy wardrobe staple with a modern shape.",
  },
  {
    id: "cloth-09", name: "Modern Midi Dress", category: "DRESSES", price: 72000,
    image: photo("photo-1539008835657-9e8e9680c956"), images: [photo("photo-1539008835657-9e8e9680c956")],
    colors: ["Black", "Burgundy"], sizes: ["S", "M", "L"],
    description: "A confident silhouette for day-to-evening dressing.",
  },
  {
    id: "cloth-10", name: "Minimal Knit Top", category: "TOPS", price: 38000,
    image: photo("photo-1551163943-3f6a855d1153"), images: [photo("photo-1551163943-3f6a855d1153")],
    colors: ["Ivory", "Black"], sizes: ["S", "M", "L"],
    description: "A versatile essential with a refined finish.",
  },
  {
    id: "cloth-11", name: "Wide-Leg Trousers", category: "TROUSERS", price: 58000,
    image: photo("photo-1506629905607-d9e3d3f3f5e3"), images: [photo("photo-1506629905607-d9e3d3f3f5e3")],
    colors: ["Black", "Stone"], sizes: ["S", "M", "L", "XL"],
    description: "An effortless wide-leg shape with a clean finish.",
  },
  {
    id: "cloth-12", name: "Graphic Culture Tee", category: "T-SHIRTS", price: 35000,
    image: photo("photo-1503342217505-b0a15ec3261c"), images: [photo("photo-1503342217505-b0a15ec3261c")],
    colors: ["Black", "White"], sizes: ["S", "M", "L", "XL"],
    description: "A graphic-inspired statement for everyday wear.",
  },
  {
    id: "cloth-13", name: "Utility Overshirt", category: "SHIRTS", price: 65000,
    image: photo("photo-1598033129183-c4f50c736f10"), images: [photo("photo-1598033129183-c4f50c736f10")],
    colors: ["Olive", "Sand"], sizes: ["S", "M", "L", "XL"],
    description: "A versatile overshirt with utility-inspired details.",
  },
  {
    id: "cloth-14", name: "Classic Bomber", category: "JACKETS", price: 88000,
    image: photo("photo-1548126032-079a0fb0099d"), images: [photo("photo-1548126032-079a0fb0099d")],
    colors: ["Black", "Olive"], sizes: ["S", "M", "L", "XL"],
    description: "A modern bomber for confident layering.",
  },
  {
    id: "cloth-15", name: "Essential Shorts", category: "SHORTS", price: 32000,
    image: photo("photo-1591195853828-11db59a44f6b"), images: [photo("photo-1591195853828-11db59a44f6b")],
    colors: ["Black", "Stone"], sizes: ["S", "M", "L", "XL"],
    description: "Relaxed everyday shorts with a clean profile.",
  },
  {
    id: "cloth-16", name: "Ribbed Tank", category: "TOPS", price: 24000,
    image: photo("photo-1503342217505-b0a15ec3261c"), images: [photo("photo-1503342217505-b0a15ec3261c")],
    colors: ["White", "Black"], sizes: ["S", "M", "L"],
    description: "A simple layering piece for warm-weather styling.",
  },
  {
    id: "cloth-17", name: "Modern Maxi Dress", category: "DRESSES", price: 78000,
    image: photo("photo-1515886657613-9f3515b0c78f"), images: [photo("photo-1515886657613-9f3515b0c78f")],
    colors: ["Black", "Olive"], sizes: ["S", "M", "L"],
    description: "A contemporary dress with an expressive silhouette.",
  },
  {
    id: "cloth-18", name: "Tailored Coat", category: "OUTERWEAR", price: 125000,
    image: photo("photo-1539533018447-63fcce2678e3"), images: [photo("photo-1539533018447-63fcce2678e3")],
    colors: ["Camel", "Black"], sizes: ["S", "M", "L", "XL"],
    description: "An elevated outer layer with timeless appeal.",
  },
  {
    id: "cloth-19", name: "Relaxed Denim Jacket", category: "JACKETS", price: 79000,
    image: photo("photo-1576995853123-5a10305d93c0"), images: [photo("photo-1576995853123-5a10305d93c0")],
    colors: ["Blue", "Black"], sizes: ["S", "M", "L", "XL"],
    description: "A familiar classic reworked for modern styling.",
  },
  {
    id: "cloth-20", name: "Signature Knitwear", category: "KNITWEAR", price: 68000,
    image: photo("photo-1576566588028-4147f3842f27"), images: [photo("photo-1576566588028-4147f3842f27")],
    colors: ["Ivory", "Burgundy", "Green"], sizes: ["S", "M", "L", "XL"],
    description: "A considered knit for a more refined everyday look.",
  },
];

export const sneakers: Product[] = [
  {
    id: "shoe-01", name: "PLUG Runner 01", category: "SNEAKERS", price: 105000,
    image: photo("photo-1542291026-7eec264c27ff"), images: [photo("photo-1542291026-7eec264c27ff"), photo("photo-1552346154-21d32810aba3"), photo("photo-1495555961986-6d4c1ecb7be3")],
    colors: ["Red", "Black", "White"], sizes: ["38", "39", "40", "41", "42", "43", "44"],
    description: "A statement runner built for everyday movement.",
  },
  {
    id: "shoe-02", name: "PLUG Court Low", category: "SNEAKERS", price: 98000,
    image: photo("photo-1525966222134-fcfa99b8ae77"), images: [photo("photo-1525966222134-fcfa99b8ae77"), photo("photo-1495555961986-6d4c1ecb7be3")],
    colors: ["White", "Black"], sizes: ["38", "39", "40", "41", "42", "43", "44"],
    description: "A clean low-profile sneaker for daily rotation.",
  },
  {
    id: "shoe-03", name: "PLUG Street High", category: "SNEAKERS", price: 115000,
    image: photo("photo-1552346154-21d32810aba3"), images: [photo("photo-1552346154-21d32810aba3"), photo("photo-1525966222134-fcfa99b8ae77")],
    colors: ["Black", "White", "Green"], sizes: ["38", "39", "40", "41", "42", "43", "44"],
    description: "A high-top silhouette with streetwear attitude.",
  },
  {
    id: "shoe-04", name: "PLUG Motion 04", category: "SNEAKERS", price: 125000,
    image: photo("photo-1495555961986-6d4c1ecb7be3"), images: [photo("photo-1495555961986-6d4c1ecb7be3"), photo("photo-1542291026-7eec264c27ff")],
    colors: ["White", "Grey"], sizes: ["38", "39", "40", "41", "42", "43", "44"],
    description: "A modern athletic-inspired silhouette.",
  },
];

export const formatPrice = (price: number) =>
  `MK ${price.toLocaleString("en-US")}`;
