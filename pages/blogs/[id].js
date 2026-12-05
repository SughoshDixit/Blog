import fs from "fs";
import path from "path";
import { getAllBlogPosts, getProminentTopics } from "../../Lib/Data";
import { generateSlug } from "../../Lib/utils";
import { isUnlisted } from "../../Lib/postVisibility";
import readingTime from "reading-time";
import { serialize } from "next-mdx-remote/serialize";
import { MDXRemote } from "next-mdx-remote";
import rehypeSlug from "rehype-slug";
import Navbar from "../../Components/Navbar";
import Footer from "../../Components/Footer";
import Head from "next/head";
import Script from "next/script";
import BlogInner from "../../Components/BlogInner";
import BlogShare from "../../Components/BlogShare";
import { remarkHeadingId } from "remark-custom-heading-id";
import { getHeadings } from "../../Lib/GetHeadings";
import { convertPipeTablesToHtml } from "../../Lib/markdownTables";
import ReadingProgress from "../../Components/ReadingProgress";
import ReadingProgressSync from "../../Components/ReadingProgressSync";
import RelatedPosts from "../../Components/RelatedPosts";
import BookmarkBtn from "../../Components/BookmarkBtn";
import ReadingHistory from "../../Components/ReadingHistory";
import PrintButton from "../../Components/PrintButton";
import PostSeries from "../../Components/PostSeries";
import ChanakyaShubhashita from "../../Components/ChanakyaShubhashita";
import PostNavigation from "../../Components/PostNavigation";
import LikeBtn from "../../Components/LikeBtn";
import Comments from "../../Components/Comments";
import NewsletterForm from "../../Components/NewsletterForm";
import ArticlePoll from "../../Components/ArticlePoll";
import { SITE_URL, siteOgImageUrl } from "../../Lib/siteConfig";
import AdUnit from "../../Components/AdUnit";

export const getStaticPaths = () => {
  const allBlogs = getAllBlogPosts().filter((blog) => blog?.data?.isPublished !== false);
  return {
    paths: allBlogs.map((blog) => ({
      params: {
        id: generateSlug(blog.data.Title),
      },
    })),
    fallback: false,
  };
};

export const getStaticProps = async (context) => {
  const params = context.params;
  const allBlogs = getAllBlogPosts();
  const allTopics = getProminentTopics();

  const page = allBlogs.find(
    (blog) =>
      generateSlug(blog.data.Title) === params.id &&
      blog?.data?.isPublished !== false
  );

  if (!page) {
    return {
      notFound: true,
    };
  }

  const { data, content } = page;
  const readTime = readingTime(content).text;
  const preparedContent = convertPipeTablesToHtml(content);
  const mdxSource = await serialize(preparedContent, {
    scope: data,
    mdxOptions: {
      remarkPlugins: [remarkHeadingId],
      rehypePlugins: [rehypeSlug],
    },
  });

  const headings = await getHeadings(content);

  // Get all blogs for related posts (without content to reduce payload).
  // Exclude unlisted posts so nothing links to them via related/next/prev.
  const allBlogsForRelated = allBlogs
    .filter((blog) => !isUnlisted(blog))
    .map((blog) => ({
      data: blog.data,
      readTime: blog.readTime,
    }));

  const safePostId = String(data?.Id || "").replace(/[^A-Za-z0-9_-]/g, "");
  const localOgRel = safePostId ? `/og/posts/post-${safePostId}.jpg` : "";
  const hasOptimizedOg =
    Boolean(localOgRel) &&
    fs.existsSync(path.join(process.cwd(), "public", localOgRel.slice(1)));

  return {
    props: {
      data: data,
      content: mdxSource,
      id: params.id,
      headings: headings,
      topics: allTopics,
      readTime: readTime,
      allBlogs: allBlogsForRelated,
      currentPost: { data },
      optimizedOgPath: hasOptimizedOg ? localOgRel : "",
    },
  };
};

function BlogPost({ data, content, id, headings, topics, readTime, allBlogs, currentPost, optimizedOgPath }) {
  // Prefer dedicated <300KB 1200x630 JPEG for WhatsApp/LinkedIn/iMessage link previews;
  // fall back to HeaderImage or dynamic /api/og when absent.
  const ogImage = optimizedOgPath
    ? `${SITE_URL}${optimizedOgPath}`
    : data.HeaderImage
    ? data.HeaderImage.startsWith("http")
      ? data.HeaderImage
      : encodeURI(`${SITE_URL}${data.HeaderImage}`)
    : `${SITE_URL}/api/og?title=${encodeURIComponent(data.Title)}&topic=${encodeURIComponent(data.Topic || "Blog")}`;
  const ogImageType =
    ogImage.toLowerCase().endsWith(".png") || ogImage.includes("/api/og")
      ? "image/png"
      : "image/jpeg";

  // Unlisted posts are reachable only by their direct URL. Keep them out of
  // search engines (and out of AdSense's site-quality assessment) — but leave
  // every real article fully indexable.
  const isUnlistedPost = data?.unlisted === true;

  return (
    <>
      <Head>
        <title>{data.Title}</title>
        <meta name="title" content={data.Title} />
        <meta name="description" content={data.Abstract} />
        {isUnlistedPost ? (
          <meta name="robots" content="noindex, nofollow" />
        ) : (
          <>
            <meta name="robots" content="index, follow" />
            <link rel="canonical" href={`${SITE_URL}/blogs/${id}`} />
          </>
        )}

        <meta property="og:type" content="article" />
        <meta property="og:url" content={`${SITE_URL}/blogs/${id}`} />
        <meta property="og:title" content={data.Title} />
        <meta property="og:description" content={data.Abstract} />
        <meta property="og:image" content={ogImage} />
        <meta property="og:image:secure_url" content={ogImage} />
        <meta property="og:image:type" content={ogImageType} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:image:alt" content={data.Title} />
        <meta property="og:site_name" content="Sughosh Dixit" />
        <link rel="image_src" href={ogImage} />

        <meta property="twitter:card" content="summary_large_image" />
        <meta property="twitter:url" content={`${SITE_URL}/blogs/${id}`} />
        <meta property="twitter:title" content={data.Title} />
        <meta property="twitter:description" content={data.Abstract} />
        <meta property="twitter:image" content={ogImage} />

        <script
          id="ld-json-article"
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Article",
              headline: data.Title,
              description: data.Abstract,
              image: [ogImage],
              url: `${SITE_URL}/blogs/${id}`,
              ...(data.Date ? { datePublished: data.Date, dateModified: data.Date } : {}),
              author: {
                "@type": "Person",
                name: data.Author || "Sughosh Dixit",
                url: SITE_URL,
              },
              publisher: {
                "@type": "Person",
                name: "Sughosh Dixit",
                url: SITE_URL,
              },
              mainEntityOfPage: {
                "@type": "WebPage",
                "@id": `${SITE_URL}/blogs/${id}`,
              },
            }),
          }}
        />
        <script
          id="ld-json-breadcrumb"
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "BreadcrumbList",
              itemListElement: [
                {
                  "@type": "ListItem",
                  position: 1,
                  name: "Home",
                  item: SITE_URL,
                },
                ...(data.Topic
                  ? [
                      {
                        "@type": "ListItem",
                        position: 2,
                        name: data.Topic,
                        item: `${SITE_URL}/topic/${encodeURIComponent(data.Topic)}`,
                      },
                      {
                        "@type": "ListItem",
                        position: 3,
                        name: data.Title,
                        item: `${SITE_URL}/blogs/${id}`,
                      },
                    ]
                  : [
                      {
                        "@type": "ListItem",
                        position: 2,
                        name: data.Title,
                        item: `${SITE_URL}/blogs/${id}`,
                      },
                    ]),
              ],
            }),
          }}
        />
      </Head>

      <div className="min-h-screen relative bg-[#FAF8F6] dark:bg-[#201E1C] pb-16 md:pb-0">
        <ReadingProgress />
        <ReadingProgressSync slug={id} />
        <Navbar topics={topics} />
        <div className="pt-20">
          {/* best-effort visit counter per post */}
          <Script id="visit-counter" strategy="afterInteractive">
            {`fetch('/api/visits', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ pid: '${id}' }) }).catch(()=>{});`}
          </Script>
          
          {/* Medium-style article layout (overflow-x: clip preserves position: sticky in sidebar) */}
          <div className="max-w-4xl mx-auto px-4 sm:px-6" style={{ overflowX: "clip" }}>
            <BlogInner data={data} content={content} headings={headings} readTime={readTime} allBlogs={allBlogs} postId={id} />

            {/* Immediate post-read engagement bar (Like, Save, Share, Print) */}
            <div className="mt-8 sm:mt-10 pt-6 border-t border-[#E0DDD9] dark:border-[#3D3A36]">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center justify-center sm:justify-start flex-wrap gap-x-6 gap-y-3">
                  <LikeBtn id={id} className="py-0" />
                  <BookmarkBtn postId={id} postTitle={data.Title} postData={data} />
                  <BlogShare data={data} />
                </div>
                <div className="flex items-center justify-center sm:justify-end gap-4">
                  <div className="text-sm text-[#6E6B68] dark:text-[#B8B4B0]">
                    {readTime}
                  </div>
                  <PrintButton />
                </div>
              </div>
            </div>

            {/* Interactive 1-click Reader Poll */}
            <ArticlePoll data={data} slug={id} />

            {/* Inline Newsletter Capture */}
            <div className="mt-10 sm:mt-12">
              <NewsletterForm compact={true} />
            </div>

            {/* Ad Unit — in-article, shown after newsletter (non-intrusive) */}
            <AdUnit
              slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_IN_ARTICLE || ''}
              format="in-article"
              style={{ margin: '32px auto' }}
            />

            {/* Reading History Tracker */}
            <ReadingHistory postId={id} postTitle={data.Title} postData={data} />

            {/* Inline Chanakya Shubhashita Reflection */}
            <ChanakyaShubhashita topic={data.Topic} blogId={id} blogTitle={data.Title} />

            <section
              className="mt-12 sm:mt-14 pt-8 border-t border-[#E0DDD9] dark:border-[#3D3A36] scroll-mt-24"
              aria-labelledby="post-comments-heading"
            >
              <h2
                id="post-comments-heading"
                className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-6"
              >
                Discussion
              </h2>
              <Comments id={id} />
            </section>

            {/* Post Series */}
            <PostSeries 
              currentPost={currentPost} 
              allPosts={allBlogs} 
              seriesName={data.Series || data.series}
            />

            {/* Related Posts */}
            <RelatedPosts currentPost={currentPost} allBlogs={allBlogs} maxPosts={3} />

            {/* Multiplex ad — matched content style, between related posts and post navigation */}
            <AdUnit
              slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_MULTIPLEX || ''}
              format="multiplex"
              style={{ margin: '32px auto' }}
            />

            {/* Post Navigation */}
            <PostNavigation currentPost={currentPost} allPosts={allBlogs} />
          </div>

          <Footer />
        </div>
      </div>
    </>
  );
}

export default BlogPost;
