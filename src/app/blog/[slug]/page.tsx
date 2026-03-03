import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import dbConnect from '@/lib/mongodb';
import Blog from '@/models/Blog';
import { SITE_URL } from '@/lib/constants';
import { BreadcrumbJsonLd, BlogJsonLd } from '@/components/JsonLd';

export async function generateStaticParams() {
  try {
    await dbConnect();
    const posts = await Blog.find({}).select('slug').lean();
    return posts.map((p) => ({ slug: p.slug }));
  } catch {
    return [];
  }
}

export const dynamicParams = true;
export const revalidate = 21600;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  await dbConnect();
  const post = await Blog.findOne({ slug }).lean();

  if (!post) {
    return { title: 'Post Not Found' };
  }

  return {
    title: post.title,
    description: post.excerpt,
    openGraph: {
      title: post.title,
      description: post.excerpt,
      url: `${SITE_URL}/blog/${slug}`,
      type: 'article',
      publishedTime: new Date(post.publishedAt).toISOString(),
      authors: [post.author],
      tags: post.tags,
    },
    alternates: {
      canonical: `${SITE_URL}/blog/${slug}`,
    },
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  await dbConnect();
  const post = await Blog.findOne({ slug }).lean();

  if (!post) notFound();

  const breadcrumbs = [
    { name: 'Home', url: '/' },
    { name: 'Blog', url: '/blog' },
    { name: post.title, url: `/blog/${slug}` },
  ];

  // Get related posts for sidebar
  const relatedPosts = await Blog.find({ slug: { $ne: slug } })
    .sort({ publishedAt: -1 })
    .limit(3)
    .select('title slug excerpt')
    .lean();

  return (
    <>
      <BreadcrumbJsonLd items={breadcrumbs} />
      <BlogJsonLd
        title={post.title}
        description={post.excerpt}
        url={`${SITE_URL}/blog/${slug}`}
        publishedAt={new Date(post.publishedAt).toISOString()}
        author={post.author}
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <nav className="flex items-center gap-2 text-sm text-gray-500 mb-6">
          <Link href="/" className="hover:text-teal-700">Home</Link>
          <span className="text-gray-300">/</span>
          <Link href="/blog" className="hover:text-teal-700">Blog</Link>
          <span className="text-gray-300">/</span>
          <span className="text-gray-900 font-medium truncate">{post.title}</span>
        </nav>

        <article>
          <header className="mb-8">
            <div className="flex flex-wrap gap-2 mb-4">
              {post.tags?.map((tag: string) => (
                <span
                  key={tag}
                  className="px-2 py-0.5 rounded-full bg-teal-50 text-teal-700 text-xs font-medium"
                >
                  {tag}
                </span>
              ))}
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-3">
              {post.title}
            </h1>
            <div className="flex items-center gap-3 text-sm text-gray-500">
              <span className="font-medium text-gray-700">{post.author}</span>
              <span>&middot;</span>
              <time dateTime={new Date(post.publishedAt).toISOString()}>
                {new Date(post.publishedAt).toLocaleDateString('en-IN', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </time>
            </div>
          </header>

          {/* Content */}
          <div
            className="prose prose-sm sm:prose-base max-w-none prose-headings:text-gray-900 prose-p:text-gray-600 prose-a:text-teal-700 prose-a:no-underline hover:prose-a:underline"
            dangerouslySetInnerHTML={{ __html: post.content }}
          />

          {/* Related commodity links */}
          {post.relatedSlugs && post.relatedSlugs.length > 0 && (
            <div className="mt-8 bg-teal-50 rounded-2xl p-6">
              <h3 className="text-sm font-semibold text-teal-900 mb-3">Related Commodity Prices</h3>
              <div className="flex flex-wrap gap-2">
                {post.relatedSlugs.map((s: string) => (
                  <Link
                    key={s}
                    href={`/${s}-price-india`}
                    className="px-3 py-1.5 rounded-full bg-white text-teal-700 text-sm font-medium hover:bg-teal-100 transition-colors"
                  >
                    {s.charAt(0).toUpperCase() + s.slice(1)} Price →
                  </Link>
                ))}
              </div>
            </div>
          )}
        </article>

        {/* Related posts */}
        {relatedPosts.length > 0 && (
          <div className="mt-10 border-t border-gray-200 pt-8">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">More Articles</h2>
            <div className="space-y-4">
              {relatedPosts.map((rp) => (
                <Link
                  key={rp.slug}
                  href={`/blog/${rp.slug}`}
                  className="block bg-white rounded-xl border border-gray-200 p-4 hover:shadow-md hover:border-teal-200 transition-all"
                >
                  <h3 className="font-semibold text-sm text-gray-900 hover:text-teal-700">
                    {rp.title}
                  </h3>
                  <p className="text-xs text-gray-500 mt-1 line-clamp-2">{rp.excerpt}</p>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
