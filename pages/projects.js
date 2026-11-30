import { useState, useMemo } from "react";
import Navbar from "../Components/Navbar";
import Footer from "../Components/Footer";
import Head from "next/head";
import { getProminentTopics } from "../Lib/Data";
import { SITE_URL, siteOgImageUrl } from "../Lib/siteConfig";
import { FiGithub, FiExternalLink, FiStar, FiGitBranch, FiClock, FiZap, FiTrendingUp } from "react-icons/fi";
import { FaLaptopCode } from "react-icons/fa";
import TopicWordCloud from "../Components/TopicWordCloud";

const GITHUB_USERNAME = "SughoshDixit";
const MAX_REPOS = 36;

const LINKEDIN_ACHIEVEMENTS = [
  "Senior Data Scientist - Product at Oracle (6+ yrs, ML4AML)",
  "Smart India Hackathon External Jury Member & Industry Examiner (Atria Institute)",
  "IRJET Published Author (OpenCV JPEG-to-STL 3D Rendering) & Top 15 @ Rakathon",
  "OCI 2024 Generative AI Certified Professional & LoRA/Workflow Builder",
  "M.Tech in Data Science & Engineering, BITS Pilani",
];

const CORE_EXPERTISE = [
  { label: "Data Science", weight: "xl", tone: "ember", tilt: "left" },
  { label: "Machine Learning", weight: "lg", tone: "teal", tilt: "right" },
  { label: "AI", weight: "lg", tone: "amber", tilt: "flat" },
  { label: "Statistics", weight: "md", tone: "teal", tilt: "left" },
  { label: "Python", weight: "lg", tone: "ember", tilt: "flat" },
  { label: "Deep Learning", weight: "md", tone: "violet", tilt: "right" },
  { label: "NLP", weight: "sm", tone: "amber", tilt: "flat" },
  { label: "Causal Inference", weight: "md", tone: "ember", tilt: "right" },
  { label: "Bayesian Stats", weight: "sm", tone: "teal", tilt: "left" },
  { label: "Next.js", weight: "sm", tone: "violet", tilt: "flat" },
  { label: "React", weight: "sm", tone: "amber", tilt: "right" },
  { label: "Full Stack", weight: "sm", tone: "ember", tilt: "flat" },
  { label: "API Design", weight: "sm", tone: "teal", tilt: "left" },
  { label: "Productivity", weight: "sm", tone: "violet", tilt: "right" },
];

const DEFAULT_FALLBACK_TOPICS = [
  "Civilization",
  "Book",
  "Experience",
  "Personal",
  "Vedic Studies",
  "Business",
  "Lifestyle",
];

function buildGitHubHeaders(accept = "application/vnd.github+json") {
  const headers = {
    Accept: accept,
    "User-Agent": "SughoshBlog-PortfolioSync",
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }
  return headers;
}

async function fetchAllRepos(username) {
  const perPage = 100;
  let page = 1;
  const repos = [];

  while (true) {
    const response = await fetch(
      `https://api.github.com/users/${username}/repos?per_page=${perPage}&page=${page}&sort=updated&direction=desc`,
      { headers: buildGitHubHeaders() }
    );

    if (!response.ok) {
      throw new Error(`GitHub API returned ${response.status}`);
    }

    const batch = await response.json();
    repos.push(...batch);

    if (batch.length < perPage) break;
    page += 1;
  }

  return repos;
}

function truncateWords(text, maxWords = 50) {
  const words = (text || "").replace(/\s+/g, " ").trim().split(" ").filter(Boolean);
  if (words.length <= maxWords) return words.join(" ");
  return `${words.slice(0, maxWords).join(" ")}...`;
}

async function fetchRepoReadmeSnippet(username, repoName) {
  try {
    const response = await fetch(
      `https://api.github.com/repos/${username}/${repoName}/readme`,
      { headers: buildGitHubHeaders("application/vnd.github.raw+json") }
    );
    if (!response.ok) return "";
    const raw = await response.text();
    const normalized = raw
      .replace(/```[\s\S]*?```/g, " ")
      .replace(/`[^`]*`/g, " ")
      .replace(/!\[[^\]]*\]\([^)]+\)/g, " ")
      .replace(/\[[^\]]+\]\([^)]+\)/g, " ")
      .replace(/^#{1,6}\s+/gm, " ")
      .replace(/[>*_~\-]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    return truncateWords(normalized, 50);
  } catch (_) {
    return "";
  }
}

async function fetchRecentPushStats(username) {
  const perPage = 100;
  const maxPages = 3;
  let page = 1;
  let pushEvents = 0;
  let commitCount = 0;
  let oldestTimestamp = null;
  let newestTimestamp = null;

  while (page <= maxPages) {
    const response = await fetch(
      `https://api.github.com/users/${username}/events/public?per_page=${perPage}&page=${page}`,
      { headers: buildGitHubHeaders() }
    );
    if (!response.ok) break;
    const events = await response.json();
    if (!Array.isArray(events) || events.length === 0) break;

    for (const event of events) {
      const createdAt = event?.created_at || null;
      if (createdAt) {
        if (!newestTimestamp) newestTimestamp = createdAt;
        oldestTimestamp = createdAt;
      }
      if (event?.type === "PushEvent") {
        pushEvents += 1;
        commitCount += Array.isArray(event?.payload?.commits) ? event.payload.commits.length : 0;
      }
    }

    if (events.length < perPage) break;
    page += 1;
  }

  return {
    pushEvents,
    commitCount,
    newestTimestamp,
    oldestTimestamp,
  };
}

export const getStaticProps = async () => {
  let allTopics = DEFAULT_FALLBACK_TOPICS;
  try {
    const loadedTopics = getProminentTopics();
    if (Array.isArray(loadedTopics) && loadedTopics.length > 0) {
      allTopics = loadedTopics;
    }
  } catch (_) {
    // In Vercel ISR lambdas with outputFileTracing: false, _content/ is not bundled on disk
  }

  let repositories = [];
  let portfolioSyncError = null;
  let activityStats = {
    pushEvents: 0,
    commitCount: 0,
    newestTimestamp: null,
    oldestTimestamp: null,
  };

  try {
    const repos = await fetchAllRepos(GITHUB_USERNAME);
    const repoList = repos
      .filter((repo) => !repo.private)
      .slice(0, MAX_REPOS);

    const enriched = await Promise.all(
      repoList.map(async (repo) => {
        const readmeSnippet = await fetchRepoReadmeSnippet(GITHUB_USERNAME, repo.name);
        return {
      id: repo.id,
      name: repo.name,
      fullName: repo.full_name,
          description: repo.description || "",
          readmeSnippet,
      language: repo.language || "Not specified",
      stars: repo.stargazers_count || 0,
      forks: repo.forks_count || 0,
      updatedAt: repo.updated_at,
      htmlUrl: repo.html_url,
      homepage: repo.homepage || "",
      topics: Array.isArray(repo.topics) ? repo.topics : [],
      archived: Boolean(repo.archived),
      fork: Boolean(repo.fork),
        };
      })
    );

    repositories = enriched.map((repo) => ({
      ...repo,
      summary: repo.description || repo.readmeSnippet || "Summary unavailable for this repository.",
    }));

    activityStats = await fetchRecentPushStats(GITHUB_USERNAME);
  } catch (error) {
    portfolioSyncError = error.message;
  }

  return {
    props: {
      topics: allTopics || [],
      repositories,
      portfolioSyncError,
      activityStats,
    },
    revalidate: 60 * 60 * 6,
  };
};

const CHARTER = { fontFamily: "Charter, Georgia, serif" };

function matchesCategory(repo, category) {
  if (category === "All") return true;
  const hay = `${repo.name || ""} ${repo.summary || ""} ${repo.language || ""} ${(repo.topics || []).join(" ")}`.toLowerCase();
  if (category === "Data Science") {
    return /data|stat|pandas|numpy|sql|analytics|jupyter|notebook|trading|quant|sensex|diabetes/.test(hay) || repo.language === "Jupyter Notebook";
  }
  if (category === "AI/ML") {
    return /ai|ml|machine|deep|neural|cnn|nlp|llm|genai|lora|face|ocr|vision|minimax|rbfs|dfs/.test(hay);
  }
  if (category === "Web Dev") {
    return /react|next|web|html|css|javascript|typescript|flask|django|php|streamlit|app|portfolio|blog/.test(hay) || ["JavaScript", "TypeScript", "HTML", "CSS", "PHP"].includes(repo.language);
  }
  if (category === "Research") {
    return /paper|irjet|stl|orthographic|cad|drafting|knowledge|graph|ner|covid|bits|research/.test(hay);
  }
  return true;
}

function Projects({ topics, repositories, portfolioSyncError, activityStats }) {
  const [activeFilter, setActiveFilter] = useState("All");
  const filteredRepositories = useMemo(
    () => repositories.filter((repo) => matchesCategory(repo, activeFilter)),
    [repositories, activeFilter]
  );
  const totalStars = repositories.reduce((sum, repo) => sum + repo.stars, 0);
  const totalForks = repositories.reduce((sum, repo) => sum + repo.forks, 0);
  const topStarred = [...repositories]
    .sort((a, b) => b.stars - a.stars || b.forks - a.forks)
    .slice(0, 6);
  const recentlyUpdated = [...repositories]
    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
    .slice(0, 8);
  const languageMap = repositories.reduce((acc, repo) => {
    const key = repo.language || "Other";
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});
  const languageBreakdown = Object.entries(languageMap)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 8);
  const maxLanguageCount = languageBreakdown.length > 0 ? languageBreakdown[0][1] : 1;
  const rawTopics = Array.from(
    new Set([
      ...repositories.flatMap((repo) => repo.topics || []),
      ...(topics || [])
    ])
  );
  
  const topicCloud = rawTopics.length > 0 
    ? rawTopics.slice(0, 24).map(topic => ({ 
        label: topic,
        weight: topic.length > 10 ? "md" : "sm",
        tone: ["ember", "teal", "violet", "amber"][Math.floor(Math.random() * 4)],
        tilt: ["left", "right", "flat"][Math.floor(Math.random() * 3)]
      }))
    : CORE_EXPERTISE;
  const activityWindow =
    activityStats?.newestTimestamp && activityStats?.oldestTimestamp
      ? `${new Date(activityStats.newestTimestamp).toLocaleDateString("en-IN")} - ${new Date(
          activityStats.oldestTimestamp
        ).toLocaleDateString("en-IN")}`
      : "Recent public activity window";

  return (
    <div className="min-h-screen relative bg-[#F9F8F6] dark:bg-[#161513] transition-colors duration-300">
      <Head>
        <title>Portfolio & Projects — Sughosh Dixit</title>
        <meta
          name="description"
          content="GitHub-backed portfolio of projects by Sughosh Dixit across data science, AI, engineering, and research."
        />
        <link rel="canonical" href={`${SITE_URL}/projects`} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={`${SITE_URL}/projects`} />
        <meta property="og:title" content="Portfolio & Projects — Sughosh Dixit" />
        <meta property="og:description" content="GitHub-backed portfolio of projects by Sughosh Dixit across data science, AI, engineering, and research." />
        <meta property="og:image" content={siteOgImageUrl()} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Portfolio & Projects — Sughosh Dixit" />
        <meta name="twitter:description" content="GitHub-backed portfolio of projects by Sughosh Dixit across data science, AI, engineering, and research." />
        <meta name="twitter:image" content={siteOgImageUrl()} />
      </Head>

      <Navbar topics={topics} />

      <main className="pt-32 pb-20">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          
          {/* Header */}
          <div className="text-center mb-20">
            <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full bg-[#C74634]/10 border border-[#C74634]/20 text-[#C74634] mb-6">
              <FaLaptopCode className="text-lg" />
              <span className="text-sm font-semibold tracking-wide uppercase">Portfolio</span>
            </div>
            <h1 className="text-5xl md:text-6xl font-bold text-[#161513] dark:text-[#F5F4F2] mb-6 tracking-tight" style={CHARTER}>
              Projects, synced from GitHub.
            </h1>
            <p className="text-lg md:text-xl text-[#6E6B68] dark:text-[#B8B4B0] max-w-3xl mx-auto leading-relaxed">
              This page automatically pulls every public repository from{" "}
              <a
                href={`https://github.com/${GITHUB_USERNAME}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#C74634] hover:text-[#A73A2C] font-semibold"
              >
                @{GITHUB_USERNAME}
              </a>
              , so new work shows up here without manual updates.
            </p>
          </div>

          {/* Portfolio Stats */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-10">
            <div className="rounded-2xl bg-white dark:bg-[#2C2A27] border border-[#E0DDD9] dark:border-[#3D3A36] p-5">
              <p className="text-xs uppercase tracking-[0.15em] text-[#8f846f] dark:text-[#9f988d]">Repositories</p>
              <p className="text-3xl font-bold text-[#161513] dark:text-[#F5F4F2] mt-2">{repositories.length}</p>
            </div>
            <div className="rounded-2xl bg-white dark:bg-[#2C2A27] border border-[#E0DDD9] dark:border-[#3D3A36] p-5">
              <p className="text-xs uppercase tracking-[0.15em] text-[#8f846f] dark:text-[#9f988d]">Total Stars</p>
              <p className="text-3xl font-bold text-[#161513] dark:text-[#F5F4F2] mt-2">{totalStars}</p>
            </div>
            <div className="rounded-2xl bg-white dark:bg-[#2C2A27] border border-[#E0DDD9] dark:border-[#3D3A36] p-5">
              <p className="text-xs uppercase tracking-[0.15em] text-[#8f846f] dark:text-[#9f988d]">Total Forks</p>
              <p className="text-3xl font-bold text-[#161513] dark:text-[#F5F4F2] mt-2">{totalForks}</p>
            </div>
            <div className="rounded-2xl bg-white dark:bg-[#2C2A27] border border-[#E0DDD9] dark:border-[#3D3A36] p-5">
              <p className="text-xs uppercase tracking-[0.15em] text-[#8f846f] dark:text-[#9f988d]">Push Events</p>
              <p className="text-3xl font-bold text-[#161513] dark:text-[#F5F4F2] mt-2">{activityStats?.pushEvents || 0}</p>
            </div>
            <div className="rounded-2xl bg-white dark:bg-[#2C2A27] border border-[#E0DDD9] dark:border-[#3D3A36] p-5">
              <p className="text-xs uppercase tracking-[0.15em] text-[#8f846f] dark:text-[#9f988d]">Commits in Pushes</p>
              <p className="text-3xl font-bold text-[#161513] dark:text-[#F5F4F2] mt-2">{activityStats?.commitCount || 0}</p>
              <p className="text-[10px] mt-1 text-[#8f846f] dark:text-[#9f988d]">{activityWindow}</p>
            </div>
          </div>

          {portfolioSyncError && (
            <div className="mb-8 rounded-2xl border border-[#E9C5BF] bg-[#FFF3F1] text-[#8B2F24] p-4">
              Unable to sync latest repositories from GitHub right now ({portfolioSyncError}). Showing last successful cached build data.
            </div>
          )}

          {/* GitHub Widgets */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-10">
            <section className="xl:col-span-2 rounded-3xl bg-white dark:bg-[#2C2A27] border border-[#E0DDD9] dark:border-[#3D3A36] p-6">
              <div className="flex items-center gap-2 mb-4">
                <FiTrendingUp className="text-[#C74634]" />
                <h2 className="text-2xl font-bold text-[#161513] dark:text-[#F5F4F2]" style={CHARTER}>
                  Top starred repositories
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {topStarred.map((repo) => (
                  <a
                    key={repo.id}
                    href={repo.htmlUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-xl border border-[#E0DDD9] dark:border-[#3D3A36] px-4 py-3 hover:border-[#C74634]/50 transition-colors"
                  >
                    <p className="font-semibold text-[#161513] dark:text-[#F5F4F2]">{repo.name}</p>
                    <p className="text-xs text-[#7f735f] dark:text-[#9f988d] mt-1 line-clamp-2">{repo.summary}</p>
                    <div className="mt-2 flex items-center gap-3 text-xs text-[#6E6B68] dark:text-[#B8B4B0]">
                      <span className="inline-flex items-center gap-1"><FiStar /> {repo.stars}</span>
                      <span className="inline-flex items-center gap-1"><FiGitBranch /> {repo.forks}</span>
                    </div>
                  </a>
                ))}
              </div>
            </section>

            <section className="rounded-3xl bg-white dark:bg-[#2C2A27] border border-[#E0DDD9] dark:border-[#3D3A36] p-6">
              <div className="flex items-center gap-2 mb-4">
                <FiZap className="text-[#C74634]" />
                <h3 className="text-xl font-bold text-[#161513] dark:text-[#F5F4F2]" style={CHARTER}>
                  Language mix
                </h3>
              </div>
              <div className="space-y-3">
                {languageBreakdown.map(([language, count]) => (
                  <div key={language}>
                    <div className="flex items-center justify-between text-xs mb-1 text-[#6E6B68] dark:text-[#B8B4B0]">
                      <span>{language}</span>
                      <span>{count}</span>
                    </div>
                    <div className="h-2 rounded-full bg-[#EFE8DC] dark:bg-[#3D3A36] overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-[#C74634] to-[#E8572A]"
                        style={{ width: `${Math.max(8, (count / maxLanguageCount) * 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-10">
            <section className="rounded-3xl bg-white dark:bg-[#2C2A27] border border-[#E0DDD9] dark:border-[#3D3A36] p-6">
              <h3 className="text-xl font-bold text-[#161513] dark:text-[#F5F4F2] mb-4" style={CHARTER}>
                Recently updated
              </h3>
              <div className="space-y-2">
                {recentlyUpdated.map((repo) => (
                  <a
                    key={repo.id}
                    href={repo.htmlUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between rounded-lg px-3 py-2 hover:bg-[#F6F2EC] dark:hover:bg-[#201E1C] transition-colors"
                  >
                    <span className="text-sm text-[#161513] dark:text-[#F5F4F2]">{repo.name}</span>
                    <span className="text-xs text-[#7f735f] dark:text-[#9f988d]">{new Date(repo.updatedAt).toLocaleDateString("en-IN")}</span>
                  </a>
                ))}
              </div>
            </section>

            <TopicWordCloud 
              words={topicCloud}
              title="Project Ecosystem"
              subtitle="The technologies, domains, and methods underlying these repositories."
              className="lg:col-span-1"
            />
          </div>

          <div className="mb-10 rounded-3xl bg-white dark:bg-[#2C2A27] border border-[#E0DDD9] dark:border-[#3D3A36] p-6">
            <h2 className="text-2xl font-bold text-[#161513] dark:text-[#F5F4F2] mb-4" style={CHARTER}>
              Highlights from LinkedIn profile
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {LINKEDIN_ACHIEVEMENTS.map((item) => (
                <p
                  key={item}
                  className="text-sm rounded-xl border border-[#E0DDD9] dark:border-[#3D3A36] bg-[#FAF8F6] dark:bg-[#201E1C] px-4 py-3 text-[#4f4636] dark:text-[#D6D1CA]"
                >
                  {item}
                </p>
              ))}
            </div>
          </div>

          {/* Project Filtering */}
          <div className="flex flex-wrap justify-center gap-4 mb-16">
            {['All', 'Data Science', 'AI/ML', 'Web Dev', 'Research'].map((filter) => {
              const isActive = activeFilter === filter;
              return (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setActiveFilter(filter)}
                  className={`px-6 py-2 rounded-full text-sm font-medium transition-all duration-300 border ${
                    isActive
                      ? "border-[#C74634] bg-[#C74634] text-white shadow-md"
                      : "border-[#E0DDD9] dark:border-[#3D3A36] bg-white dark:bg-[#2C2A27] text-[#6E6B68] dark:text-[#B8B4B0] hover:border-[#C74634] hover:text-[#C74634]"
                  }`}
                >
                  {filter}
                </button>
              );
            })}
          </div>

          {/* Featured Projects Section */}
          <div className="mb-24">
            <div className="flex items-center gap-4 mb-8">
              <h2 className="text-3xl font-bold text-[#161513] dark:text-[#F5F4F2]" style={CHARTER}>
                Featured High-Impact Work
              </h2>
              <div className="h-px flex-1 bg-gradient-to-r from-[#C74634]/30 to-transparent" />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Featured Card 1: ML4AML */}
              <div className="group relative rounded-[2rem] bg-white dark:bg-[#1C1B19] border border-[#E0DDD9] dark:border-[#3D3A36] p-8 overflow-hidden hover:shadow-2xl transition-all duration-500">
                <div className="absolute top-0 right-0 w-32 h-32 bg-[#C74634]/5 rounded-bl-[100px] group-hover:bg-[#C74634]/10 transition-colors" />
                <div className="relative z-10">
                  <span className="px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-[#C74634] bg-[#C74634]/10 rounded-full mb-4 inline-block">Enterprise AI · Senior DS</span>
                  <h3 className="text-3xl font-bold mb-4 dark:text-white" style={CHARTER}>ML4AML Engine</h3>
                  <p className="text-[#6E6B68] dark:text-[#B8B4B0] leading-relaxed mb-6">
                    Leading product ML development for Oracle&apos;s Anti-Money Laundering engine in Financial Crimes &amp; Compliance Management. Implementing robust statistical models and scalable ML pipelines to detect complex financial crime patterns.
                  </p>
                  <div className="flex flex-wrap gap-2 mb-8">
                    {['Python', 'PyTorch', 'Robust Stats', 'Oracle Cloud'].map(tag => (
                      <span key={tag} className="text-[11px] px-2 py-1 bg-[#F5F2ED] dark:bg-[#2C2A27] rounded text-[#8F846F]">{tag}</span>
                    ))}
                  </div>
                  <div className="flex gap-4">
                    <a href="/blogs/five-years-at-oracle-from-cloud-analyst-to-data-scientist" className="px-5 py-2.5 bg-[#161513] dark:bg-white text-white dark:text-[#161513] rounded-xl text-sm font-bold hover:scale-105 transition-transform">Read Oracle Journey</a>
                  </div>
                </div>
              </div>

              {/* Featured Card 2: Anything App (Kuchh Bhii App) */}
              <div className="group relative rounded-[2rem] bg-gradient-to-br from-[#FDFCFB] to-[#F5F2EE] dark:from-[#2C2A27] dark:to-[#161513] border border-[#E0DDD9] dark:border-[#3D3A36] p-8 overflow-hidden hover:shadow-2xl transition-all duration-500">
                <div className="absolute -bottom-10 -right-10 w-48 h-48 bg-[#C74634]/5 rounded-full blur-3xl group-hover:bg-[#C74634]/10 transition-all" />
                <div className="relative z-10">
                  <span className="px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-[#C74634] bg-[#C74634]/10 rounded-full mb-4 inline-block">Mobile &amp; Firebase MVP</span>
                  <h3 className="text-3xl font-bold mb-4 dark:text-white" style={CHARTER}>Anything App (Kuchh Bhii)</h3>
                  <p className="text-[#6E6B68] dark:text-[#B8B4B0] leading-relaxed mb-6">
                    An Android self-discipline &amp; fitness app reversing the RL reward loop: tracks running/cycling/walking, syncs historical Google Fit &amp; Strava data via Firebase, includes guided calisthenics, and renders shareable workout recap cards.
                  </p>
                  <div className="flex flex-wrap gap-2 mb-8">
                    {['Android', 'Firebase', 'Google Fit', 'Strava Sync'].map(tag => (
                      <span key={tag} className="text-[11px] px-2 py-1 bg-white/50 dark:bg-black/20 rounded text-[#8F846F]">{tag}</span>
                    ))}
                  </div>
                  <div className="flex gap-4">
                    <a href="https://github.com/SughoshDixit" target="_blank" rel="noopener noreferrer" className="px-5 py-2.5 bg-[#C74634] text-white rounded-xl text-sm font-bold hover:scale-105 transition-transform">View on GitHub</a>
                  </div>
                </div>
              </div>

              {/* Featured Card 3: #JustPostIt */}
              <div className="group relative rounded-[2rem] bg-white dark:bg-[#1C1B19] border border-[#E0DDD9] dark:border-[#3D3A36] p-8 overflow-hidden hover:shadow-2xl transition-all duration-500">
                <div className="relative z-10">
                  <span className="px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-[#C74634] bg-[#C74634]/10 rounded-full mb-4 inline-block">Creator Utility</span>
                  <h3 className="text-3xl font-bold mb-4 dark:text-white" style={CHARTER}>#JustPostIt</h3>
                  <p className="text-[#6E6B68] dark:text-[#B8B4B0] leading-relaxed mb-6">
                    A Python &amp; Streamlit utility app that turns raw screenshots into polished social media cards and auto-carousels with 4K upscaling, custom branding, and background presets.
                  </p>
                  <div className="flex flex-wrap gap-2 mb-8">
                    {['Python', 'Streamlit', 'Image Processing', '4K Upscaling'].map(tag => (
                      <span key={tag} className="text-[11px] px-2 py-1 bg-[#F5F2ED] dark:bg-[#2C2A27] rounded text-[#8F846F]">{tag}</span>
                    ))}
                  </div>
                  <div className="flex gap-4">
                    <a href="https://github.com/SughoshDixit/just-post-it" target="_blank" rel="noopener noreferrer" className="px-5 py-2.5 bg-[#161513] dark:bg-white text-white dark:text-[#161513] rounded-xl text-sm font-bold hover:scale-105 transition-transform">View Repository</a>
                  </div>
                </div>
              </div>

              {/* Featured Card 4: SughoshKiShreya */}
              <div className="group relative rounded-[2rem] bg-gradient-to-br from-[#FDFCFB] to-[#F5F2EE] dark:from-[#2C2A27] dark:to-[#161513] border border-[#E0DDD9] dark:border-[#3D3A36] p-8 overflow-hidden hover:shadow-2xl transition-all duration-500">
                <div className="absolute -bottom-10 -right-10 w-48 h-48 bg-[#C74634]/5 rounded-full blur-3xl group-hover:bg-[#C74634]/10 transition-all" />
                <div className="relative z-10">
                  <span className="px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-[#C74634] bg-[#C74634]/10 rounded-full mb-4 inline-block">Personal Project</span>
                  <h3 className="text-3xl font-bold mb-4 dark:text-white" style={CHARTER}>SughoshKiShreya</h3>
                  <p className="text-[#6E6B68] dark:text-[#B8B4B0] leading-relaxed mb-6">
                    A personalized wedding ecosystem integrated with automated guest management, digital itineraries, and live storytelling components. Built with high-performance React patterns.
                  </p>
                  <div className="flex flex-wrap gap-2 mb-8">
                    {['Next.js', 'Framer Motion', 'Prisma', 'PostgreSQL'].map(tag => (
                      <span key={tag} className="text-[11px] px-2 py-1 bg-white/50 dark:bg-black/20 rounded text-[#8F846F]">{tag}</span>
                    ))}
                  </div>
                  <div className="flex gap-4">
                    <a href="https://github.com/SughoshDixit/SughoshKiShreya" target="_blank" rel="noopener noreferrer" className="px-5 py-2.5 bg-[#C74634] text-white rounded-xl text-sm font-bold hover:scale-105 transition-transform">View Source</a>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Projects List Header */}
          <div className="flex items-center gap-4 mb-12">
            <h2 className="text-3xl font-bold text-[#161513] dark:text-[#F5F4F2]" style={CHARTER}>
              All Repositories
            </h2>
            <div className="h-px flex-1 bg-[#E0DDD9] dark:bg-[#3D3A36]" />
            <span className="text-sm text-[#8F846F] dark:text-[#9F988D]">
              {activeFilter === "All" ? `${repositories.length} Total` : `${filteredRepositories.length} of ${repositories.length} Total`}
            </span>
          </div>

          {/* Projects List */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredRepositories.map((repo) => (
              <article
                key={repo.id}
                className="group flex flex-col rounded-3xl bg-white dark:bg-[#2C2A27] border border-[#E0DDD9] dark:border-[#3D3A36] p-6 hover:border-[#C74634] transition-all duration-300 hover:shadow-xl"
              >
                <div className="flex items-start justify-between gap-4 mb-4">
                  <h3 className="text-xl font-bold text-[#161513] dark:text-[#F5F4F2] group-hover:text-[#C74634] transition-colors" style={CHARTER}>
                    {repo.name}
                  </h3>
                  {repo.archived && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#EEE4D5] dark:bg-[#3D3A36] text-[#6E6B68] dark:text-[#B8B4B0] uppercase tracking-wider">
                      Archived
                    </span>
                  )}
                </div>

                <p className="text-sm text-[#6E6B68] dark:text-[#B8B4B0] leading-relaxed line-clamp-3 mb-6 flex-grow">
                  {repo.summary}
                </p>

                <div className="mt-auto space-y-5">
                  <div className="flex flex-wrap gap-2">
                    <span className="px-3 py-1 text-[11px] rounded-full bg-[#F7EFE6] dark:bg-[#3D3A36] text-[#5c5140] dark:text-[#D6D1CA] font-medium">
                      {repo.language}
                    </span>
                    {repo.fork && (
                      <span className="px-3 py-1 text-[11px] rounded-full bg-[#EDF3FF] dark:bg-[#223047] text-[#325D9C] dark:text-[#9AB7E5]">
                        Fork
                      </span>
                    )}
                  </div>

                  <div className="pt-5 border-t border-[#F5F2ED] dark:border-[#3D3A36] flex items-center justify-between">
                    <div className="flex items-center gap-4 text-xs text-[#8F846F] dark:text-[#9F988D]">
                      <span className="inline-flex items-center gap-1.5"><FiStar className="w-3.5 h-3.5" /> {repo.stars}</span>
                      <span className="inline-flex items-center gap-1.5"><FiClock className="w-3.5 h-3.5" /> {new Date(repo.updatedAt).toLocaleDateString("en-IN", { month: 'short', year: 'numeric' })}</span>
                    </div>
                    <div className="flex gap-2">
                      <a
                        href={repo.htmlUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 rounded-lg bg-[#F5F2ED] dark:bg-[#3D3A36] text-[#161513] dark:text-white hover:bg-[#C74634] hover:text-white transition-all"
                        title="View Source"
                      >
                        <FiGithub size={16} />
                      </a>
                      {repo.homepage && (
                        <a
                          href={repo.homepage}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 rounded-lg bg-[#C74634]/10 text-[#C74634] hover:bg-[#C74634] hover:text-white transition-all"
                          title="Live Demo"
                        >
                          <FiExternalLink size={16} />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {/* CTA Section */}
          <div className="mt-32 p-12 text-center rounded-3xl bg-gradient-to-br from-[#161513] to-[#2C2A27] text-white border border-[#3D3A36] relative overflow-hidden shadow-2xl">
            <div className="absolute top-0 right-0 -mt-20 -mr-20 w-64 h-64 bg-[#C74634]/20 rounded-full blur-3xl"></div>
            <div className="relative z-10">
              <h2 className="text-3xl md:text-4xl font-bold mb-6" style={CHARTER}>Have a Data Problem to Solve?</h2>
              <p className="text-lg text-[#B8B4B0] max-w-2xl mx-auto mb-8">
                I'm always open to discussing new challenges, consulting opportunities, or potential collaborations. Let's architect a solution.
              </p>
              <a href="/consulting" className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-white text-[#161513] font-bold text-lg hover:bg-gray-100 hover:scale-105 transition-all">
                Work With Me <FiExternalLink />
              </a>
            </div>
          </div>

        </div>
      </main>

      <Footer />
    </div>
  );
}

export default Projects;
