/* NOVA MART – demo product catalogue (no backend). */
const CATEGORIES = [
  { name: "Electronics", icon: "🎧" },
  { name: "Smart Gadgets", icon: "💡" },
  { name: "Accessories", icon: "🔋" },
  { name: "Home & Lifestyle", icon: "☕" },
  { name: "Bags", icon: "🎒" },
  { name: "Fitness", icon: "🏋️" },
];

const PRODUCTS = [
  // Electronics
  { id: 1, name: "AuraSound Wireless Noise-Cancelling Headphones", category: "Electronics", price: 129.99, oldPrice: 179.99, rating: 4.7, reviews: 1284, popularity: 98, icon: "🎧", hue: 220, colors: ["Black", "Silver", "Navy"], desc: "Over-ear Bluetooth 5.3 headphones with adaptive noise cancellation, 40-hour battery life and soft memory-foam ear cushions for all-day comfort." },
  { id: 2, name: "PulseBox Portable Bluetooth Speaker", category: "Electronics", price: 59.99, oldPrice: null, rating: 4.5, reviews: 876, popularity: 84, icon: "🔊", hue: 200, colors: ["Black", "Teal", "Coral"], desc: "Waterproof (IPX7) speaker with 360° sound, deep bass and 18 hours of playtime. Pairs with a second speaker for stereo." },
  { id: 3, name: "TrailView 4K Action Camera", category: "Electronics", price: 149.99, oldPrice: 199.99, rating: 4.4, reviews: 534, popularity: 72, icon: "📷", hue: 260, colors: ["Black"], desc: "Capture sharp 4K/60fps video with electronic image stabilisation, a 2\" touch screen and a waterproof housing rated to 30 m." },
  { id: 4, name: "KeyForge Mechanical Keyboard", category: "Electronics", price: 89.99, oldPrice: null, rating: 4.6, reviews: 692, popularity: 79, icon: "⌨️", hue: 240, colors: ["White", "Graphite"], desc: "Compact 75% hot-swappable mechanical keyboard with tactile switches, soft white backlight and USB-C or Bluetooth connection." },
  // Smart Gadgets
  { id: 5, name: "Nova Watch Pro Smartwatch", category: "Smart Gadgets", price: 199.99, oldPrice: 249.99, rating: 4.6, reviews: 1502, popularity: 95, icon: "⌚", hue: 280, colors: ["Midnight", "Starlight", "Rose"], sizes: ["40 mm", "44 mm"], desc: "AMOLED smartwatch with heart-rate and sleep tracking, built-in GPS, 100+ workout modes and up to 7 days of battery life." },
  { id: 6, name: "GlowHome Smart LED Bulbs (4-Pack)", category: "Smart Gadgets", price: 34.99, oldPrice: null, rating: 4.3, reviews: 410, popularity: 66, icon: "💡", hue: 45, desc: "16 million colours, tunable white and voice control. Schedule scenes from the app and save energy with 9 W bulbs." },
  { id: 7, name: "LinkPlug Wi-Fi Smart Plug (2-Pack)", category: "Smart Gadgets", price: 24.99, oldPrice: 32.99, rating: 4.2, reviews: 322, popularity: 58, icon: "🔌", hue: 170, desc: "Turn any appliance into a smart one. Control from anywhere, set timers and monitor energy use. No hub required." },
  { id: 8, name: "SentryEye 1080p Home Security Camera", category: "Smart Gadgets", price: 79.99, oldPrice: 99.99, rating: 4.5, reviews: 748, popularity: 81, icon: "📹", hue: 150, desc: "Indoor/outdoor camera with colour night vision, two-way audio, motion alerts and secure local or cloud storage." },
  // Accessories
  { id: 9, name: "VoltMax 20,000 mAh Fast-Charge Power Bank", category: "Accessories", price: 39.99, oldPrice: null, rating: 4.6, reviews: 1120, popularity: 90, icon: "🔋", hue: 30, colors: ["Black", "White"], desc: "65 W USB-C Power Delivery charges laptops, tablets and phones. Slim aluminium body with a digital battery display." },
  { id: 10, name: "WeaveLink Braided USB-C Cable (2 m)", category: "Accessories", price: 14.99, oldPrice: null, rating: 4.4, reviews: 2010, popularity: 76, icon: "🔗", hue: 190, colors: ["Grey", "Blue", "Red"], desc: "Durable nylon-braided 100 W charging cable, tested to 20,000 bends. Works with phones, tablets and laptops." },
  { id: 11, name: "AirPad Wireless Charging Pad", category: "Accessories", price: 29.99, oldPrice: 39.99, rating: 4.3, reviews: 455, popularity: 63, icon: "📱", hue: 210, colors: ["Black", "White"], desc: "15 W Qi2 fast wireless charger with a non-slip surface and case-friendly design. LED indicator turns off at night." },
  { id: 12, name: "Heritage Leather Phone Case", category: "Accessories", price: 24.99, oldPrice: null, rating: 4.1, reviews: 268, popularity: 45, icon: "📲", hue: 25, colors: ["Tan", "Black", "Olive"], sizes: ["Standard", "Plus", "Max"], desc: "Full-grain leather case with a soft microfibre lining, raised edges for screen protection and precise button cut-outs." },
  // Home & Lifestyle
  { id: 13, name: "Kōhi Ceramic Pour-Over Coffee Set", category: "Home & Lifestyle", price: 54.99, oldPrice: null, rating: 4.8, reviews: 391, popularity: 74, icon: "☕", hue: 20, colors: ["Matte White", "Charcoal"], desc: "Hand-finished ceramic dripper, glass server and two cups. Brew a clean, balanced cup at home in three minutes." },
  { id: 14, name: "Serene Aroma Diffuser & Night Light", category: "Home & Lifestyle", price: 44.99, oldPrice: 59.99, rating: 4.5, reviews: 603, popularity: 69, icon: "🕯️", hue: 320, colors: ["Walnut", "White"], desc: "Ultrasonic diffuser with a warm ambient light, whisper-quiet operation and auto shut-off. 300 ml tank runs up to 10 hours." },
  { id: 15, name: "FrostKeep Insulated Steel Bottle 750 ml", category: "Home & Lifestyle", price: 27.99, oldPrice: null, rating: 4.7, reviews: 1734, popularity: 88, icon: "🥤", hue: 195, colors: ["Sage", "Black", "Sand", "Ocean"], desc: "Double-wall vacuum insulation keeps drinks cold for 24 hours or hot for 12. BPA-free, leak-proof lid." },
  // Bags
  { id: 16, name: "Metro Urban Laptop Backpack 25 L", category: "Bags", price: 69.99, oldPrice: 89.99, rating: 4.7, reviews: 982, popularity: 92, icon: "🎒", hue: 215, colors: ["Black", "Slate", "Forest"], desc: "Water-resistant backpack with a padded 16\" laptop sleeve, hidden anti-theft pocket and a USB charging port." },
  { id: 17, name: "Everyday Crossbody Bag", category: "Bags", price: 49.99, oldPrice: null, rating: 4.4, reviews: 287, popularity: 55, icon: "👜", hue: 340, colors: ["Camel", "Black", "Blush"], desc: "Lightweight vegan-leather crossbody with an adjustable strap, magnetic closure and organised interior pockets." },
  { id: 18, name: "Voyager Weekender Duffel 40 L", category: "Bags", price: 84.99, oldPrice: null, rating: 4.6, reviews: 356, popularity: 61, icon: "🧳", hue: 35, colors: ["Olive", "Navy"], desc: "Roomy carry-on duffel with a separate shoe compartment, wet pocket and a trolley sleeve for easy airport travel." },
  // Fitness
  { id: 19, name: "GripFlow Non-Slip Yoga Mat 6 mm", category: "Fitness", price: 32.99, oldPrice: null, rating: 4.6, reviews: 845, popularity: 77, icon: "🧘", hue: 160, colors: ["Purple", "Teal", "Grey"], desc: "Eco-friendly TPE mat with dual-texture grip, alignment guides and a carry strap. Cushioned for joints, easy to wipe clean." },
  { id: 20, name: "IronCore Adjustable Dumbbell Set (2–24 kg)", category: "Fitness", price: 119.99, oldPrice: 149.99, rating: 4.8, reviews: 512, popularity: 86, icon: "🏋️", hue: 5, desc: "Replace 15 sets of weights with one. Twist-dial adjustment in 2 kg steps, compact tray and a non-slip grip." },
];

/** Inline SVG placeholder image – keeps the demo fully offline. */
function productImage(p, size = 600) {
  const h = p.hue;
  const svg =
    `<svg xmlns='http://www.w3.org/2000/svg' width='${size}' height='${size}' viewBox='0 0 600 600'>` +
    `<defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>` +
    `<stop offset='0' stop-color='hsl(${h},70%,94%)'/><stop offset='1' stop-color='hsl(${(h + 30) % 360},60%,84%)'/></linearGradient></defs>` +
    `<rect width='600' height='600' fill='url(#g)'/>` +
    `<circle cx='300' cy='300' r='190' fill='white' fill-opacity='.55'/>` +
    `<text x='300' y='300' font-size='220' text-anchor='middle' dominant-baseline='central'>${p.icon}</text></svg>`;
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

const getProduct = (id) => PRODUCTS.find((p) => p.id === Number(id));
