import { Metadata } from 'next';
import Link from 'next/link';
import dbConnect from '@/lib/mongodb';
import Blog from '@/models/Blog';
import { SITE_URL } from '@/lib/constants';
import { BreadcrumbJsonLd } from '@/components/JsonLd';

export const metadata: Metadata = {
  title: 'Blog – Commodity Price Insights & Analysis',
  description:
    'Expert articles on commodity price trends in India, market analysis, and price forecasting. Stay informed with GlobalPriceView blog.',
  openGraph: {
    title: 'Blog – GlobalPriceView',
    description: 'Commodity price insights and market analysis for India.',
    url: `${SITE_URL}/blog`,
  },
  alternates: {
    canonical: `${SITE_URL}/blog`,
  },
};

export default async function BlogListPage() {
  await dbConnect();
  const posts = await Blog.find({})
    .sort({ publishedAt: -1 })
    .select('title slug excerpt author publishedAt tags')
    .lean();

  const breadcrumbs = [
    { name: 'Home', url: '/' },
    { name: 'Blog', url: '/blog' },
  ];

  return (
    <>
      <BreadcrumbJsonLd items={breadcrumbs} />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <nav className="flex items-center gap-2 text-sm text-gray-500 mb-6">
          <Link href="/" className="hover:text-teal-700">Home</Link>
          <span className="text-gray-300">/</span>
          <span className="text-gray-900 font-medium">Blog</span>
        </nav>

        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">
          Commodity Price Blog
        </h1>
        <p className="text-gray-500 text-sm mb-8">
          Expert insights, market analysis, and price trend reports for Indian commodities
        </p>

        {posts.length > 0 ? (
          <div className="space-y-6">
            {posts.map((post) => (
              <article
                key={post.slug}
                className="bg-white rounded-2xl border border-gray-200 p-6 hover:shadow-lg hover:border-teal-200 transition-all duration-200"
              >
                <Link href={`/blog/${post.slug}`} className="block group">
                  <div className="flex flex-wrap gap-2 mb-3">
                    {post.tags?.map((tag: string) => (
                      <span
                        key={tag}
                        className="px-2 py-0.5 rounded-full bg-teal-50 text-teal-700 text-xs font-medium"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  <h2 className="text-lg font-semibold text-gray-900 group-hover:text-teal-700 transition-colors mb-2">
                    {post.title}
                  </h2>
                  <p className="text-sm text-gray-600 leading-relaxed mb-3">
                    {post.excerpt}
                  </p>
                  <div className="flex items-center gap-3 text-xs text-gray-400">
                    <span>{post.author}</span>
                    <span>&middot;</span>
                    <time dateTime={new Date(post.publishedAt).toISOString()}>
                      {new Date(post.publishedAt).toLocaleDateString('en-IN', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </time>
                  </div>
                </Link>
              </article>
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-gray-50 rounded-2xl">
            <p className="text-gray-500">No blog posts yet. Check back soon!</p>
          </div>
        )}
      </div>
    </>
  );
}
