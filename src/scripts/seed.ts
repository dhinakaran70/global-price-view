/* eslint-disable @typescript-eslint/no-require-imports */
/**
 * Seed script – run with: npx ts-node --compiler-options '{"module":"commonjs"}' src/scripts/seed.ts
 * Or: npx tsx src/scripts/seed.ts
 *
 * Generates 1 year of realistic price data for 5 commodities across 4 states + India overall.
 */

import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/globalpriceview';

// ---------- schemas inline (to avoid ESM issues) ----------
const ItemSchema = new mongoose.Schema({
  name: String,
  slug: String,
  category: String,
  unit: String,
  description: String,
  states: [String],
  cities: [{ name: String, state: String, slug: String }],
}, { timestamps: true });

const PriceSchema = new mongoose.Schema({
  item_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Item' },
  state: String,
  city: String,
  currency: { type: String, default: 'INR' },
  price: Number,
  date: Date,
}, { timestamps: true });

const BlogSchema = new mongoose.Schema({
  title: String,
  slug: String,
  excerpt: String,
  content: String,
  author: String,
  tags: [String],
  relatedSlugs: [String],
  publishedAt: Date,
}, { timestamps: true });

const Item = mongoose.models.Item || mongoose.model('Item', ItemSchema);
const Price = mongoose.models.Price || mongoose.model('Price', PriceSchema);
const Blog = mongoose.models.Blog || mongoose.model('Blog', BlogSchema);

// ---------- REAL PRICES from verified Indian sources (March 3, 2026) ----------
// Sources: BankBazaar, MoneyControl, CommodityOnline (mandi prices)
const items = [
  {
    name: 'Gold',
    slug: 'gold',
    category: 'metals',
    unit: 'per 10g',
    description: 'Gold (24 karat) price per 10 grams in India.',
    // BankBazaar Mar 3, 2026: 24K ~₹1,31,464/10g; Jan 2025 was ~₹78,150/10g
    startPrice: 78150,       // Jan 2025 (beginning of massive rally)
    endPrice: 131464,        // Mar 3, 2026 (current — Chennai/Kolkata)
    volatility: 0.008,       // daily: ~0.8% (elevated due to rally year)
    // Real city-wise: Mumbai ₹1,31,336; Delhi ₹1,31,752; Bangalore ₹1,31,840; Chennai ₹1,31,464
    statePrices: { india: 1.0, 'tamil-nadu': 1.0, karnataka: 1.003, maharashtra: 0.999, delhi: 1.002 },
  },
  {
    name: 'Silver',
    slug: 'silver',
    category: 'metals',
    unit: 'per kg',
    description: 'Silver price per kilogram in India.',
    // BankBazaar Mar 3, 2026: ₹315/g = ₹3,15,000/kg; Jan 2025 was ~₹90,500/kg
    startPrice: 90500,       // Jan 2025
    endPrice: 315000,        // Mar 3, 2026 (current — uniform across cities)
    volatility: 0.014,       // more volatile than gold, bigger rally
    statePrices: { india: 1.0, 'tamil-nadu': 1.0, karnataka: 1.0, maharashtra: 1.0, delhi: 1.0 },
  },
  {
    name: 'Copper',
    slug: 'copper',
    category: 'metals',
    unit: 'per kg',
    description: 'Copper price per kilogram in India.',
    // MoneyControl MCX Feb 23, 2026: ₹1,197.25/kg; ~₹830/kg a year ago
    startPrice: 830,
    endPrice: 1197,          // MCX price
    volatility: 0.012,
    statePrices: { india: 1.0, 'tamil-nadu': 1.01, karnataka: 0.99, maharashtra: 1.02, delhi: 1.015 },
  },
  {
    name: 'Petrol',
    slug: 'petrol',
    category: 'energy',
    unit: 'per litre',
    description: 'Petrol (gasoline) retail price per litre across Indian states.',
    // MoneyControl Mar 2, 2026: Mumbai ₹103.49, Delhi ₹94.87, Bangalore ₹102.90, Chennai ₹100.79
    startPrice: 103.44,      // extremely stable (govt controlled)
    endPrice: 103.49,        // Mumbai price as India average reference
    volatility: 0.0005,      // barely fluctuates (government controlled prices)
    // Real state-wise: huge VAT differences — Delhi cheapest, Maharashtra costliest
    statePrices: { india: 1.0, 'tamil-nadu': 0.974, karnataka: 0.994, maharashtra: 1.0, delhi: 0.917 },
  },
  {
    name: 'Diesel',
    slug: 'diesel',
    category: 'energy',
    unit: 'per litre',
    description: 'Diesel retail price per litre across Indian states.',
    // MoneyControl Mar 2, 2026: Mumbai ₹90.01, Delhi ~₹87.62, Bangalore ₹90.98, Chennai ₹92.38
    startPrice: 89.96,       // extremely stable
    endPrice: 90.01,         // Mumbai price as reference
    volatility: 0.0005,
    // Real state-wise: Chennai highest, Delhi lowest
    statePrices: { india: 1.0, 'tamil-nadu': 1.026, karnataka: 1.011, maharashtra: 1.0, delhi: 0.973 },
  },
  {
    name: 'Onion',
    slug: 'onion',
    category: 'vegetables',
    unit: 'per kg',
    description: 'Onion wholesale price per kilogram across Indian states.',
    // CommodityOnline Mar 3, 2026: avg ₹23.10/kg (mandi); range ₹2-₹55/kg
    startPrice: 32,          // Mar 2025 (post-rabi harvest, moderate)
    endPrice: 23,            // Mar 3, 2026 (current — lower season)
    volatility: 0.045,       // very volatile (monsoon, storage cycles)
    // Kerala/Delhi higher; Maharashtra (production hub) cheapest
    statePrices: { india: 1.0, 'tamil-nadu': 1.08, karnataka: 0.95, maharashtra: 0.85, delhi: 1.20 },
  },
  {
    name: 'Tomato',
    slug: 'tomato',
    category: 'vegetables',
    unit: 'per kg',
    description: 'Tomato wholesale price per kilogram in India.',
    // CommodityOnline Mar 3, 2026: avg ₹16.24/kg; range ₹2.5-₹72/kg
    startPrice: 28,          // Mar 2025
    endPrice: 16,            // Mar 3, 2026 (current — low season, good harvest)
    volatility: 0.07,        // extremely volatile (most volatile commodity)
    // Tamil Nadu/Karnataka (production centers) cheapest; Delhi highest
    statePrices: { india: 1.0, 'tamil-nadu': 0.88, karnataka: 0.82, maharashtra: 1.08, delhi: 1.30 },
  },
  {
    name: 'Potato',
    slug: 'potato',
    category: 'vegetables',
    unit: 'per kg',
    description: 'Potato wholesale price per kilogram in India.',
    // CommodityOnline Mar 3, 2026: avg ₹21.06/kg; Kerala ₹27-40/kg, UP ₹5-12/kg
    startPrice: 18,          // Mar 2025
    endPrice: 21,            // Mar 3, 2026 (current)
    volatility: 0.035,
    // Kerala/TN highest (not grown locally); Delhi/UP cheapest (production hub)
    statePrices: { india: 1.0, 'tamil-nadu': 1.18, karnataka: 1.10, maharashtra: 1.05, delhi: 0.88 },
  },
  {
    name: 'Rice',
    slug: 'rice',
    category: 'grains',
    unit: 'per kg',
    description: 'Rice (common variety) price per kilogram in India.',
    // CommodityOnline Mar 3, 2026: avg ₹40.85/kg; range ₹20-121/kg (variety dependent)
    startPrice: 36,          // Mar 2025 (post-kharif harvest, lower)
    endPrice: 41,            // Mar 3, 2026 (current)
    volatility: 0.01,
    // TN/Karnataka (rice producing) cheaper; Delhi/Maharashtra higher
    statePrices: { india: 1.0, 'tamil-nadu': 0.92, karnataka: 0.95, maharashtra: 1.08, delhi: 1.12 },
  },
  {
    name: 'Wheat',
    slug: 'wheat',
    category: 'grains',
    unit: 'per kg',
    description: 'Wheat wholesale price per kilogram across Indian states.',
    // CommodityOnline Mar 3, 2026: avg ₹22.81/kg; range ₹19-34/kg
    startPrice: 24,          // Mar 2025 (rabi harvest approaching, elevated)
    endPrice: 23,            // Mar 3, 2026 (current — harvest nearing, MSP ₹2,275/quintal)
    volatility: 0.008,
    // Delhi/UP cheapest (wheat belt); TN most expensive (non-producing state)
    statePrices: { india: 1.0, 'tamil-nadu': 1.15, karnataka: 1.08, maharashtra: 1.0, delhi: 0.90 },
  },
  {
    name: 'Cotton',
    slug: 'cotton',
    category: 'industrial-materials',
    unit: 'per kg',
    description: 'Raw cotton (kapas) price per kilogram in India.',
    // CommodityOnline Mar 3, 2026: avg ₹71.82/kg (₹7,182/quintal); range ₹45-81/kg
    startPrice: 65,          // Mar 2025
    endPrice: 72,            // Mar 3, 2026 (current)
    volatility: 0.015,
    // Gujarat/Maharashtra (production states) cheapest; TN for processed cotton higher
    statePrices: { india: 1.0, 'tamil-nadu': 1.05, karnataka: 1.0, maharashtra: 0.95, delhi: 1.08 },
  },
  {
    name: 'Sugarcane',
    slug: 'sugarcane',
    category: 'agriculture',
    unit: 'per quintal',
    description: 'Sugarcane farm-gate price per quintal in India.',
    // CommodityOnline Feb 28, 2026: avg ₹330/quintal; range ₹300-360/quintal
    // Government FRP 2025-26: ₹340/quintal; UP SAP: ₹340-365; Maharashtra higher
    startPrice: 315,         // Mar 2025 (previous year FRP)
    endPrice: 330,           // Feb 2026 (current mandi average)
    volatility: 0.005,       // very stable (government FRP controlled)
    // Maharashtra pays highest (state govt SAP); UP and Karnataka average
    statePrices: { india: 1.0, 'tamil-nadu': 0.97, karnataka: 1.02, maharashtra: 1.09, delhi: 1.0 },
  },
];

const states = ['india', 'tamil-nadu', 'karnataka', 'maharashtra', 'delhi'];

const cities: Record<string, { name: string; state: string; slug: string }[]> = {
  'tamil-nadu': [
    { name: 'Chennai', state: 'tamil-nadu', slug: 'chennai' },
    { name: 'Coimbatore', state: 'tamil-nadu', slug: 'coimbatore' },
    { name: 'Madurai', state: 'tamil-nadu', slug: 'madurai' },
  ],
  karnataka: [
    { name: 'Bengaluru', state: 'karnataka', slug: 'bengaluru' },
    { name: 'Mysuru', state: 'karnataka', slug: 'mysuru' },
  ],
  maharashtra: [
    { name: 'Mumbai', state: 'maharashtra', slug: 'mumbai' },
    { name: 'Pune', state: 'maharashtra', slug: 'pune' },
  ],
  delhi: [{ name: 'New Delhi', state: 'delhi', slug: 'new-delhi' }],
};

/**
 * Seasonal factor varies by commodity category.
 * - vegetables: strong monsoon spike (Jun-Aug) + winter dip
 * - grains: post-harvest dip (Apr-May), pre-harvest rise (Feb-Mar)
 * - metals: wedding season boost (Oct-Nov, Apr-May), year-end rally
 * - energy: relatively stable with mild winter rise
 * - agriculture: monsoon-dependent
 * - industrial-materials: global demand cycles
 */
function seasonalFactor(dayOfYear: number, category: string): number {
  switch (category) {
    case 'vegetables':
      // Strong monsoon spike Jun-Aug, secondary winter spike Dec-Jan
      return 1
        + 0.20 * Math.max(0, Math.sin(((dayOfYear - 150) / 90) * Math.PI))  // monsoon
        + 0.08 * Math.max(0, Math.sin(((dayOfYear - 350) / 60) * Math.PI)); // winter
    case 'grains':
      // Post-harvest dip in Apr-Jun, gradual rise Aug-Feb
      return 1
        - 0.06 * Math.max(0, Math.sin(((dayOfYear - 100) / 80) * Math.PI))  // post-harvest dip
        + 0.04 * Math.max(0, Math.sin(((dayOfYear - 250) / 100) * Math.PI)); // pre-harvest rise
    case 'metals':
      // Wedding season Oct-Nov & Apr-May, year-end safe haven rally
      return 1
        + 0.03 * Math.sin(((dayOfYear - 120) / 365) * 2 * Math.PI)   // spring weddings
        + 0.04 * Math.sin(((dayOfYear - 300) / 365) * 2 * Math.PI);  // autumn + year-end
    case 'energy':
      // Mild winter demand rise, summer stable
      return 1
        + 0.02 * Math.cos(((dayOfYear - 15) / 365) * 2 * Math.PI);   // winter peak
    case 'agriculture':
      // Crushing season Nov-Mar, monsoon dip Jun-Sep
      return 1
        + 0.05 * Math.max(0, Math.sin(((dayOfYear - 320) / 120) * Math.PI))
        - 0.03 * Math.max(0, Math.sin(((dayOfYear - 180) / 90) * Math.PI));
    case 'industrial-materials':
      // Global demand: Q1 ramp-up, summer lull, Q4 pre-stocking
      return 1
        + 0.04 * Math.sin(((dayOfYear - 60) / 365) * 2 * Math.PI)
        + 0.03 * Math.sin(((dayOfYear - 300) / 365) * 4 * Math.PI);
    default:
      return 1;
  }
}

/** Deterministic-ish seeded random per commodity+state+day for reproducibility */
function seededRandom(seed: number): number {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

const blogPosts = [
  {
    title: 'Why Onion Prices Rise Before Monsoon',
    slug: 'why-onion-prices-rise-before-monsoon',
    excerpt: 'Discover the seasonal patterns that drive onion price spikes in India every year before the monsoon season.',
    content: `<h2>Understanding Onion Price Cycles in India</h2>
<p>Onion prices in India follow a predictable seasonal pattern that is closely tied to monsoon cycles, harvest schedules, and supply chain disruptions.</p>
<h3>The Pre-Monsoon Surge</h3>
<p>Every year between May and July, onion prices tend to spike significantly. This happens because:</p>
<ul>
<li><strong>Storage depletion:</strong> The rabi (winter) crop harvested in March-April starts running low in storage</li>
<li><strong>Transport disruption:</strong> Early monsoon rains flood roads and delay truck movements</li>
<li><strong>Increased demand:</strong> Festival seasons drive higher consumption</li>
</ul>
<h3>Historical Trends</h3>
<p>Looking at the last 5 years of data, onion prices have increased an average of 40-60% between May and August. The 2020 monsoon season saw prices nearly double in certain Indian states.</p>
<p>Check the latest <a href="/onion-price-india">onion prices across India</a> and view <a href="/onion-price-tamil-nadu">Tamil Nadu onion price trends</a> for state-specific data.</p>
<h3>What Can Consumers Do?</h3>
<p>While price volatility is largely supply-driven, consumers can track price trends on GlobalPriceView to time their purchases and find the best deals in their state.</p>`,
    author: 'GlobalPriceView Research',
    tags: ['onion', 'monsoon', 'agriculture', 'price-trend'],
    relatedSlugs: ['onion', 'tomato', 'potato'],
  },
  {
    title: 'Gold Price Trend in India This Month',
    slug: 'gold-price-trend-india-this-month',
    excerpt: 'Analyze the latest gold price movements in India with expert insights and historical chart data.',
    content: `<h2>Gold Price Analysis – India</h2>
<p>Gold continues to be one of India's most watched commodities, with prices influenced by global markets, rupee strength, and domestic demand.</p>
<h3>Current Trend</h3>
<p>Gold prices in India have shown moderate upward momentum this month, driven by global uncertainty and strong wedding-season demand.</p>
<h3>Key Factors Affecting Gold Prices</h3>
<ul>
<li><strong>US Federal Reserve policy:</strong> Interest rate decisions directly impact gold prices globally</li>
<li><strong>INR/USD exchange rate:</strong> A weaker rupee makes imported gold more expensive</li>
<li><strong>Domestic demand:</strong> Wedding and festival seasons create consumption spikes</li>
<li><strong>Import duties:</strong> Government tariff changes affect retail pricing</li>
</ul>
<p>View real-time <a href="/gold-price-india">gold prices in India</a> and state-wise breakdowns for <a href="/gold-price-tamil-nadu">Tamil Nadu</a>, <a href="/gold-price-karnataka">Karnataka</a>, and <a href="/gold-price-maharashtra">Maharashtra</a>.</p>`,
    author: 'GlobalPriceView Research',
    tags: ['gold', 'metals', 'investment', 'price-trend'],
    relatedSlugs: ['gold', 'silver'],
  },
  {
    title: 'How Petrol Price Impacts Vegetable Cost in India',
    slug: 'how-petrol-price-impacts-vegetable-cost',
    excerpt: 'Understand the direct correlation between fuel prices and vegetable costs across Indian markets.',
    content: `<h2>The Fuel-Food Price Connection</h2>
<p>In India, transportation costs make up 15-25% of the final retail price of vegetables. When petrol and diesel prices rise, the impact cascades through the entire supply chain.</p>
<h3>How It Works</h3>
<ol>
<li><strong>Farm to mandi:</strong> Trucks transport produce from farms to wholesale markets (mandis)</li>
<li><strong>Mandi to retailer:</strong> Smaller vehicles distribute from mandis to local markets</li>
<li><strong>Cold chain costs:</strong> Refrigerated transport is especially fuel-intensive</li>
</ol>
<h3>The Numbers</h3>
<p>Our analysis shows that a ₹5/litre increase in petrol prices leads to an average 8-12% increase in vegetable prices within 2-3 weeks.</p>
<p>Track both <a href="/petrol-price-india">petrol prices</a> and <a href="/category/vegetables">vegetable prices</a> on GlobalPriceView to see the correlation in real-time.</p>`,
    author: 'GlobalPriceView Research',
    tags: ['petrol', 'vegetables', 'supply-chain', 'analysis'],
    relatedSlugs: ['petrol', 'diesel', 'onion', 'tomato', 'potato'],
  },
  {
    title: 'Top 5 Most Volatile Commodities in India',
    slug: 'top-5-most-volatile-commodities-india',
    excerpt: 'Which commodities see the wildest price swings in Indian markets? Here are the top 5 with data-backed analysis.',
    content: `<h2>India's Most Volatile Commodities</h2>
<p>Price volatility can create both opportunities and challenges. Here are the top 5 most volatile commodities in Indian markets:</p>
<h3>1. Tomato</h3>
<p>Tomato tops the list with price swings of up to 300% in a single quarter. Highly perishable and weather-sensitive, tomato prices can go from ₹10/kg to ₹100/kg within weeks. <a href="/tomato-price-india">Track tomato prices →</a></p>
<h3>2. Onion</h3>
<p>The infamous onion price crisis is almost an annual event in India. Supply disruptions during monsoon regularly cause 50-100% price jumps. <a href="/onion-price-india">Track onion prices →</a></p>
<h3>3. Gold</h3>
<p>While less volatile than vegetables, gold sees significant daily movements influenced by global markets. <a href="/gold-price-india">Track gold prices →</a></p>
<h3>4. Potato</h3>
<p>Cold storage availability and seasonal harvests create substantial price variation. <a href="/potato-price-india">Track potato prices →</a></p>
<h3>5. Cotton</h3>
<p>Global demand shifts and monsoon quality heavily impact cotton prices. <a href="/cotton-price-india">Track cotton prices →</a></p>
<p>Monitor all these commodities with live charts and forecasts on <a href="/">GlobalPriceView</a>.</p>`,
    author: 'GlobalPriceView Research',
    tags: ['volatility', 'analysis', 'tomato', 'onion', 'gold'],
    relatedSlugs: ['tomato', 'onion', 'gold', 'potato', 'cotton'],
  },
];

async function seed() {
  console.log('🌱 Connecting to MongoDB...');
  await mongoose.connect(MONGODB_URI);

  // Clear existing data
  await Item.deleteMany({});
  await Price.deleteMany({});
  await Blog.deleteMany({});
  console.log('🗑️  Cleared existing data');

  const now = new Date();
  const oneYearAgo = new Date(now);
  oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);

  for (const itemData of items) {
    const allCities: { name: string; state: string; slug: string }[] = [];
    for (const state of states) {
      if (cities[state]) {
        allCities.push(...cities[state]);
      }
    }

    const item = await Item.create({
      name: itemData.name,
      slug: itemData.slug,
      category: itemData.category,
      unit: itemData.unit,
      description: itemData.description,
      states,
      cities: allCities,
    });

    console.log(`📦 Created item: ${item.name}`);

    // Generate daily prices for each state (365 days)
    const priceDocs: {
      item_id: mongoose.Types.ObjectId;
      state: string;
      city: string;
      currency: string;
      price: number;
      date: Date;
    }[] = [];

    for (const state of states) {
      const stateMult = (itemData as any).statePrices[state] || 1;
      const stateStartPrice = itemData.startPrice * stateMult;
      const stateEndPrice = itemData.endPrice * stateMult;

      // Linear trend from startPrice to endPrice over 365 days
      const dailyTrend = (stateEndPrice - stateStartPrice) / 365;

      let currentPrice = stateStartPrice;
      // Unique seed offset per commodity-state combo (large primes for separation)
      const seedOffset = items.indexOf(itemData) * 7919 + states.indexOf(state) * 1301;

      for (let d = 0; d < 365; d++) {
        const date = new Date(oneYearAgo);
        date.setDate(date.getDate() + d);

        const dayOfYear = Math.floor(
          (date.getTime() - new Date(date.getFullYear(), 0, 0).getTime()) / 86400000
        );
        const seasonal = seasonalFactor(dayOfYear, itemData.category);

        // Target price = linear trend + seasonal envelope
        const trendTarget = stateStartPrice + dailyTrend * d;
        const seasonalTarget = trendTarget * seasonal;

        // Random daily noise using two random sources for better distribution
        const rand1 = seededRandom(seedOffset + d) - 0.5;
        const rand2 = seededRandom(seedOffset + d + 31337) - 0.5;
        const noise = (rand1 + rand2) * itemData.volatility * currentPrice;

        // Mean reversion toward seasonal target (3% daily pull)
        const meanReversion = (seasonalTarget - currentPrice) * 0.03;

        currentPrice = currentPrice + noise + meanReversion + dailyTrend;

        // Vegetable supply shocks: sudden spikes & gluts
        if (itemData.category === 'vegetables') {
          const shockRand = seededRandom(seedOffset + d + 50000);
          if (shockRand > 0.96) {
            currentPrice *= 1 + seededRandom(seedOffset + d + 70000) * 0.20; // spike
          } else if (shockRand < 0.02) {
            currentPrice *= 1 - seededRandom(seedOffset + d + 80000) * 0.10; // glut
          }
        }

        // Metals: occasional sharp moves on global events
        if (itemData.category === 'metals' && seededRandom(seedOffset + d + 60000) > 0.97) {
          const dir = seededRandom(seedOffset + d + 65000) > 0.5 ? 1 : -1;
          currentPrice *= 1 + dir * seededRandom(seedOffset + d + 66000) * 0.02;
        }

        // Energy: step changes (government price revisions, every ~2 months)
        if (itemData.category === 'energy' && d % 60 === 0 && d > 0) {
          const revision = (seededRandom(seedOffset + d + 90000) - 0.4) * 2;
          currentPrice += revision;
        }

        // Floor & ceiling
        const floorPrice = Math.min(stateStartPrice, stateEndPrice) * 0.5;
        const ceilPrice = Math.max(stateStartPrice, stateEndPrice) * 2.5;
        currentPrice = Math.max(floorPrice, Math.min(ceilPrice, currentPrice));

        priceDocs.push({
          item_id: item._id as mongoose.Types.ObjectId,
          state,
          city: '',
          currency: 'INR',
          price: Math.round(currentPrice * 100) / 100,
          date,
        });

        // City-level prices with persistent offset + small daily noise
        if (cities[state]) {
          for (const city of cities[state]) {
            const cityIdx = cities[state].indexOf(city);
            const cityBaseSpread = (seededRandom(seedOffset + cityIdx * 11111) - 0.5) * 0.04;
            const cityDailyVar = (seededRandom(seedOffset + d + cityIdx * 3333) - 0.5) * 0.02;
            const cityPrice = currentPrice * (1 + cityBaseSpread + cityDailyVar);
            priceDocs.push({
              item_id: item._id as mongoose.Types.ObjectId,
              state,
              city: city.slug,
              currency: 'INR',
              price: Math.round(cityPrice * 100) / 100,
              date,
            });
          }
        }
      }
    }

    // Bulk insert
    await Price.insertMany(priceDocs);
    console.log(`  📈 Inserted ${priceDocs.length} price records for ${item.name}`);
  }

  // Seed blog posts
  for (const post of blogPosts) {
    await Blog.create({
      ...post,
      publishedAt: new Date(now.getTime() - Math.random() * 30 * 86400000),
    });
    console.log(`📝 Created blog: ${post.title}`);
  }

  console.log('\n✅ Seed complete!');
  await mongoose.disconnect();
  process.exit(0);
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
