import { useState } from "react";
import Image from "next/image";
import { FiYoutube, FiExternalLink } from "react-icons/fi";
import { FaChartLine, FaFutbol } from "react-icons/fa";
import {
  DS_EMBED_SRC,
  DS_VIDEOS,
  DS_PLAYLIST_URL,
  YOUTUBE_CHANNEL_URL,
} from "../Lib/dataScienceYouTubeData";
import {
  FOOTBALL_EMBED_SRC,
  FOOTBALL_VIDEOS,
  FOOTBALL_PLAYLIST_URL,
} from "../Lib/footballYouTubeData";
import {
  TECH_PODCASTS_PLAYLIST_ID,
  TECH_PODCASTS_PLAYLIST_URL,
  TECH_PODCAST_VIDEOS,
} from "../Lib/techPodcastsData";

const CHANNELS = [
  {
    id: "data-science",
    tabLabel: "Data Science & AI",
    kicker: "Data Science on YouTube",
    icon: FaChartLine,
    title: "Data Science & AI",
    description:
      "Conversations, tutorials, and career insights — from breaking into data science to building ML products at Oracle.",
    iframeTitle: "Data Science & Tech Podcasts playlist by Sughosh Dixit",
    embedSrc: DS_EMBED_SRC,
    videos: DS_VIDEOS,
    listParam: "",
    primaryCta: { label: "Watch playlist", href: DS_PLAYLIST_URL, external: true },
    footerLinks: [
      { label: "All Data Science posts", href: "/topic/Data%20Science" },
    ],
  },
  {
    id: "football",
    tabLabel: "Football",
    kicker: "Football on YouTube",
    icon: FaFutbol,
    title: "The Beautiful Game",
    description:
      "Goals, tactical analysis, and the intersection of football and data science — from the pitch to the pitch deck.",
    iframeTitle: "Football playlist by Sughosh Dixit",
    embedSrc: FOOTBALL_EMBED_SRC,
    videos: FOOTBALL_VIDEOS,
    listParam: "",
    primaryCta: { label: "Football hub", href: "/football", external: false },
    secondaryCta: { label: "YouTube playlist", href: FOOTBALL_PLAYLIST_URL, external: true },
    footerLinks: [
      { label: "Read the football essays", href: "/football" },
    ],
  },
  {
    id: "tech-podcasts",
    tabLabel: "Tech Podcasts",
    kicker: "Podcasts & Shorts",
    icon: FiYoutube,
    title: "Tech Podcasts",
    description:
      "Conversations and shorts from the channel — data science, AI, and the journey in tech.",
    iframeTitle: "Tech Podcasts playlist on YouTube",
    embedSrc: `https://www.youtube.com/embed/videoseries?list=${TECH_PODCASTS_PLAYLIST_ID}&modestbranding=1`,
    videos: TECH_PODCAST_VIDEOS,
    listParam: `&list=${TECH_PODCASTS_PLAYLIST_ID}`,
    primaryCta: { label: "Open playlist", href: TECH_PODCASTS_PLAYLIST_URL, external: true },
    footerLinks: [
      { label: "More on @sughoshdixit", href: YOUTUBE_CHANNEL_URL, external: true },
    ],
  },
];

export default function MediaShelfHub() {
  const [activeId, setActiveId] = useState(CHANNELS[0].id);
  const active = CHANNELS.find((c) => c.id === activeId) || CHANNELS[0];
  const IconComponent = active.icon;

  return (
    <section
      className="reveal rounded-3xl border border-[#E0DDD9] dark:border-[#3D3A36] bg-white/90 dark:bg-[#2C2A27]/90 shadow-lg shadow-black/5 overflow-hidden"
      aria-labelledby="media-hub-heading"
    >
      <div className="p-6 md:p-8 border-b border-[#E0DDD9] dark:border-[#3D3A36] space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[#C74634] dark:text-[#E8572A] font-semibold mb-1">
              Watch &amp; Listen
            </p>
            <h2
              id="media-hub-heading"
              className="text-2xl font-semibold text-[#161513] dark:text-[#F5F4F2]"
              style={{ fontFamily: "Charter, Georgia, serif" }}
            >
              Videos &amp; Podcasts from the Channel
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Channel video shelves"
            className="inline-flex flex-wrap gap-1 p-1 rounded-2xl bg-[#FAF8F6] dark:bg-[#201E1C] border border-[#E0DDD9] dark:border-[#3D3A36]"
          >
            {CHANNELS.map((ch) => {
              const TabIcon = ch.icon;
              const isSelected = ch.id === active.id;
              return (
                <button
                  key={ch.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveId(ch.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-[#C74634] text-white shadow-sm"
                      : "text-[#5e5645] dark:text-[#B8B4B0] hover:text-[#C74634] dark:hover:text-[#E8572A]"
                  }`}
                >
                  <TabIcon className="w-3.5 h-3.5 shrink-0" aria-hidden />
                  <span>{ch.tabLabel}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-start justify-between gap-4 pt-1">
          <div className="max-w-xl">
            <div className="flex items-center gap-2 text-[#C74634] dark:text-[#E8572A] mb-1">
              <IconComponent className="w-4 h-4 shrink-0" aria-hidden />
              <span className="text-xs font-semibold uppercase tracking-wider">{active.kicker}</span>
            </div>
            <p className="text-sm text-[#6E6B68] dark:text-[#B8B4B0]">{active.description}</p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {active.primaryCta && (
              <a
                href={active.primaryCta.href}
                target={active.primaryCta.external ? "_blank" : undefined}
                rel={active.primaryCta.external ? "noopener noreferrer" : undefined}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-medium bg-[#C74634] text-white hover:bg-[#A73A2C] transition-colors"
              >
                {active.primaryCta.label}
                <FiExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
            <a
              href={YOUTUBE_CHANNEL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-sm font-medium border border-[#E0DDD9] dark:border-[#3D3A36] text-[#4f4636] dark:text-[#F5F4F2] hover:border-[#C74634] transition-colors"
            >
              <FiYoutube className="w-4 h-4" />
              @sughoshdixit
            </a>
          </div>
        </div>
      </div>

      <div role="tabpanel" className="p-6 md:p-8 pt-6">
        <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-black/5 dark:bg-black/40 mb-7">
          <iframe
            key={active.id}
            title={active.iframeTitle}
            src={active.embedSrc}
            className="absolute inset-0 w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            loading="lazy"
          />
        </div>

        <p className="text-xs uppercase tracking-widest text-[#9a8f75] dark:text-[#6E6B68] mb-4">
          In this series
        </p>
        <ul className="grid gap-4 sm:grid-cols-2">
          {active.videos.map(({ id, title }) => (
            <li key={id}>
              <a
                href={`https://www.youtube.com/watch?v=${id}${active.listParam}`}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex gap-3 rounded-xl border border-transparent hover:border-[#dfd2b7] dark:hover:border-[#3D3A36] p-2 -m-2 transition-colors"
              >
                <div className="relative w-28 shrink-0 aspect-video rounded-lg overflow-hidden bg-[#E0DDD9] dark:bg-[#3D3A36]">
                  <Image
                    src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`}
                    alt=""
                    layout="fill"
                    objectFit="cover"
                    sizes="112px"
                  />
                  <span className="absolute inset-0 flex items-center justify-center bg-black/35 opacity-0 group-hover:opacity-100 transition-opacity">
                    <FiYoutube className="w-8 h-8 text-white drop-shadow" />
                  </span>
                </div>
                <span className="text-sm font-medium text-[#161513] dark:text-[#F5F4F2] group-hover:text-[#C74634] dark:group-hover:text-[#E8572A] leading-snug line-clamp-3 flex-1 min-w-0">
                  {title}
                </span>
              </a>
            </li>
          ))}
        </ul>

        {active.footerLinks && active.footerLinks.length > 0 && (
          <div className="mt-6 pt-5 border-t border-[#E0DDD9] dark:border-[#3D3A36] flex flex-wrap gap-5">
            {active.footerLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                target={link.external ? "_blank" : undefined}
                rel={link.external ? "noopener noreferrer" : undefined}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#C74634] dark:text-[#E8572A] hover:underline"
              >
                {link.label} &rarr;
              </a>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
