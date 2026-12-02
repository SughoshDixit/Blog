import { MDXRemote } from "next-mdx-remote";
import { BsThreeDots } from "react-icons/bs";
import Toc from "./Toc";
import { useEffect, useState, useRef, useMemo } from "react";
import Link from "next/link";
import CopyCodeButton from "./CopyCodeButton";
import ShareSection from "./ShareSection";
import AuthorBio from "./AuthorBio";
import KeyboardShortcuts from "./KeyboardShortcuts";
import ReadingTimeRemaining from "./ReadingTimeRemaining";
import Tldr from "./Tldr";
import HypergeomCalculator from "./HypergeomCalculator";
import PercentileThresholdTuner from "./PercentileThresholdTuner";
import { FiBookmark, FiShare2, FiArrowRight, FiChevronLeft, FiChevronRight, FiZoomIn, FiZoomOut, FiX } from "react-icons/fi";
import { generateSlug, sortByDateDesc } from "../Lib/utils";
import { isProminentShelf, isUnlisted } from "../Lib/postVisibility";
import FootballStatsChart from "./FootballStatsChart";
import ComparisonChart from "./ComparisonChart";
import AdUnit from "./AdUnit";
import RecentlyViewed from "./RecentlyViewed";
import ReadingStreak from "./ReadingStreak";
import QuoteSharePopover from "./QuoteSharePopover";
import ReaderDock from "./ReaderDock";

const LOTTIE_ANIMATIONS = {
  boxplotIntro: "https://assets10.lottiefiles.com/packages/lf20_tutvdkg0.json",
  analyticsPulse: "https://assets7.lottiefiles.com/packages/lf20_t9gkkhz4.json",
  adjustedGuard: "/lottie/adjusted_guard.json",
  skewTuning: "/lottie/skew_tuning.json",
  densityRadar: "/lottie/density_radar.json",
  classicalVsRobust: "/lottie/classical_vs_robust.json",
  breakdownFortress: "/lottie/breakdown_fortress.json",
  robustWorkflow: "/lottie/robust_workflow.json"
};

function MobileToc({ headings }) {
  const [isOpen, setIsOpen] = useState(false);
  
  return (
    <div className="lg:hidden mb-6 border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between px-4 py-3 bg-gray-50 dark:bg-gray-800/50 text-sm font-medium text-gray-700 dark:text-gray-300"
      >
        <span>📑 Table of Contents</span>
        <span className={`transform transition-transform ${isOpen ? 'rotate-180' : ''}`}>▾</span>
      </button>
      {isOpen && (
        <nav className="px-4 py-3 max-h-60 overflow-y-auto">
          <ul className="space-y-2">
            {headings.map((h, i) => (
              <li key={i} style={{ paddingLeft: `${(h.level - 2) * 12}px` }}>
                <a
                  href={`#${h.id}`}
                  onClick={() => setIsOpen(false)}
                  className="text-sm text-gray-600 dark:text-gray-400 hover:text-[#C74634] dark:hover:text-[#26c281] transition-colors block py-0.5"
                >
                  {h.text}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </div>
  );
}

function ToggleView({ children, labels }) {
  const [activeTab, setActiveTab] = useState(0); // 0 = First view, 1 = Second view
  const defaultLabels = ["💡 Layman Version", "🔬 Technical Version"];
  const tabs = Array.isArray(labels) ? labels : defaultLabels;
  const childrenArray = Array.isArray(children) ? children : [children];
  
  return (
    <div className="border border-gray-200 dark:border-gray-700 rounded-2xl overflow-hidden my-8 shadow-sm">
      <div className="flex bg-gray-50 dark:bg-gray-800/50 p-2 gap-2 border-b border-gray-200 dark:border-gray-700">
        {tabs.map((tab, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => setActiveTab(idx)}
            className={`flex-1 text-center py-2.5 px-4 rounded-xl text-sm font-medium transition-all ${
              activeTab === idx
                ? "bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm ring-1 ring-black/5"
                : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100/50 dark:hover:bg-gray-800/50"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>
      <div className="p-6 bg-white dark:bg-gray-900">
        {childrenArray[activeTab] || childrenArray[0]}
      </div>
    </div>
  );
}

function BlogInner({ data, content, headings, readTime, allBlogs, postId }) {
  const [selectedImage, setSelectedImage] = useState(null);
  const [modalImages, setModalImages] = useState([]);
  const [modalIndex, setModalIndex] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  const [finishBy, setFinishBy] = useState("");
  const [isMobile, setIsMobile] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const articleRef = useRef(null);

  useEffect(() => {
    const minsMatch = String(readTime || "").match(/(\d+)\s*min/);
    const mins = minsMatch ? parseInt(minsMatch[1], 10) : 0;
    if (mins > 0) {
      const eta = new Date(Date.now() + mins * 60 * 1000);
      setFinishBy(eta.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }));
    }
  }, [readTime]);

  const dayMatch = data?.Title?.match(/day[\s\-:]*([0-9]+)/i);
  const currentDay = dayMatch ? Number(dayMatch[1]) : null;
  const isDataSciencePost = data?.Topic === "Data Science" && currentDay;

  const publishedPosts = useMemo(
    () =>
      (allBlogs || [])
        .filter((blog) => blog?.data?.isPublished && !isUnlisted(blog))
        .sort(sortByDateDesc),
    [allBlogs]
  );

  const currentIndex = useMemo(
    () => publishedPosts.findIndex((post) => generateSlug(post?.data?.Title) === postId),
    [publishedPosts, postId]
  );
  const nextPost = currentIndex >= 0 && currentIndex < publishedPosts.length - 1 ? publishedPosts[currentIndex + 1] : null;
  const nextPostSlug = nextPost ? generateSlug(nextPost?.data?.Title) : null;

  useEffect(() => {
    // Check if mobile viewport
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Scroll-based fade-in animations
  useEffect(() => {
    const observerOptions = {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('fade-in-up');
          observer.unobserve(entry.target);
        }
      });
    }, observerOptions);

    // Observe article content sections
    if (articleRef.current) {
      const sections = articleRef.current.querySelectorAll('p, h2, h3, h4, img, pre, blockquote');
      sections.forEach(section => {
        observer.observe(section);
      });
    }

    return () => {
      if (articleRef.current) {
        const sections = articleRef.current.querySelectorAll('p, h2, h3, h4, img, pre, blockquote');
        sections.forEach(section => {
          observer.unobserve(section);
        });
      }
    };
  }, [content]);

  useEffect(() => {
    if (typeof window === "undefined" || !postId) return;
    const bookmarks = JSON.parse(localStorage.getItem("bookmarks") || "[]");
    setIsBookmarked(bookmarks.some((b) => b.id === postId));
  }, [postId]);

  const toggleBookmark = () => {
    if (typeof window === "undefined" || !postId) return;
    const bookmarks = JSON.parse(localStorage.getItem("bookmarks") || "[]");
    if (isBookmarked) {
      const updated = bookmarks.filter((b) => b.id !== postId);
      localStorage.setItem("bookmarks", JSON.stringify(updated));
      setIsBookmarked(false);
    } else {
      const bookmark = {
        id: postId,
        title: data?.Title,
        data,
        savedAt: new Date().toISOString(),
      };
      localStorage.setItem("bookmarks", JSON.stringify([...bookmarks, bookmark]));
      setIsBookmarked(true);
    }
    window.dispatchEvent(new CustomEvent("bookmarksUpdated"));
  };

  const shareCurrentPost = async () => {
    if (typeof window === "undefined") return;
    const url = window.location.href;
    const title = data?.Title || "Blog post";
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(url);
      }
    } catch (error) {
      // no-op on cancelled share
    }
  };

  const LottiePlayer = ({ animation, height = 220, width = 220, loop = true, caption, className, style }) => {
    const containerRef = useRef(null);

    useEffect(() => {
      let instance;

      const load = async () => {
        if (!animation || !LOTTIE_ANIMATIONS[animation]) {
          if (process.env.NODE_ENV !== "production") {
            console.warn(`Unknown Lottie animation key: ${animation}`);
          }
          return;
        }

        try {
          const { default: lottie } = await import("lottie-web");
          if (!containerRef.current) return;

          containerRef.current.innerHTML = "";

          const animationSource = LOTTIE_ANIMATIONS[animation];
          const isLocalAsset =
            typeof animationSource === "string" && animationSource.startsWith("/lottie/");

          let animationConfig = {
            container: containerRef.current,
            renderer: "svg",
            loop,
            autoplay: true
          };

          if (isLocalAsset) {
            const response = await fetch(animationSource);
            if (!response.ok) {
              throw new Error(
                `Failed to fetch local Lottie asset (${animationSource}): ${response.status}`
              );
            }
            const animationData = await response.json();

            if (!animationData || typeof animationData !== "object") {
              throw new Error(`Invalid animation data received for ${animation}`);
            }

            animationConfig = { ...animationConfig, animationData };
          } else {
            animationConfig = { ...animationConfig, path: animationSource };
          }

          instance = lottie.loadAnimation(animationConfig);
        } catch (error) {
          console.error(`Failed to load Lottie animation ${animation}:`, error);
        }
      };

      load();

      return () => {
        instance?.destroy();
      };
    }, [animation, loop]);

    const parsedHeight = typeof height === "string" ? parseInt(height, 10) || 220 : height;
    const parsedWidth = typeof width === "string" ? parseInt(width, 10) || 220 : width;

    return (
      <div className="my-10 text-center">
        <div
          ref={containerRef}
          className={className}
          style={{
            margin: "0 auto",
            height: parsedHeight,
            width: "100%",
            maxWidth: parsedWidth,
            ...style
          }}
        />
        {caption && (
          <p className="mt-3 text-sm sm:text-base text-gray-600 dark:text-gray-300 italic">
            {caption}
          </p>
        )}
      </div>
    );
  };

  const openModal = (src, alt) => {
    const collected = [];
    if (data?.HeaderImage) {
      collected.push({ src: data.HeaderImage, alt: "Article Header Image" });
    }
    if (articleRef.current) {
      const imgs = Array.from(articleRef.current.querySelectorAll("img"));
      for (const img of imgs) {
        const imgSrc = img.getAttribute("src") || img.src;
        if (imgSrc && !collected.some((c) => c.src === imgSrc)) {
          collected.push({ src: imgSrc, alt: img.getAttribute("alt") || "" });
        }
      }
    }
    if (!collected.some((c) => c.src === src)) {
      collected.push({ src, alt: alt || "" });
    }
    const idx = Math.max(0, collected.findIndex((c) => c.src === src));
    setModalImages(collected);
    setModalIndex(idx);
    setIsZoomed(false);
    setSelectedImage(collected[idx] || { src, alt });
  };

  const closeModal = () => {
    setSelectedImage(null);
    setIsZoomed(false);
  };

  const stepModal = (delta) => {
    if (modalImages.length <= 1) return;
    const nextIdx = (modalIndex + delta + modalImages.length) % modalImages.length;
    setModalIndex(nextIdx);
    setIsZoomed(false);
    setSelectedImage(modalImages[nextIdx]);
  };

  // Lightbox keyboard navigation (Escape, Left/Right arrows)
  useEffect(() => {
    const handleKey = (e) => {
      if (!selectedImage) return;
      if (e.key === "Escape") closeModal();
      if (e.key === "ArrowRight") stepModal(1);
      if (e.key === "ArrowLeft") stepModal(-1);
    };

    if (selectedImage) {
      document.addEventListener("keydown", handleKey);
      document.body.style.overflow = "hidden";
    }

    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "unset";
    };
  }, [selectedImage, modalIndex, modalImages]);

  const mdxComponents = {
    ToggleView: (props) => <ToggleView {...props} />,
    Lottie: (props) => <LottiePlayer {...props} />,
    HypergeomCalculator: (props) => <HypergeomCalculator {...props} />,
    PercentileThresholdTuner: (props) => <PercentileThresholdTuner {...props} />,
    FootballStatsChart: (props) => <FootballStatsChart {...props} />,
    ComparisonChart: (props) => <ComparisonChart {...props} />,
    h2: (props) => {
      const { id, children, ...rest } = props;
      const headingText = typeof children === 'string' ? children : children?.props?.children || '';
      return (
        <h2 id={id} className="group relative" {...rest}>
          {children}
          {id && <ShareSection headingId={id} headingText={headingText} />}
        </h2>
      );
    },
    h3: (props) => {
      const { id, children, ...rest } = props;
      const headingText = typeof children === 'string' ? children : children?.props?.children || '';
      return (
        <h3 id={id} className="group relative" {...rest}>
          {children}
          {id && <ShareSection headingId={id} headingText={headingText} />}
        </h3>
      );
    },
    code: (props) => {
      // Handle inline code (not code blocks)
      const { className, children, ...rest } = props;
      const isInline = !className || !className.includes('language-');
      
      if (isInline) {
        return <code className="px-1.5 py-0.5 bg-gray-100 dark:bg-gray-800 rounded text-sm" {...rest}>{children}</code>;
      }
      
      // For code blocks, return as-is (handled by pre component)
      return <code className={className} {...rest}>{children}</code>;
    },
    img: (props) => {
      const isHeaderImage = props.src && props.src.includes('skewness_kurtosis_concept');
      
      return (
        <figure className={`my-6 flex flex-col items-center ${isHeaderImage ? 'bg-gray-50 dark:bg-gray-900 p-4 rounded-lg' : ''}`}>
          <img
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            crossOrigin="anonymous"
            className={`rounded-md skeleton ${isHeaderImage ? 'w-full max-w-5xl' : 'max-w-full'} h-auto cursor-zoom-in hover:opacity-90 transition-opacity`}
            style={{
              maxWidth: '100%',
              height: 'auto',
              display: 'block',
              visibility: 'visible',
              opacity: 0,
              objectFit: 'contain',
              width: isHeaderImage ? '100%' : 'auto',
              backgroundColor: 'transparent',
              imageRendering: 'auto'
            }}
            onClick={() => openModal(props.src, props.alt)}
            onError={(e) => {
              console.error(`Image failed to load: ${props.src}`, props.alt);
              // Show error indicator but keep image visible
              e.target.style.border = '2px dashed #d1d5db';
              e.target.style.padding = '1rem';
              e.target.style.minHeight = '100px';
              e.target.alt = `Failed to load: ${props.alt || props.src}`;
              // Add error overlay
              const parent = e.target.parentElement;
              if (parent && !parent.querySelector('.image-load-error')) {
                const errorOverlay = document.createElement('div');
                errorOverlay.className = 'image-load-error absolute inset-0 flex items-center justify-center bg-gray-100 dark:bg-gray-800 bg-opacity-75 rounded-md';
                errorOverlay.innerHTML = `<span class="text-xs text-gray-500 dark:text-gray-400">Image not found</span>`;
                parent.style.position = 'relative';
                parent.appendChild(errorOverlay);
              }
            }}
            onLoad={(e) => {
              // Remove error indicators on successful load
              const parent = e.target.parentElement;
              const errorOverlay = parent?.querySelector('.image-load-error');
              if (errorOverlay) {
                errorOverlay.remove();
              }
              e.target.style.border = 'none';
              e.target.style.padding = '0';
              // Add loaded class for blur-up effect
              e.target.classList.add('loaded');
              e.target.style.opacity = '1';
              e.target.style.filter = 'blur(0)';
              e.target.classList.remove("skeleton");
            }}
            {...props}
          />
          {props.alt ? (
            <figcaption className="mt-2 text-xs sm:text-sm italic text-gray-500 dark:text-gray-400 text-center max-w-2xl">
              {props.alt}
            </figcaption>
          ) : null}
        </figure>
      );
    },
    pre: (props) => {
      const { children, ...rest } = props;
      
      // Extract code string from children
      let codeString = '';
      if (children) {
        if (typeof children === 'string') {
          codeString = children;
        } else if (children.props) {
          // Handle code element inside pre
          if (children.props.children) {
            if (typeof children.props.children === 'string') {
              codeString = children.props.children;
            } else if (Array.isArray(children.props.children)) {
              codeString = children.props.children
                .map(c => typeof c === 'string' ? c : (c?.props?.children || ''))
                .join('');
            }
          } else {
            codeString = String(children.props.children || '');
          }
        } else if (Array.isArray(children)) {
          codeString = children
            .map(c => typeof c === 'string' ? c : (c?.props?.children || ''))
            .join('');
        }
      }
      
      const numLines = (codeString.match(/\n/g) || []).length + 1;
      const isLong = numLines > 8 || (codeString && codeString.length > 400);
      if (!isLong) {
        // Small snippets: show expanded by default (non-collapsible)
        return (
          <div className="relative overflow-x-auto my-6 group" style={{ maxWidth: '100%' }}>
            {codeString && <CopyCodeButton code={codeString} />}
            <pre className="overflow-x-auto p-4 bg-gray-100 dark:bg-gray-800 rounded-lg text-sm whitespace-pre" style={{ maxWidth: '100%' }} {...rest}>
              {children}
            </pre>
          </div>
        );
      }
      // Long snippets: collapsed by default
      return (
        <details className="my-6 group" data-code="true">
          <summary className="cursor-pointer select-none text-sm sm:text-base font-medium text-gray-700 dark:text-gray-200 bg-gray-50 dark:bg-gray-800/60 border border-gray-200 dark:border-gray-700 rounded-md px-3 py-2 flex items-center justify-between">
            <span>Show code ({numLines} lines)</span>
            <svg className="w-4 h-4 text-gray-500 transition-transform group-open:rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
            </svg>
          </summary>
          <div className="relative overflow-x-auto mt-3 group" style={{ maxWidth: '100%' }}>
            {codeString && <CopyCodeButton code={codeString} />}
            <pre className="overflow-x-auto p-4 bg-gray-100 dark:bg-gray-800 rounded-lg text-sm whitespace-pre" style={{ maxWidth: '100%' }} {...rest}>
              {children}
            </pre>
          </div>
        </details>
      );
    },
    table: (props) => (
      <div className="overflow-x-auto my-7 rounded-2xl border border-[#E0DDD9] dark:border-[#3D3A36] bg-white dark:bg-[#2C2A27] shadow-sm" style={{ maxWidth: '100%' }}>
        <table className="min-w-full border-collapse text-sm sm:text-base m-0" {...props} />
      </div>
    ),
    thead: (props) => (
      <thead className="bg-[#FAF8F6] dark:bg-[#201E1C] border-b border-[#E0DDD9] dark:border-[#3D3A36]" {...props} />
    ),
    tbody: (props) => (
      <tbody className="divide-y divide-[#E0DDD9]/70 dark:divide-[#3D3A36]/70" {...props} />
    ),
    tr: (props) => (
      <tr className="hover:bg-[#FAF8F6]/60 dark:hover:bg-[#201E1C]/40 transition-colors" {...props} />
    ),
    th: (props) => {
      const { children, ...rest } = props;
      const isNumeric = typeof children === 'string' && /^[≈<>−+\d\s\.]+$/.test(String(children).trim());
      const alignClass = isNumeric ? 'text-center' : 'text-left';
      return (
        <th className={`px-4 py-3 ${alignClass} font-semibold text-xs sm:text-sm uppercase tracking-wider text-[#161513] dark:text-[#F5F4F2]`} {...rest}>
          {children}
        </th>
      );
    },
    td: (props) => {
      const { children, ...rest } = props;
      const isNumeric = typeof children === 'string' && /^[≈<>−+\d\s\.]+$/.test(String(children).trim());
      const alignClass = isNumeric ? 'text-center' : 'text-left';
      return (
        <td className={`px-4 py-3 ${alignClass} align-top text-[#352f25] dark:text-[#EAE5DF] leading-relaxed`} {...rest}>
          {children}
        </td>
      );
    },
  };
  const isOffShelf = data && !isProminentShelf({ data });

  return (
    <div className="max-w-4xl mx-auto w-full pb-8 md:pb-0" style={{ overflowX: "clip" }}>
      {isOffShelf && (
        <p className="mb-8 text-sm text-[#5e5645] dark:text-[#B8B4B0] border border-[#E0DDD9] dark:border-[#3D3A36] rounded-xl px-4 py-3 bg-[#faf8f6] dark:bg-[#2C2A27]">
          This piece is in the{" "}
          <Link href="/archive" className="text-[#C74634] dark:text-[#E8572A] font-medium hover:underline">
            archive
          </Link>{" "}
          (off the main shelf). It stays on the site and can be shared by link.
        </p>
      )}
      {/* Medium-style article header */}
      <div className="mb-8 mt-6">
        {/* Breadcrumbs */}
        <nav className="flex text-xs text-[#6E6B68] dark:text-[#B8B4B0] mb-8" aria-label="Breadcrumb">
          <ol className="inline-flex items-center space-x-1 md:space-x-3">
            <li className="inline-flex items-center">
              <Link href="/">
                <a className="inline-flex items-center hover:text-[#C74634] dark:hover:text-[#E8572A] transition-colors">
                  <svg className="w-3 h-3 mr-1.5" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z"></path></svg>
                  Home
                </a>
              </Link>
            </li>
            {data?.Topic && (
              <li>
                <div className="flex items-center">
                  <svg className="w-4 h-4 text-gray-400" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd"></path></svg>
                  <Link href={`/topic/${data.Topic}`}>
                    <a className="ml-1 md:ml-2 hover:text-[#C74634] dark:hover:text-[#E8572A] transition-colors">{data.Topic}</a>
                  </Link>
                </div>
              </li>
            )}
            <li aria-current="page">
              <div className="flex items-center">
                <svg className="w-4 h-4 text-gray-400" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd"></path></svg>
                <span className="ml-1 md:ml-2 text-gray-400 dark:text-gray-500 truncate max-w-[150px] sm:max-w-xs">{data.Title}</span>
              </div>
            </li>
          </ol>
        </nav>
        
        <div className="flex items-center space-x-4 mb-6">
          <img 
            src="/about.jpeg" 
            alt="Sughosh Dixit" 
            className="w-10 h-10 sm:w-12 sm:h-12 rounded-full"
          />
          <div>
            <div className="text-sm font-medium text-gray-900 dark:text-white">{data.Author}</div>
            <div className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 flex flex-wrap items-center gap-x-2 gap-y-1">
              <span>{data.Date}</span>
              <span>•</span>
              <span>{readTime}</span>
              {finishBy && (
                <>
                  <span>•</span>
                  <span className="text-[#C74634] dark:text-[#E8572A] font-medium">Finish by ~{finishBy}</span>
                </>
              )}
              {data.UpdatedDate && (
                <span className="ml-1 px-2 py-0.5 rounded-full text-[11px] bg-[#FAF8F6] dark:bg-[#2C2A27] border border-[#E0DDD9] dark:border-[#3D3A36]">
                  Updated {data.UpdatedDate}
                </span>
              )}
            </div>
          </div>
        </div>
        {data.ContextNote && (
          <div className="mb-5 px-4 py-3 rounded-xl border border-[#E0DDD9] dark:border-[#3D3A36] bg-[#FAF8F6] dark:bg-[#2C2A27] text-xs sm:text-sm text-[#5e5645] dark:text-[#B8B4B0]">
            {data.ContextNote}
          </div>
        )}
        
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-4 leading-tight" style={{fontFamily: 'Charter, Georgia, serif'}}>
          {data.Title}
        </h1>
        
        <div className="flex flex-wrap gap-2 mb-8">
          {(data?.Tags || "").split(" ").filter(Boolean).map((tag) => (
            <span
              key={tag}
              className="article-tag text-xs sm:text-sm"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>

      {/* Medium-style article image */}
      {data.HeaderImage && (
        <div className="mb-8 rounded-lg overflow-hidden bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 header-image-container" style={{ 
          minHeight: '200px',
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <img
            className="w-full h-auto object-contain"
            src={data.HeaderImage}
            alt="Article Header Image"
            loading="eager"
            style={{ 
              maxHeight: '500px',
              cursor: 'pointer',
              display: 'block',
              visibility: 'visible',
              opacity: 1,
              width: '100%',
              height: 'auto',
              padding: '1rem'
            }}
            onError={(e) => {
              console.error(`Header image failed to load: ${data.HeaderImage}`);
              // Show error state without hiding container
              const parent = e.target.parentElement;
              e.target.style.display = 'none';
              if (parent && !parent.querySelector('.image-error')) {
                const errorDiv = document.createElement('div');
                errorDiv.className = 'image-error text-center p-8';
                errorDiv.style.cssText = 'color: #6b7280; background-color: #f9fafb; border: 2px dashed #d1d5db; border-radius: 0.5rem; width: 100%;';
                errorDiv.innerHTML = `
                  <div>
                    <p class="font-semibold mb-2" style="color: #374151;">Image not found</p>
                    <p class="text-sm mb-2">
                      <code style="background-color: #e5e7eb; padding: 0.25rem 0.5rem; border-radius: 0.25rem; color: #1f2937;">${data.HeaderImage.split('/').pop()}</code>
                    </p>
                    <p class="text-xs" style="color: #9ca3af;">Please ensure the image exists in the public directory.</p>
                  </div>
                `;
                parent.appendChild(errorDiv);
              }
            }}
            onLoad={(e) => {
              // Remove any error messages if image loads successfully
              const parent = e.target.parentElement;
              const errorDiv = parent?.querySelector('.image-error');
              if (errorDiv) {
                errorDiv.remove();
              }
              // Ensure image is visible
              e.target.style.display = 'block';
              e.target.style.visibility = 'visible';
              e.target.style.opacity = '1';
            }}
            onClick={() => openModal(data.HeaderImage, "Article Header Image")}
          />
        </div>
      )}

      {/* TL;DR — skip auto summary if the essay already opens with its own TL;DR heading */}
      {!(headings || []).some((h) => /^tl\s*[;:]?\s*dr$/i.test((h?.text || "").trim())) && (
        <Tldr title={data.Title} abstract={data.Abstract} headings={headings} />
      )}

      {/* Mobile TOC — visible on small screens only */}
      {headings && headings.length > 0 && (
        <MobileToc headings={headings} />
      )}

      {/* Medium-style article content with TOC */}
      <div className="flex gap-8 w-full">
        {/* Main content */}
        <div className="flex-1 article-content manuscript-post min-w-0 w-full">
          <article 
            ref={articleRef}
            className="prose prose-sm sm:prose-lg max-w-none break-words overflow-x-hidden"
          >
            <MDXRemote {...content} components={mdxComponents} />
          </article>
        </div>
        
        {/* TOC Sidebar - Hidden on mobile, visible on desktop */}
        <div className="hidden lg:flex lg:flex-col w-64 flex-shrink-0 gap-6">
          <Toc headings={headings} />
          <ReadingStreak />
          <RecentlyViewed maxPosts={3} />
          {/* Sticky sidebar ad placed last so it never overlaps lower cards */}
          <AdUnit
            slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_SIDEBAR || ''}
            format="sticky-sidebar"
          />
        </div>
      </div>

      {/* Mid-article ad — fires between content and author bio, very natural break */}
      <AdUnit
        slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_MID_ARTICLE || ''}
        format="in-article"
        style={{ margin: '40px auto' }}
      />

      {/* Enhanced Author Bio Section */}
      <AuthorBio data={data} allBlogs={allBlogs} />

      {/* Unified Floating Reader Dock (Listen, Display, Mobile Contents, Top) */}
      <ReaderDock articleRef={articleRef} headings={headings} />

      {/* Keyboard Shortcuts */}
      <KeyboardShortcuts articleRef={articleRef} />

      {/* Reading Time Remaining */}
      <ReadingTimeRemaining readTime={readTime} articleRef={articleRef} />

      {/* Selection Quote & Share Popover */}
      <QuoteSharePopover articleRef={articleRef} title={data.Title} slug={postId} />

      {/* Mobile sticky actions */}
      <div className="fixed md:hidden bottom-0 left-0 right-0 z-40 border-t border-gray-200 dark:border-gray-700 bg-white/95 dark:bg-gray-900/95 backdrop-blur px-4 py-2">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={toggleBookmark}
            className={`inline-flex items-center gap-1 text-xs px-3 py-2 rounded-full border ${isBookmarked ? "border-[#C74634] text-[#C74634] dark:border-[#26c281] dark:text-[#26c281]" : "border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-300"}`}
          >
            <FiBookmark className="w-4 h-4" />
            {isBookmarked ? "Saved" : "Save"}
          </button>
          <button
            type="button"
            onClick={shareCurrentPost}
            className="inline-flex items-center gap-1 text-xs px-3 py-2 rounded-full border border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-300"
          >
            <FiShare2 className="w-4 h-4" />
            Share
          </button>
          {nextPostSlug ? (
            <Link href={`/blogs/${nextPostSlug}`}>
              <a className="inline-flex items-center gap-1 text-xs px-3 py-2 rounded-full border border-[#C74634] dark:border-[#26c281] text-[#C74634] dark:text-[#26c281]">
                Next
                <FiArrowRight className="w-4 h-4" />
              </a>
            </Link>
          ) : (
            <span className="text-xs text-gray-400 dark:text-gray-500">End of feed</span>
          )}
        </div>
      </div>

      {/* Image Modal (Upgraded Lightbox with Prev/Next + Zoom) */}
      {selectedImage && (
        <div
          className="fixed inset-0 bg-black/85 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          onClick={closeModal}
        >
          <div
            className="bg-white dark:bg-[#201E1C] border border-[#E0DDD9] dark:border-[#3D3A36] rounded-2xl max-w-5xl max-h-[92vh] overflow-hidden w-full flex flex-col shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 border-b border-[#E0DDD9] dark:border-[#3D3A36] flex items-center justify-between gap-3">
              <span className="text-xs font-medium text-[#6E6B68] dark:text-[#B8B4B0]">
                {modalImages.length > 1 ? `Image ${modalIndex + 1} of ${modalImages.length}` : "Image Preview"}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsZoomed((z) => !z)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border border-[#E0DDD9] dark:border-[#3D3A36] text-[#161513] dark:text-[#F5F4F2] hover:border-[#C74634] cursor-pointer"
                  aria-label="Toggle zoom"
                >
                  {isZoomed ? <FiZoomOut className="w-3.5 h-3.5" /> : <FiZoomIn className="w-3.5 h-3.5" />}
                  <span>{isZoomed ? "1x" : "2x"}</span>
                </button>
                <button
                  type="button"
                  onClick={closeModal}
                  className="p-1.5 rounded-full text-[#6E6B68] hover:text-[#161513] dark:text-[#B8B4B0] dark:hover:text-[#F5F4F2] cursor-pointer"
                  aria-label="Close modal"
                >
                  <FiX className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="relative flex-1 overflow-auto p-4 flex items-center justify-center bg-[#FAF8F6] dark:bg-[#161513]">
              {modalImages.length > 1 && (
                <button
                  type="button"
                  onClick={() => stepModal(-1)}
                  className="absolute left-3 top-1/2 -translate-y-1/2 z-10 p-2.5 rounded-full bg-black/60 text-white hover:bg-[#C74634] transition-colors cursor-pointer"
                  aria-label="Previous image"
                >
                  <FiChevronLeft className="w-5 h-5" />
                </button>
              )}

              <img
                src={selectedImage.src}
                alt={selectedImage.alt}
                onClick={() => setIsZoomed((z) => !z)}
                className={`transition-transform duration-200 ${
                  isZoomed ? "cursor-zoom-out scale-150 sm:scale-175" : "cursor-zoom-in max-h-[72vh] w-auto object-contain"
                }`}
              />

              {modalImages.length > 1 && (
                <button
                  type="button"
                  onClick={() => stepModal(1)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 z-10 p-2.5 rounded-full bg-black/60 text-white hover:bg-[#C74634] transition-colors cursor-pointer"
                  aria-label="Next image"
                >
                  <FiChevronRight className="w-5 h-5" />
                </button>
              )}
            </div>

            {selectedImage.alt && (
              <div className="px-4 py-3 border-t border-[#E0DDD9] dark:border-[#3D3A36] text-xs sm:text-sm text-[#5e5645] dark:text-[#B8B4B0] text-center italic">
                {selectedImage.alt}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default BlogInner;
