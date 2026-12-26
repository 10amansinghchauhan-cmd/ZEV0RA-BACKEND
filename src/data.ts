export const img = (id: string, w = 900) =>
  `https://images.unsplash.com/${id}?q=80&w=${w}&auto=format&fit=crop`;

export interface Product {
  id: string;
  name: string;
  price: number;
  oldPrice?: number;
  category: string;
  type: string;
  image: string;
  gallery: string[];
  colors: string[];
  sizes: string[];
  badge?: "NEW" | "BESTSELLER" | "LIMITED" | "SALE";
  rating: number;
  reviews: number;
  gsm: string;
  fabric: string;
  desc: string;
  stock: number;
  popularity: number;
  createdAt: number;
}

const P = (
  id: string, name: string, price: number, category: string, type: string,
  image: string, colors: string[], badge: Product["badge"], rating: number,
  reviews: number, gsm: string, fabric: string, desc: string, stock: number,
  popularity: number, createdAt: number, oldPrice?: number
): Product => ({
  id, name, price, oldPrice, category, type, image,
  gallery: [image, img("photo-1523381210434-271e8be1f52b"), img("photo-1576566588028-4147f3842f27"), img("photo-1503341504253-dff4815485f1")],
  colors, sizes: ["S", "M", "L", "XL", "XXL"], badge, rating, reviews, gsm, fabric, desc, stock, popularity, createdAt,
});

export const PRODUCTS: Product[] = [
  P("zv-001", "VOID OVERSIZED TEE", 1299, "Oversized T-Shirts", "Oversized", img("photo-1521572163474-6864f9cf17ab"), ["#090909", "#F5F4F0", "#777777"], "BESTSELLER", 4.8, 1243, "240 GSM", "100% Combed Cotton", "Drop-shoulder oversized silhouette with heavyweight 240 GSM combed cotton. Boxy fit, ribbed crew neck, pre-shrunk.", 42, 98, 8),
  P("zv-002", "MONO HOODIE 01", 2499, "Hoodies", "Hoodie", img("photo-1556821840-3a63f95609a7"), ["#090909", "#F5F4F0"], "NEW", 4.9, 862, "400 GSM", "French Terry Cotton", "Double-lined hood, kangaroo pocket and brushed fleece interior. Garment-washed for a lived-in feel.", 18, 95, 12),
  P("zv-003", "ESSENTIAL CREW TEE", 999, "Regular T-Shirts", "Regular", img("photo-1576566588028-4147f3842f27"), ["#090909", "#F5F4F0", "#B8B8B8"], "BESTSELLER", 4.7, 2104, "220 GSM", "100% Cotton", "The perfect regular-fit tee. Clean lines, structured shoulders, bio-washed for softness.", 120, 92, 5),
  P("zv-004", "STREET CARGO HOODIE", 2799, "Hoodies", "Hoodie", img("photo-1611312449408-cece6aa65c3d"), ["#151515", "#777777"], "LIMITED", 4.8, 431, "420 GSM", "Loopwheel Cotton", "Limited drop. Heavy loopwheel cotton with tonal embroidery and utility drawstrings.", 9, 88, 11),
  P("zv-005", "GRAPHIC BACK PRINT TEE", 1499, "Oversized T-Shirts", "Oversized", img("photo-1503341504253-dff4815485f1"), ["#090909", "#F5F4F0"], "NEW", 4.6, 318, "240 GSM", "Combed Cotton", "Oversized fit with a bold back graphic print. Puff-print chest logo.", 56, 84, 10),
  P("zv-006", "ZIP-UP SWEATSHIRT", 2199, "Sweatshirts", "Sweatshirt", img("photo-1618354691373-d851c5c3a990"), ["#090909", "#B8B8B8"], undefined, 4.7, 529, "380 GSM", "Brushed Fleece", "Full-zip sweatshirt with ribbed cuffs and hem. Layer-ready essential.", 34, 76, 4),
  P("zv-007", "ZEVORA SNAPBACK", 799, "Caps", "Cap", img("photo-1588850561407-ed78c282e89b"), ["#090909", "#F5F4F0"], "NEW", 4.5, 267, "—", "Structured Twill", "Six-panel structured cap with embroidered ZEVORA wordmark and snap closure.", 88, 71, 9),
  P("zv-008", "TOTE / ACCESSORY SET", 599, "Accessories", "Accessory", img("photo-1553062407-98eeb64c6a62"), ["#090909", "#F5F4F0"], undefined, 4.6, 198, "—", "Canvas", "Heavy canvas carry set — tote + pouch. Everyday carry, elevated.", 64, 65, 3),
  P("zv-009", "WASHED OVERSIZED TEE", 1399, "Oversized T-Shirts", "Oversized", img("photo-1620799140408-edc6dcb6d633"), ["#777777", "#090909"], "SALE", 4.7, 743, "230 GSM", "Garment-Dyed Cotton", "Vintage washed oversized tee with faded pigment dye. Each piece unique.", 27, 90, 7, 1799),
  P("zv-010", "CLASSIC WHITE TEE", 899, "Regular T-Shirts", "Regular", img("photo-1583743814966-8936f5b7be1a"), ["#F5F4F0", "#090909"], "BESTSELLER", 4.8, 1876, "200 GSM", "Supima Cotton", "Crisp white essential in premium Supima cotton. Tailored regular fit.", 150, 94, 2),
  P("zv-011", "STUDIO CREW SWEAT", 1999, "Sweatshirts", "Sweatshirt", img("photo-1596755094514-f87e34085b2c"), ["#F5F4F0", "#090909"], "NEW", 4.7, 356, "360 GSM", "Cotton Blend", "Relaxed crew sweatshirt with dropped shoulders and tonal branding.", 41, 79, 12),
  P("zv-012", "NIGHT OVERSIZED TEE", 1299, "Oversized T-Shirts", "Oversized", img("photo-1562157873-818bc0726f68"), ["#090909"], "LIMITED", 4.9, 612, "250 GSM", "Heavy Cotton", "Our heaviest tee yet. 250 GSM, boxy drape, tonal chest hit.", 14, 93, 11),
];

export const CATEGORIES = [
  { name: "Oversized T-Shirts", count: 24, image: img("photo-1521572163474-6864f9cf17ab", 700) },
  { name: "Regular T-Shirts", count: 18, image: img("photo-1576566588028-4147f3842f27", 700) },
  { name: "Hoodies", count: 16, image: img("photo-1556821840-3a63f95609a7", 700) },
  { name: "Sweatshirts", count: 12, image: img("photo-1618354691373-d851c5c3a990", 700) },
  { name: "Caps", count: 8, image: img("photo-1588850561407-ed78c282e89b", 700) },
  { name: "Accessories", count: 14, image: img("photo-1553062407-98eeb64c6a62", 700) },
];

export const COMMUNITY = [
  { id: "c1", user: "Aarav Mehta", handle: "@aaravcreates", avatar: img("photo-1507003211169-0a1dd7228f2d", 200), design: "VOID TYPEFACE TEE", likes: 2841, comments: 132, votes: 892, image: img("photo-1521572163474-6864f9cf17ab", 700), tag: "TRENDING" },
  { id: "c2", user: "Mia Kapoor", handle: "@miadesigns", avatar: img("photo-1524504388940-b1c1722653e1", 200), design: "CHROME BLOOM HOODIE", likes: 1932, comments: 98, votes: 640, image: img("photo-1556821840-3a63f95609a7", 700), tag: "FEATURED" },
  { id: "c3", user: "Rohan Das", handle: "@rohanink", avatar: img("photo-1500648767791-00dcc994a43e", 200), design: "URBAN GRID TEE", likes: 1204, comments: 76, votes: 410, image: img("photo-1503341504253-dff4815485f1", 700), tag: "NEW" },
  { id: "c4", user: "Sana Iqbal", handle: "@sanastudio", avatar: img("photo-1534528741775-53994a69daeb", 200), design: "MONO LINE SWEAT", likes: 987, comments: 54, votes: 355, image: img("photo-1596755094514-f87e34085b2c", 700), tag: "TRENDING" },
  { id: "c5", user: "Kabir Shah", handle: "@kabirwear", avatar: img("photo-1506794778202-cad84cf45f1d", 200), design: "NIGHT DRIVE TEE", likes: 2210, comments: 143, votes: 721, image: img("photo-1562157873-818bc0726f68", 700), tag: "FEATURED" },
  { id: "c6", user: "Ananya Rao", handle: "@ananyamakes", avatar: img("photo-1494790108377-be9c29b29330", 200), design: "STUDIO CAP 01", likes: 764, comments: 41, votes: 298, image: img("photo-1588850561407-ed78c282e89b", 700), tag: "NEW" },
];

export const ORDERS = [
  { id: "ZV-88412", date: "12 Mar 2026", items: "VOID OVERSIZED TEE × 2", total: 2598, status: "Production Started", stage: 2, tracking: "ZVTRK88412IN", eta: "18 Mar 2026", image: img("photo-1521572163474-6864f9cf17ab", 300) },
  { id: "ZV-87930", date: "28 Feb 2026", items: "MONO HOODIE 01 × 1", total: 2499, status: "Shipped", stage: 5, tracking: "ZVTRK87930IN", eta: "Delivered 04 Mar 2026", image: img("photo-1556821840-3a63f95609a7", 300) },
  { id: "ZV-87102", date: "14 Feb 2026", items: "Custom Design Tee × 1", total: 1599, status: "Delivered", stage: 6, tracking: "ZVTRK87102IN", eta: "Delivered 20 Feb 2026", image: img("photo-1576566588028-4147f3842f27", 300) },
];

export const STAFF = [
  { id: "ST-001", name: "Arjun Nair", role: "Manager", dept: "Design", status: "Active", attendance: "96%", performance: 92, lastActive: "2 min ago" },
  { id: "ST-002", name: "Priya Menon", role: "Design Staff", dept: "Design", status: "Active", attendance: "94%", performance: 88, lastActive: "18 min ago" },
  { id: "ST-003", name: "Vikram Rao", role: "Production Staff", dept: "Production", status: "Active", attendance: "91%", performance: 85, lastActive: "1 hr ago" },
  { id: "ST-004", name: "Neha Gupta", role: "Warehouse Staff", dept: "Warehouse", status: "Active", attendance: "98%", performance: 90, lastActive: "32 min ago" },
  { id: "ST-005", name: "Aditya Verma", role: "Shipping Staff", dept: "Shipping", status: "Inactive", attendance: "89%", performance: 78, lastActive: "2 days ago" },
  { id: "ST-006", name: "Ishita Bose", role: "Support Staff", dept: "Support", status: "Active", attendance: "95%", performance: 94, lastActive: "5 min ago" },
  { id: "ST-007", name: "Rahul Khanna", role: "Marketing Staff", dept: "Marketing", status: "Active", attendance: "92%", performance: 86, lastActive: "44 min ago" },
];

export const TEMPLATES = [
  { name: "VOID", text: "VOID", font: "Archivo Black" },
  { name: "MONO", text: "MONO", font: "Space Grotesk" },
  { name: "STREET", text: "STREET", font: "Archivo Black" },
  { name: "NIGHT", text: "NIGHT", font: "Space Grotesk" },
];

export const GRAPHICS = ["◆", "●", "▲", "✦", "✕", "◎", "Z", "01", "∞", "///"];

export const FONTS = ["Archivo Black", "Space Grotesk", "Inter", "Georgia", "Courier New"];

export const inr = (n: number) => "₹" + n.toLocaleString("en-IN");
