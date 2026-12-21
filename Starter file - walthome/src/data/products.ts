export type Product = {
  id: string;
  name: string;
  type: string;
  price: number;
  color: string;
  image: string;
  back: string;
  tag?: string;
  description: string;
};

const photo = (id: string, width = 900) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=85`;

export const products: Product[] = [
  { id: "01", name: "The Everyday Shirt", type: "Shirts", price: 148, color: "Chalk", image: photo("photo-1598033129183-c4f50c736f10"), back: photo("photo-1596755094514-f87e34085b2c"), tag: "BESTSELLER", description: "An easy, oversized layer cut from crisp organic cotton poplin. A little room, a lot of ways to wear it." },
  { id: "02", name: "Soft Form Trouser", type: "Trousers", price: 178, color: "Stone", image: photo("photo-1594633312681-425c7b97ccd1"), back: photo("photo-1506629905607-d9f7f47904d8"), tag: "NEW", description: "A fluid, softly structured trouser with a relaxed rise and a clean, considered line." },
  { id: "03", name: "Studio Knit", type: "Knitwear", price: 154, color: "Oat", image: photo("photo-1576566588028-4147f3842f27"), back: photo("photo-1618354691373-d851c5c3a990"), description: "A tactile, mid-weight knit for the in-between moments. Soft against skin, substantial in hand." },
  { id: "04", name: "Field Jacket", type: "Outerwear", price: 248, color: "Olive", image: photo("photo-1551028719-00167b16eac5"), back: photo("photo-1591047139829-d91aecb6caea"), tag: "LOW STOCK", description: "A practical, quietly handsome outer layer in washed cotton canvas. Built for the long way home." },
  { id: "05", name: "Sculpted Tank", type: "Tops", price: 68, color: "Ink", image: photo("photo-1551488831-00ddcb6c6bd3"), back: photo("photo-1503342217505-b0a15ec3261c"), description: "A clean, close-fitting essential in a substantial rib. Designed to be worn alone or under everything." },
  { id: "06", name: "Weekend Denim", type: "Denim", price: 198, color: "Washed blue", image: photo("photo-1542272604-787c3835535d"), back: photo("photo-1541099649105-f69ad21f3246"), description: "Relaxed straight-leg denim with the feel of a favourite from day one. Responsibly washed in Portugal." },
  { id: "07", name: "Open Weave Polo", type: "Knitwear", price: 168, color: "Ecru", image: photo("photo-1618354691438-25bc04584c23"), back: photo("photo-1618354691373-d851c5c3a990"), tag: "NEW", description: "A breathable cotton-blend knit with an open collar and a subtle, easy drape." },
  { id: "08", name: "Sunday Coat", type: "Outerwear", price: 328, color: "Cocoa", image: photo("photo-1539109136881-3be0616acf4b"), back: photo("photo-1483985988355-763728e1935b"), description: "A long, generous coat with considered proportions. A wardrobe anchor, made to be passed down." },
];
