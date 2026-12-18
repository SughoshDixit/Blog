import { NextResponse } from "next/server";

// Handle legacy, typo, URL-encoded (%27 / %5B / %7B), and singular /blog/ paths
// cleanly at the edge so Google Search Console 404 validation passes reliably.
const LEGACY_REDIRECTS = new Map([
  ["/topic/Data Science", "/projects"],
  ["/topic/Data%20Science", "/projects"],
  ["/topic/[name]", "/"],
  ["/topic/{search_term_string}", "/"],
  ["/blogs/[id]", "/"],
  ["/blogs/titan-a-made-in-india-brand-story", "/blogs/titan's-horological-revolution-business-strategy-lessons-from-xerxes-desai-and-jrd-tata"],
  ["/blogs/why-support-liverpool-fc-the-beautiful-game-vs-the-lazy-game", "/blogs/why-support-liverpool-f.c-the-beautiful-game-vs-the-lazy-game"],
  ["/blog/being-ardent-liverpool-fan", "/blogs/why-support-liverpool-f.c-the-beautiful-game-vs-the-lazy-game"],
  ["/blog/sentiment-analysis-covid19-tweets", "/projects"],
  ["/blog/gratitude-for-being-born-in-the-ancient-civilization-of-bharatavarsha", "/blogs/gratitude-for-being-born-in-the-ancient-civilization-of-bharatavarsha"],
  ["/blog/analyzing-indian-gdp-growth-patterns", "/"],
  ["/blogs/dr-vinayak-damodar-savarkar-the-underrated-colossus-of-bharat's-freedom-struggle", "/blogs/dr.-vinayak-damodar-savarkar-the-underrated-colossus-of-bharat's-freedom-struggle"],
  ["/blogs/titan's-horological-revolution-business-strategy-lessons-from-xerxes-desai-jrd-tata", "/blogs/titan's-horological-revolution-business-strategy-lessons-from-xerxes-desai-and-jrd-tata"],
  ["/blogs/titan-a-made-in-india-story-the-journey-of-xerxes-desai-and-jrd-tata", "/blogs/titan's-horological-revolution-business-strategy-lessons-from-xerxes-desai-and-jrd-tata"],
  ["/blogs/the-hype-is-real-dhurandhar-2-hit-me-where-it-hurts-the-most", "/blogs/the-hype-is-real-dhurandhar-2-hit-me-where-it-hurts-the-most-%F0%9F%87%AE%F0%9F%87%B3%F0%9F%94%A5"],
  ["/blogs/a-heartfelt-ode-and-a-tribute-to-ajjju", "/blogs/a-heartfelt-ode-and-a-tribute-to-ajju"],
  ["/blogs/day-5-robust-location-and-scale-median-and-mad-simple-guide-plus-worked-example", "/"],
  ["/blogs/day-28-robust-imputation-and-numeric-coercion", "/"],
  ["/api/feed", "/rss.xml"],
]);

export function middleware(request) {
  const { pathname } = request.nextUrl;
  let decodedPath = pathname;
  try {
    decodedPath = decodeURIComponent(pathname);
  } catch {
    decodedPath = pathname;
  }

  const target = LEGACY_REDIRECTS.get(pathname) || LEGACY_REDIRECTS.get(decodedPath);
  if (target) {
    const encodedTarget = target.includes("%") ? target : encodeURI(target);
    return NextResponse.redirect(new URL(encodedTarget, request.url), 308);
  }

  // Strip stray ?search={search_term_string} crawls cleanly back to canonical URL
  if (request.nextUrl.searchParams.get("search") === "{search_term_string}") {
    const cleanUrl = request.nextUrl.clone();
    cleanUrl.search = "";
    return NextResponse.redirect(cleanUrl, 308);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/topic/:path*", "/blog/:path*", "/blogs/:path*", "/api/feed", "/"],
};
