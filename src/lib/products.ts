export type Product = {
  id: string;
  name: string;
  slug: string;
  category: string;
  description: string;
  price: number;
  sku: string;
  stock: number;
  images: string[];
  fallbackImage?: string;
  isActive: boolean;
  badge?: string;
  color: string;
};

export type StorefrontProductRecord = Omit<
  Product,
  "category" | "color" | "fallbackImage" | "price"
> & {
  category: { name: string };
  price: string | number;
};

export function isProduct(value: unknown): value is Product {
  if (typeof value !== "object" || value === null) return false;
  const record = value as Record<string, unknown>;

  return (
    typeof record.id === "string" &&
    typeof record.name === "string" &&
    typeof record.slug === "string" &&
    typeof record.category === "string" &&
    typeof record.description === "string" &&
    typeof record.price === "number" &&
    Number.isFinite(record.price) &&
    typeof record.sku === "string" &&
    typeof record.stock === "number" &&
    Number.isInteger(record.stock) &&
    record.stock >= 0 &&
    Array.isArray(record.images) &&
    record.images.every((image) => typeof image === "string") &&
    typeof record.isActive === "boolean" &&
    typeof record.color === "string"
  );
}

export function normalizeStorefrontProduct(
  product: StorefrontProductRecord,
): Product {
  const fallbackImage = "/images/still-life-vase.svg";
  return {
    ...product,
    category: product.category.name,
    price: Number(product.price),
    images: product.images.length > 0 ? product.images : [fallbackImage],
    fallbackImage,
    color: "#d9d4c9",
  };
}

export const products: Product[] = [
  {
    id: "00000000-0000-4000-8000-000000000001",
    name: "Arc table lamp",
    slug: "arc-table-lamp",
    category: "Lighting",
    description:
      "A quiet statement in brushed brass and warm, diffused light. Designed to make the softer hours feel a little more special.",
    price: 148,
    sku: "FOR-LGT-001",
    stock: 12,
    images: [
      "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=1200&q=85",
    ],
    fallbackImage: "/images/arc-lamp.svg",
    isActive: true,
    badge: "Bestseller",
    color: "#ded6c7",
  },
  {
    id: "00000000-0000-4000-8000-000000000002",
    name: "Still life vase",
    slug: "still-life-vase",
    category: "Objects",
    description:
      "Hand-finished stoneware with a tactile, gently irregular glaze. Just as lovely holding a single stem as it is on its own.",
    price: 64,
    sku: "FOR-OBJ-002",
    stock: 18,
    images: [
      "https://images.unsplash.com/photo-1578500494198-246f612d3b3d?auto=format&fit=crop&w=1200&q=85",
    ],
    fallbackImage: "/images/still-life-vase.svg",
    isActive: true,
    badge: "New",
    color: "#d8d4c6",
  },
  {
    id: "00000000-0000-4000-8000-000000000003",
    name: "Sunday throw",
    slug: "sunday-throw",
    category: "Textiles",
    description:
      "A soft, breathable throw woven from recycled cotton. The one you reach for on slow mornings and cool evenings.",
    price: 96,
    sku: "FOR-TEX-003",
    stock: 9,
    images: [
      "https://images.unsplash.com/photo-1600369671236-e74521d4b6ad?auto=format&fit=crop&w=1200&q=85",
    ],
    fallbackImage: "/images/sunday-throw.svg",
    isActive: true,
    color: "#d9d4c9",
  },
  {
    id: "00000000-0000-4000-8000-000000000004",
    name: "Everyday cup set",
    slug: "everyday-cup-set",
    category: "Tabletop",
    description:
      "Two stackable cups in a satin, food-safe glaze. Made for the first coffee, the last tea, and everything between.",
    price: 42,
    sku: "FOR-TAB-004",
    stock: 24,
    images: [
      "https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&w=1200&q=85",
    ],
    fallbackImage: "/images/everyday-cups.svg",
    isActive: true,
    color: "#d4d7cc",
  },
  {
    id: "00000000-0000-4000-8000-000000000005",
    name: "Form lounge chair",
    slug: "form-lounge-chair",
    category: "Furniture",
    description:
      "An easy silhouette in solid ash and natural linen. A considered place to settle in, read on, and stay awhile.",
    price: 520,
    sku: "FOR-FUR-005",
    stock: 4,
    images: [
      "https://images.unsplash.com/photo-1598300056393-4aac492f4344?auto=format&fit=crop&w=1200&q=85",
    ],
    fallbackImage: "/images/form-chair.svg",
    isActive: true,
    badge: "Limited",
    color: "#d0d0c5",
  },
  {
    id: "00000000-0000-4000-8000-000000000006",
    name: "Pebble catchall",
    slug: "pebble-catchall",
    category: "Objects",
    description:
      "A small sculptural tray for the things you carry every day. Cast in a softly textured mineral composite.",
    price: 38,
    sku: "FOR-OBJ-006",
    stock: 16,
    images: [
      "https://images.unsplash.com/photo-1490312278390-ab64016e0aa9?auto=format&fit=crop&w=1200&q=85",
    ],
    fallbackImage: "/images/pebble-catchall.svg",
    isActive: true,
    color: "#d9d1c5",
  },
  {
    id: "00000000-0000-4000-8000-000000000007",
    name: "Gather serving bowl",
    slug: "gather-serving-bowl",
    category: "Tabletop",
    description:
      "A generous, low-profile bowl finished by hand. A centerpiece for shared meals and the everyday table.",
    price: 82,
    sku: "FOR-TAB-007",
    stock: 7,
    images: [
      "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=1200&q=85",
    ],
    fallbackImage: "/images/gather-bowl.svg",
    isActive: true,
    color: "#d4cec1",
  },
  {
    id: "00000000-0000-4000-8000-000000000008",
    name: "Low tide side table",
    slug: "low-tide-side-table",
    category: "Furniture",
    description:
      "Solid oak, softened edges, and a finish that lets the grain do the talking. A little surface for everyday rituals.",
    price: 285,
    sku: "FOR-FUR-008",
    stock: 5,
    images: [
      "https://images.unsplash.com/photo-1499933374294-4584851497cc?auto=format&fit=crop&w=1200&q=85",
    ],
    fallbackImage: "/images/low-tide-table.svg",
    isActive: true,
    color: "#d0c8b9",
  },
];

export const categories = [
  "All",
  ...new Set(products.map((product) => product.category)),
];

export function getProduct(slug: string) {
  return products.find((product) => product.slug === slug);
}

export function formatPrice(price: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(price);
}
