import { Html, Head, Main, NextScript } from 'next/document';

const ADSENSE_PUBLISHER_ID =
  process.env.NEXT_PUBLIC_ADSENSE_PUBLISHER_ID || 'ca-pub-5371818145935476';

export default function Document() {
  return (
    <Html lang="en">
      <Head>
        <link rel="icon" href="/favicon.ico" sizes="48x48" />
        <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
        <link rel="icon" type="image/png" sizes="192x192" href="/favicon-192x192.png" />
        <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
        <link rel="manifest" href="/site.webmanifest" />
        <meta name="theme-color" content="#C74634" />
        <meta name="author" content="Sughosh Dixit" />
        <meta name="google-site-verification" content="7jpxCtf5OzvkwFGo3dgcoAGr2W2nqKP4rP2Yn9RwOtQ" />
        <meta name="google-adsense-account" content={ADSENSE_PUBLISHER_ID} />
        <link rel="alternate" type="application/rss+xml" title="Sughosh Dixit — RSS Feed" href="/rss.xml" />
        <link
          href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,wght@0,400;0,500;0,700;1,400&family=Cormorant+Garamond:ital,wght@0,400;0,600;1,400&display=swap"
          rel="stylesheet"
        />
        {/* 
          Google AdSense Auto Ads
          —————————————————————————————————————
          The script below activates both manual ad units AND Google's Auto Ads.
          Auto Ads uses ML to find optimal placements on top of our manual ones.
          You can tune Auto Ad frequency/formats in AdSense > Ads > Auto Ads.
        */}
        <script
          async
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_PUBLISHER_ID}`}
          crossOrigin="anonymous"
        />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}

