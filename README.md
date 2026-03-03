# GlobalPriceView – India Edition

A high-performance, SEO-dominant web platform for tracking commodity prices across India. Built with Next.js 16, TypeScript, MongoDB, and TailwindCSS.

## Features

- **Smart Search** – Debounced autocomplete with state filter and keyboard navigation
- **12+ Commodities** – Gold, Silver, Onion, Rice, Wheat, Petrol, Diesel, Tomato, Potato, Cotton, Sugarcane, Copper
- **State-wise Tracking** – Prices across Tamil Nadu, Karnataka, Maharashtra, Delhi + national averages
- **Historical Charts** – Interactive Recharts-powered line charts with 7D/30D/6M/1Y range selection
- **Price Forecasts** – AI-powered predictions using linear regression + weighted moving average blend with confidence intervals
- **Trending Dashboard** – Most volatile commodities ranked by 7-day price movement
- **Blog System** – SEO-optimized commodity analysis articles with related links
- **Full SEO** – SSR, JSON-LD structured data (Product, BreadcrumbList, FAQPage, Article, WebSite), auto-generated sitemap, robots.txt
- **Mobile-first** – Responsive design optimized for India's mobile-heavy traffic
- **Clean URLs** – `/gold-price-india`, `/onion-price-tamil-nadu`, `/rice-price-chennai`

## Tech Stack

| Layer       | Technology                       |
| ----------- | -------------------------------- |
| Framework   | Next.js 16 (App Router, SSR)     |
| Language    | TypeScript                       |
| Styling     | TailwindCSS v4                   |
| Database    | MongoDB + Mongoose               |
| Charts      | Recharts                         |
| Forecasting | Custom (linear regression + WMA) |

## Project Structure

```
src/
├── app/
│   ├── [slug]/page.tsx              # Dynamic commodity detail (gold-price-india etc.)
│   ├── blog/
│   │   ├── page.tsx                 # Blog listing
│   │   └── [slug]/page.tsx          # Blog post
│   ├── category/[category]/page.tsx # Category listing
│   ├── state/[state]/page.tsx       # State-wise listing
│   ├── india-trending-commodities/  # Trending page
│   ├── api/
│   │   ├── search/route.ts          # Autocomplete search
│   │   ├── prices/[slug]/route.ts   # Historical price data
│   │   ├── predict/[slug]/route.ts  # Forecast API
│   │   ├── trending/route.ts        # Trending commodities
│   │   └── items/route.ts           # Items listing
│   ├── layout.tsx                   # Root layout with Header/Footer
│   ├── page.tsx                     # Homepage
│   ├── sitemap.ts                   # Auto-generated sitemap
│   └── robots.ts                    # Robots.txt
├── components/
│   ├── Header.tsx                   # Sticky nav with dropdowns
│   ├── Footer.tsx                   # 4-column footer
│   ├── SearchBar.tsx                # Autocomplete with state filter
│   ├── PriceChart.tsx               # Historical + Forecast charts
│   ├── CommodityCard.tsx            # Price card component
│   ├── SEOContentBlock.tsx          # Dynamic SEO paragraphs
│   └── JsonLd.tsx                   # Structured data components
├── models/
│   ├── Item.ts                      # Commodity model
│   ├── Price.ts                     # Price data model
│   ├── SearchLog.ts                 # Search analytics
│   └── Blog.ts                      # Blog post model
├── lib/
│   ├── mongodb.ts                   # DB connection singleton
│   ├── constants.ts                 # States, categories, helpers
│   └── forecast.ts                  # Prediction algorithms
└── scripts/
    └── seed.ts                      # Database seeder (365 days × 12 items × 5 states)
```

## Getting Started

### Prerequisites

- **Node.js** 18+
- **MongoDB** running locally on `mongodb://localhost:27017`

### Installation

```bash
git clone <repo-url>
cd global-price-view
npm install
```

### Environment

Create `.env.local` (already included):

```env
MONGODB_URI=mongodb://localhost:27017/globalpriceview
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

### Seed the Database

```bash
npx tsx src/scripts/seed.ts
```

This generates 1 year of realistic daily price data for 12 commodities across 5 states + cities, plus 4 blog posts.

### Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

## Key Pages

| URL Pattern                   | Description                                   |
| ----------------------------- | --------------------------------------------- |
| `/`                           | Homepage with hero, trending, categories grid |
| `/gold-price-india`           | National commodity detail page                |
| `/onion-price-tamil-nadu`     | State-specific commodity page                 |
| `/rice-price-chennai`         | City-specific commodity page                  |
| `/category/metals`            | Category listing                              |
| `/state/tamil-nadu`           | State listing (grouped by category)           |
| `/india-trending-commodities` | Most volatile commodities                     |
| `/blog`                       | Blog listing                                  |
| `/blog/:slug`                 | Blog article                                  |

## API Endpoints

| Endpoint                                   | Description                 |
| ------------------------------------------ | --------------------------- |
| `GET /api/search?q=&state=`                | Autocomplete search         |
| `GET /api/prices/:slug?state=&days=&city=` | Historical prices           |
| `GET /api/predict/:slug?state=&days=`      | Price forecast              |
| `GET /api/trending`                        | Top 10 volatile commodities |
| `GET /api/items?category=`                 | Items list                  |

## SEO Features

- Server-side rendered pages with dynamic `<title>` and `<meta>` tags
- JSON-LD structured data: Product, BreadcrumbList, FAQPage, Article, WebSite with SearchAction
- Auto-generated `sitemap.xml` covering all commodity, state, category, and blog pages
- `robots.txt` allowing all crawlers, blocking `/api/`
- Canonical URLs on every page
- Open Graph tags for social sharing

## License

MIT
