// Fashion Virus — Store Data, Persistence & Seed Metrics
const FV_STORAGE_KEY = 'fashion_virus_store_v1';

const DEFAULT_PRODUCTS = [
  {
    id: 'fv-01',
    sku: 'FV-TEE-101',
    name: 'Volt Acid-Wash Oversized Tee',
    category: 'Tees & Tops',
    price: 1199,
    oldPrice: 1599,
    sizes: ['S', 'M', 'L', 'XL'],
    stock: 34,
    unitsSold: 142,
    rating: 4.9,
    vibes: ['street', 'campus'],
    tag: 'VIRAL PICK',
    suggested: true,
    image: 'assets/images/prod-acid-tee.jpg',
    pitch: '260 GSM super-combed acid-wash cotton with neon-lime geometric graphic. #1 bestseller at our Sector 18 shop.',
    fabric: '100% Super-Combed Heavyweight Cotton (260 GSM), Pre-shrunk Drop Shoulder'
  },
  {
    id: 'fv-02',
    sku: 'FV-OUT-204',
    name: 'Noida Nights Varsity Bomber',
    category: 'Outerwear',
    price: 3299,
    oldPrice: 3999,
    sizes: ['S', 'M', 'L', 'XL'],
    stock: 14,
    unitsSold: 88,
    rating: 4.9,
    vibes: ['night', 'street'],
    tag: 'BESTSELLER',
    suggested: true,
    image: 'assets/images/prod-jacket.jpg',
    pitch: 'Cropped boxy fit with obsidian wool-blend body and contrast cream sleeves. Turns heads after dark.',
    fabric: 'Melton Wool-Blend Body, Vegan Leather Sleeves, Satin Quilted Lining'
  },
  {
    id: 'fv-03',
    sku: 'FV-BTM-302',
    name: 'Metro Utility Cargo Trousers',
    category: 'Bottoms',
    price: 2199,
    oldPrice: 2699,
    sizes: ['S', 'M', 'L', 'XL'],
    stock: 22,
    unitsSold: 109,
    rating: 4.8,
    vibes: ['street', 'campus'],
    tag: 'TOP RATED',
    suggested: true,
    image: 'assets/images/prod-cargo.jpg',
    pitch: '6-pocket articulated cargos with matte ankle toggles. Pairs effortlessly with tees, hoodies, or overshirts.',
    fabric: '280 GSM Cotton Ripstop Twill, Reinforced Seam Stitching'
  },
  {
    id: 'fv-04',
    sku: 'FV-FUS-401',
    name: 'Terracotta Band-Collar Fusion Kurta',
    category: 'Fusion & Sets',
    price: 1899,
    oldPrice: 2299,
    sizes: ['S', 'M', 'L', 'XL'],
    stock: 19,
    unitsSold: 74,
    rating: 4.9,
    vibes: ['fusion', 'night'],
    tag: 'INDO-FUSION',
    suggested: true,
    image: 'assets/images/prod-kurta.jpg',
    pitch: 'Modern relaxed shirt-kurta with tonal placket embroidery—bridging Indian craft and urban tailoring.',
    fabric: 'Breathable Slub Cotton-Linen Blend, Tonal Threadwork'
  },
  {
    id: 'fv-05',
    sku: 'FV-OUT-209',
    name: 'Mist Heavyweight Terry Hoodie',
    category: 'Outerwear',
    price: 2499,
    oldPrice: 2999,
    sizes: ['S', 'M', 'L', 'XL'],
    stock: 27,
    unitsSold: 96,
    rating: 4.8,
    vibes: ['campus', 'street'],
    tag: 'WINTER DROP',
    suggested: true,
    image: 'assets/images/prod-hoodie.jpg',
    pitch: '420 GSM French terry with structured double-layer hood & tonal seam piping. Cozy NCR winter staple.',
    fabric: '420 GSM Brushed French Terry Cotton'
  },
  {
    id: 'fv-06',
    sku: 'FV-FUS-408',
    name: 'Sand Linen Resort Co-ord Set',
    category: 'Fusion & Sets',
    price: 2599,
    oldPrice: 3199,
    sizes: ['S', 'M', 'L', 'XL'],
    stock: 16,
    unitsSold: 53,
    rating: 4.7,
    vibes: ['fusion', 'campus'],
    tag: 'NEW ARRIVAL',
    suggested: true,
    image: 'assets/images/prod-coord.jpg',
    pitch: 'Two-piece textured camp collar shirt & pleated shorts. Effortless one-step styling.',
    fabric: 'Textured Cotton-Linen Weave (190 GSM)'
  },
  {
    id: 'fv-07',
    sku: 'FV-OUT-215',
    name: 'Raw-Hem Indigo Denim Overshirt',
    category: 'Outerwear',
    price: 2399,
    oldPrice: 2899,
    sizes: ['S', 'M', 'L', 'XL'],
    stock: 11,
    unitsSold: 61,
    rating: 4.8,
    vibes: ['street', 'night'],
    tag: 'LIMITED',
    suggested: false,
    image: 'assets/images/prod-denim.jpg',
    pitch: '12oz indigo shacket with contrast amber stitching and silver snap hardware.',
    fabric: '12oz Non-Stretch Washed Indigo Denim'
  },
  {
    id: 'fv-08',
    sku: 'FV-BTM-310',
    name: 'Sector 18 Neon-Stitch Parachute Pants',
    category: 'Bottoms',
    price: 2399,
    oldPrice: 2899,
    sizes: ['S', 'M', 'L', 'XL'],
    stock: 9,
    unitsSold: 47,
    rating: 4.8,
    vibes: ['night', 'street'],
    tag: 'LOOKBOOK',
    suggested: false,
    image: 'assets/images/hero-campaign.jpg',
    pitch: 'Featured in our launch lookbook—wide-leg drape with subtle neon-lime contrast seam work.',
    fabric: 'Nylon-Cotton Matte Technical Blend'
  }
];

const DEFAULT_STORIES = [
  {
    id: 'st-1',
    name: 'Rohan Malhotra',
    city: 'Sector 18, Noida',
    vibe: 'Store Visit',
    productName: 'Volt Acid-Wash Oversized Tee',
    rating: 5,
    text: 'Walked into the Sector 18 market store with two friends and ended up grabbing three tees. The 260 GSM fabric feels genuinely luxury compared to mall brands at double the price.',
    date: '2 days ago',
    likes: 19,
    likedByMe: false
  },
  {
    id: 'st-2',
    name: 'Ananya Verma',
    city: 'Indirapuram, NCR',
    vibe: 'Streetwear',
    productName: 'Metro Utility Cargo Trousers',
    rating: 5,
    text: 'Ordered size M online and got same-day delivery in Indirapuram. The ankle toggles let me style it both baggy and tapered. Already got 4 people asking where it is from!',
    date: '5 days ago',
    likes: 14,
    likedByMe: false
  },
  {
    id: 'st-3',
    name: 'Kabir Khanna',
    city: 'Hauz Khas, New Delhi',
    vibe: 'Party / Night Out',
    productName: 'Noida Nights Varsity Bomber',
    rating: 5,
    text: 'Wore the Varsity Bomber for a gig night in Delhi. The boxy crop sits super clean over an oversized tee and the sleeve contrast pops in photos.',
    date: '1 week ago',
    likes: 23,
    likedByMe: false
  },
  {
    id: 'st-4',
    name: 'Devansh Gupta',
    city: 'Greater Noida',
    vibe: 'Festive Fusion',
    productName: 'Terracotta Band-Collar Fusion Kurta',
    rating: 4,
    text: 'Finally an Indian streetwear label doing clean Indo-fusion! Wore this for a family dinner with relaxed black trousers and sneakers—super comfortable.',
    date: '2 weeks ago',
    likes: 11,
    likedByMe: false
  }
];

const DEFAULT_ORDERS = [
  {
    id: 'FV-2614',
    customer: 'Aryan Kapoor',
    city: 'Sector 62, Noida',
    channel: 'Sector 18 Flagship',
    items: [{ productId: 'fv-01', name: 'Volt Acid-Wash Oversized Tee', size: 'L', qty: 2, price: 1199 }],
    total: 2398,
    status: 'Delivered',
    daysAgo: 0
  },
  {
    id: 'FV-2613',
    customer: 'Mehak Jain',
    city: 'Gurugram, Haryana',
    channel: 'Online NCR',
    items: [
      { productId: 'fv-02', name: 'Noida Nights Varsity Bomber', size: 'M', qty: 1, price: 3299 },
      { productId: 'fv-03', name: 'Metro Utility Cargo Trousers', size: 'M', qty: 1, price: 2199 }
    ],
    total: 5498,
    status: 'Shipped',
    daysAgo: 1
  },
  {
    id: 'FV-2612',
    customer: 'Siddharth Nair',
    city: 'Bengaluru, KA',
    channel: 'Pan-India Express',
    items: [{ productId: 'fv-04', name: 'Terracotta Band-Collar Fusion Kurta', size: 'L', qty: 1, price: 1899 }],
    total: 1899,
    status: 'Packed',
    daysAgo: 1
  },
  {
    id: 'FV-2611',
    customer: 'Tanya Bhatia',
    city: 'Sector 18, Noida',
    channel: 'Sector 18 Flagship',
    items: [{ productId: 'fv-05', name: 'Mist Heavyweight Terry Hoodie', size: 'S', qty: 1, price: 2499 }],
    total: 2499,
    status: 'Delivered',
    daysAgo: 2
  },
  {
    id: 'FV-2610',
    customer: 'Vikramaditya Rao',
    city: 'Mumbai, MH',
    channel: 'Pan-India Express',
    items: [
      { productId: 'fv-01', name: 'Volt Acid-Wash Oversized Tee', size: 'XL', qty: 2, price: 1199 },
      { productId: 'fv-06', name: 'Sand Linen Resort Co-ord Set', size: 'L', qty: 1, price: 2599 }
    ],
    total: 4997,
    status: 'Delivered',
    daysAgo: 3
  },
  {
    id: 'FV-2609',
    customer: 'Ishaan Verma',
    city: 'South Delhi',
    channel: 'Online NCR',
    items: [{ productId: 'fv-03', name: 'Metro Utility Cargo Trousers', size: 'L', qty: 2, price: 2199 }],
    total: 4398,
    status: 'Delivered',
    daysAgo: 4
  },
  {
    id: 'FV-2608',
    customer: 'Priya Deshmukh',
    city: 'Pune, MH',
    channel: 'Pan-India Express',
    items: [{ productId: 'fv-07', name: 'Raw-Hem Indigo Denim Overshirt', size: 'M', qty: 1, price: 2399 }],
    total: 2399,
    status: 'Processing',
    daysAgo: 5
  },
  {
    id: 'FV-2607',
    customer: 'Harshvardhan Singh',
    city: 'Sector 50, Noida',
    channel: 'Sector 18 Flagship',
    items: [
      { productId: 'fv-01', name: 'Volt Acid-Wash Oversized Tee', size: 'M', qty: 1, price: 1199 },
      { productId: 'fv-05', name: 'Mist Heavyweight Terry Hoodie', size: 'M', qty: 1, price: 2499 }
    ],
    total: 3698,
    status: 'Delivered',
    daysAgo: 6
  }
];

function createDefaultState() {
  return {
    products: JSON.parse(JSON.stringify(DEFAULT_PRODUCTS)),
    stories: JSON.parse(JSON.stringify(DEFAULT_STORIES)),
    orders: JSON.parse(JSON.stringify(DEFAULT_ORDERS)),
    cart: [],
    wishlist: ['fv-01'],
    adminUnlocked: false
  };
}

function loadStoreState() {
  try {
    const raw = localStorage.getItem(FV_STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw);
    const defaults = createDefaultState();
    const products = Array.isArray(parsed.products) && parsed.products.length
      ? parsed.products.map(p => ({
          ...p,
          image: typeof p.image === 'string' ? p.image.replace(/\.png$/i, '.jpg') : 'assets/images/prod-acid-tee.jpg',
          sizes: Array.isArray(p.sizes) && p.sizes.length ? p.sizes : ['S', 'M', 'L', 'XL'],
          vibes: Array.isArray(p.vibes) ? p.vibes : ['street'],
          stock: Number.isFinite(Number(p.stock)) ? Math.max(0, Number(p.stock)) : 10,
          unitsSold: Number.isFinite(Number(p.unitsSold)) ? Math.max(0, Number(p.unitsSold)) : 0,
          price: Number.isFinite(Number(p.price)) ? Math.max(1, Number(p.price)) : 999
        }))
      : defaults.products;
    return {
      products,
      stories: Array.isArray(parsed.stories) ? parsed.stories : defaults.stories,
      orders: Array.isArray(parsed.orders) ? parsed.orders : defaults.orders,
      cart: Array.isArray(parsed.cart) ? parsed.cart : [],
      wishlist: Array.isArray(parsed.wishlist) ? parsed.wishlist : defaults.wishlist,
      adminUnlocked: Boolean(parsed.adminUnlocked)
    };
  } catch (e) {
    return createDefaultState();
  }
}

function saveStoreState(state) {
  try {
    localStorage.setItem(FV_STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    // Ignore storage quota errors
  }
}

function formatINR(amount) {
  return '₹' + Number(amount || 0).toLocaleString('en-IN');
}
