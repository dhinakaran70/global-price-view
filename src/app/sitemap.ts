import { MetadataRoute } from 'next';
import dbConnect from '@/lib/mongodb';
import Item from '@/models/Item';
import Blog from '@/models/Blog';
import { CATEGORIES, STATES } from '@/lib/constants';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://globalpriceview.com';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await dbConnect();
  const items = await Item.find({}).select('slug states').lean();
  const blogs = await Blog.find({}).select('slug publishedAt').lean();

  const now = new Date();

  // Static pages
  const staticPages: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 1,
    },
    {
      url: `${SITE_URL}/india-trending-commodities`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/blog`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.7,
    },
  ];

  // Category pages
  const categoryPages: MetadataRoute.Sitemap = CATEGORIES.map((cat) => ({
    url: `${SITE_URL}/category/${cat.slug}`,
    lastModified: now,
    changeFrequency: 'daily' as const,
    priority: 0.8,
  }));

  // State pages
  const statePages: MetadataRoute.Sitemap = STATES.filter((s) => s.slug !== 'india').map(
    (state) => ({
      url: `${SITE_URL}/state/${state.slug}`,
      lastModified: now,
      changeFrequency: 'daily' as const,
      priority: 0.8,
    })
  );

  // Commodity pages: {slug}-price-india + {slug}-price-{state}
  const commodityPages: MetadataRoute.Sitemap = [];
  for (const item of items) {
    // National page
    commodityPages.push({
      url: `${SITE_URL}/${item.slug}-price-india`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.9,
    });

    // State-specific pages
    for (const state of item.states || []) {
      if (state !== 'india') {
        commodityPages.push({
          url: `${SITE_URL}/${item.slug}-price-${state}`,
          lastModified: now,
          changeFrequency: 'daily',
          priority: 0.7,
        });
      }
    }
  }

  // Blog posts
  const blogPages: MetadataRoute.Sitemap = blogs.map((post) => ({
    url: `${SITE_URL}/blog/${post.slug}`,
    lastModified: post.publishedAt ? new Date(post.publishedAt) : now,
    changeFrequency: 'monthly' as const,
    priority: 0.6,
  }));

  return [...staticPages, ...categoryPages, ...statePages, ...commodityPages, ...blogPages];
}
