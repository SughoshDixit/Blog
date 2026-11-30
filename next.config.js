/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  swcMinify: true,
  outputFileTracing: false,
  images: {
    domains: ["miro.medium.com", "raw.githubusercontent.com", "i.ytimg.com"],
  },

  async redirects() {
    return [
      {
        source: "/blogs/a-heartfelt-ode-and-a-tribute-to-ajjju",
        destination: "/blogs/a-heartfelt-ode-and-a-tribute-to-ajju",
        permanent: true,
      },
      {
        source: "/blogs/dr-vinayak-damodar-savarkar-the-underrated-colossus-of-bharat's-freedom-struggle",
        destination: "/blogs/dr.-vinayak-damodar-savarkar-the-underrated-colossus-of-bharat's-freedom-struggle",
        permanent: true,
      },
      {
        source: "/blogs/the-hype-is-real-dhurandhar-2-hit-me-where-it-hurts-the-most",
        destination: "/blogs/the-hype-is-real-dhurandhar-2-hit-me-where-it-hurts-the-most-%F0%9F%87%AE%F0%9F%87%B3%F0%9F%94%A5",
        permanent: true,
      },
      {
        source: "/blogs/titan-a-made-in-india-story-the-journey-of-xerxes-desai-and-jrd-tata",
        destination: "/blogs/titan's-horological-revolution-business-strategy-lessons-from-xerxes-desai-and-jrd-tata",
        permanent: true,
      },
      {
        source: "/blogs/titan's-horological-revolution-business-strategy-lessons-from-xerxes-desai-jrd-tata",
        destination: "/blogs/titan's-horological-revolution-business-strategy-lessons-from-xerxes-desai-and-jrd-tata",
        permanent: true,
      },
      {
        source: "/blogs/day-5-robust-location-and-scale-median-and-mad-simple-guide-plus-worked-example",
        destination: "/",
        permanent: true,
      },
      {
        source: "/blogs/day-28-robust-imputation-and-numeric-coercion",
        destination: "/",
        permanent: true,
      },
      {
        source: "/blog/analyzing-indian-gdp-growth-patterns",
        destination: "/",
        permanent: true,
      },
    ];
  },

  webpack: (config, { dev, isServer }) => {
    if (dev && !isServer) {
      config.watchOptions = {
        poll: 1000,
        aggregateTimeout: 300,
      };
    }
    return config;
  },
};

module.exports = nextConfig;

