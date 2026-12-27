import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "./lib/router";
import dynamic from "next/dynamic";
import {
  fetchArticles,
  fetchBreaking,
  fetchShorts,
  fetchSubcategories,
  loadCachedArticles,
  loadCachedBreaking
} from "./api";
import AdSlot from "./components/AdSlot";
import HighRevenueAd from "./components/HighRevenueAd";
import Seo from "./components/Seo";
import Head from "next/head";
import { getCategoryConfigByName, getCategoryPath, isCategoryMatch } from "./content/categories";
import { getCardImageUrl, getHeroImageUrl, getImagePresentation } from "./utils/cloudinary";
import { getYouTubeThumbnailUrl } from "./utils/youtube";
import YouTubeEmbed from "./components/YouTubeEmbed";
import { getArticleDisplayTime } from "./utils/time";

const DeferredMarketTickerTape = dynamic(() => import("./components/MarketTickerTape"), {
  ssr: false,
  loading: () => (
    <section className="max-w-6xl mx-auto px-3 sm:px-4 mt-4 sm:mt-6">
      <div className="h-[58px] rounded-xl border border-neutral-800 bg-neutral-950 animate-pulse" />
    </section>
  )
});

const DeferredMarketsSection = dynamic(() => import("./components/MarketsSection"), {
  ssr: false,
  loading: () => (
    <section className="mx-auto max-w-7xl px-3 sm:px-4 mt-6 sm:mt-8">
      <div className="grid gap-5 lg:grid-cols-3">
        <div className="h-[520px] rounded-md border border-neutral-800 bg-neutral-950 animate-pulse" />
        <div className="h-[520px] rounded-md border border-neutral-800 bg-neutral-950 animate-pulse lg:col-span-2" />
      </div>
    </section>
  )
});

const DeferredElectionResultsSection = dynamic(() => import("./ElectionResultsSection"), {
  ssr: false,
  loading: () => (
    <section className="mx-auto max-w-7xl px-3 py-8 sm:px-4">
      <div className="h-[460px] rounded-md border border-neutral-800 bg-neutral-950 animate-pulse" />
    </section>
  )
});

const HOME_TITLE = "The Veritas - Where the truth speaks itself";
const HOME_DESCRIPTION =
  "The Veritas is a fearless voice for truth and justice. In an age of misinformation, we practice unbiased, fact-checked, and responsible journalism. We uncover hidden realities, amplify marginalized voices, and hold power to account going beyond headlines to report stories that truly impact society. The Veritas is not just a media house; it is a movement where truth speaks and justice prevails. Industry";

function EditorialBadge({ className = "" }) {
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/70 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-white backdrop-blur ${className}`.trim()}
    >
      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: "var(--veritas-red)" }} />
      Editorial
    </span>
  );
}

const EMPTY_LIST = [];

// Catches image load errors even when an SSR <img> fails before React hydrates.
function ResilientImg({ src, onFail, ...props }) {
  const imgRef = useRef(null);
  const onFailRef = useRef(onFail);
  onFailRef.current = onFail;

  useEffect(() => {
    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth === 0) {
      onFailRef.current?.();
    }
  }, [src]);

  return <img ref={imgRef} src={src} onError={onFail} {...props} />;
}

function LiveBadge({ className = "" }) {
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full bg-[var(--veritas-red)] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-white ${className}`.trim()}
    >
      <span className="h-2 w-2 rounded-full bg-white" />
      Live
    </span>
  );
}

function DeferredSection({ children, minHeightClass = "min-h-[240px]" }) {
  const [shouldRender, setShouldRender] = useState(false);
  const sectionRef = useRef(null);

  useEffect(() => {
    if (shouldRender) {
      return undefined;
    }

    const node = sectionRef.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      setShouldRender(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldRender(true);
          observer.disconnect();
        }
      },
      { rootMargin: "300px 0px" }
    );

    observer.observe(node);

    return () => observer.disconnect();
  }, [shouldRender]);

  return (
    <div ref={sectionRef}>
      {shouldRender ? children : <div className={`${minHeightClass} rounded-md bg-transparent`} aria-hidden="true" />}
    </div>
  );
}

function OriginalLink({ original, className = "", children }) {
  const slug = String(original?.article_slug || "").trim();
  return (
    <Link to={slug ? `/article/${slug}` : "/originals"} className={className}>
      {children}
    </Link>
  );
}

function getHeroHeadlineClass(title = "") {
  const wordCount = String(title || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

  // Long headlines: smaller on mobile, unchanged on desktop.
  if (wordCount > 15) {
    return "mt-2 break-words font-serif text-[1.65rem] font-bold leading-[1.08] line-clamp-4 sm:line-clamp-none sm:text-[2.45rem] md:line-clamp-2 md:text-[1.85rem] md:leading-[1.18] lg:text-[2rem] xl:text-[2.2rem] text-white";
  }

  // Regular headlines: compact on mobile, existing desktop sizing preserved.
  return "mt-2 break-words font-serif text-[1.8rem] font-bold leading-[1.08] line-clamp-4 sm:line-clamp-none sm:text-[2.95rem] md:line-clamp-2 md:text-[2.05rem] md:leading-[1.15] lg:text-[2.3rem] xl:text-[2.5rem] text-white";
}

export default function TheVeritasShowcase({
  initialArticles = EMPTY_LIST,
  initialBreaking = EMPTY_LIST,
  initialSubcategories = EMPTY_LIST,
  initialShorts = EMPTY_LIST,
  initialOriginals = EMPTY_LIST,
  initialLoadError = "",
  forcedCategory = "",
  pageTitle = HOME_TITLE,
  pageDescription = HOME_DESCRIPTION,
  pageCanonical = "https://www.theveritas.in/"
}) {
  const [articles, setArticles] = useState(initialArticles);
  const [breaking, setBreaking] = useState(initialBreaking);
  const [subcategories, setSubcategories] = useState(initialSubcategories);
  const [shorts, setShorts] = useState(initialShorts);
  const [loading, setLoading] = useState(
    initialArticles.length === 0 && initialBreaking.length === 0 && !initialLoadError
  );
  const [loadError, setLoadError] = useState(initialLoadError);
  const [activeIndex, setActiveIndex] = useState(1);
  const [isTransitioning, setIsTransitioning] = useState(true);
  const [failedImages, setFailedImages] = useState(() => ({}));
  const [searchParams] = useSearchParams();
  const touchStartX = useRef(null);

  const markImageFailed = (url) => {
    if (!url) return;
    setFailedImages((prev) => (prev[url] ? prev : { ...prev, [url]: true }));
  };

  const isImageUsable = (url) => Boolean(url && !failedImages[url]);

  const searchQuery = searchParams.get("search") || "";
  const selectedCategory = forcedCategory || searchParams.get("category");
  const showMarketsWidgets = !selectedCategory || selectedCategory === "Home";
  const selectedSubcategory = searchParams.get("subcategory") || "";
  const isFilteredHomeView =
    !forcedCategory &&
    (Boolean(searchQuery) ||
      Boolean(selectedCategory && selectedCategory !== "Home") ||
      Boolean(selectedSubcategory));

  // Originals are their own content type rather than a category, so they belong
  // to the unfiltered home view only. The list comes from the page's static
  // props: it changes far too rarely to be worth a fetch on every visit.
  const homeOriginals =
    forcedCategory || isFilteredHomeView ? [] : initialOriginals.filter(Boolean);
  const [featuredOriginal, ...otherOriginals] = homeOriginals;

  const homeMarketArticles = useMemo(() => {
    if (forcedCategory || isFilteredHomeView) return [];
    return articles
      .filter((article) => article.category && isCategoryMatch(article.category, "Markets"))
      .slice(0, 5);
  }, [articles, forcedCategory, isFilteredHomeView]);

  const searchedArticles = articles.filter((article) => {
    const query = searchQuery.toLowerCase();
    return (
      article.title?.toLowerCase().includes(query) ||
      article.category?.toLowerCase().includes(query) ||
      article.paragraphs?.some(
        (paragraph) => typeof paragraph === "string" && paragraph.toLowerCase().includes(query)
      )
    );
  });

  const finalArticles = searchedArticles.filter((article) => {
    const categoryMatches =
      !selectedCategory ||
      selectedCategory === "Home" ||
      (article.category && isCategoryMatch(article.category, selectedCategory));

    if (!categoryMatches) return false;

    if (!selectedSubcategory) return true;

    return (
      article.subcategory_slug?.toLowerCase() === selectedSubcategory.toLowerCase() ||
      article.subcategory?.toLowerCase() === selectedSubcategory.toLowerCase()
    );
  });

  const sliderArticles = useMemo(() => {
    if (forcedCategory) {
      return finalArticles.filter((article) => article.show_on_category_slider === true);
    }

    return finalArticles.filter((article) => article.show_on_slider === true);
  }, [finalArticles, forcedCategory]);
  const heroSlides = useMemo(() => {
    if (sliderArticles.length > 0) return sliderArticles;
    if (forcedCategory && finalArticles[0]) return [finalArticles[0]];
    return [];
  }, [finalArticles, forcedCategory, sliderArticles]);

  const activeLogicalIndex = useMemo(() => {
    if (heroSlides.length <= 1) return 0;
    let idx = activeIndex - 1;
    if (idx < 0) return heroSlides.length - 1;
    if (idx >= heroSlides.length) return 0;
    return idx;
  }, [activeIndex, heroSlides.length]);

  const heroArticle = heroSlides[activeLogicalIndex] || heroSlides[0] || null;

  const gridArticles = useMemo(() => {
    const slideSlugs = new Set(heroSlides.map((s) => s.slug));
    let filtered = finalArticles.filter((a) => !slideSlugs.has(a.slug));
    if (filtered.length < 5) {
      filtered = finalArticles.filter((a) => a.slug !== heroArticle?.slug);
    }
    return filtered;
  }, [finalArticles, heroSlides, heroArticle]);

  const latestLargeArticles = useMemo(() => gridArticles.slice(5, 7), [gridArticles]);
  const latestSmallArticles = useMemo(() => gridArticles.slice(7, 10), [gridArticles]);
  const hasLatestNews = latestLargeArticles.length > 0 || latestSmallArticles.length > 0;

  const moreTopStoriesData = useMemo(() => {
    const consumedSlugs = new Set();

    heroSlides.forEach((slide) => {
      if (slide && slide.slug) {
        consumedSlugs.add(slide.slug);
      }
    });

    gridArticles.slice(0, 10).forEach((article) => {
      if (article && article.slug) {
        consumedSlugs.add(article.slug);
      }
    });

    const unusedArticles = finalArticles.filter((article) => !consumedSlugs.has(article.slug));

    if (unusedArticles.length < 3) {
      return null;
    }

    const featuredStory = unusedArticles[0];
    const headlineList = unusedArticles.slice(1, 7);
    const mostReadList = unusedArticles.slice(7, 11);

    return {
      featuredStory,
      headlineList,
      mostReadList
    };
  }, [finalArticles, heroSlides, gridArticles]);

  const shouldShowSubcategorySections =
    !forcedCategory && !searchQuery && !selectedCategory && !selectedSubcategory;

  const homepageSubcategorySections = useMemo(() => {
    if (!shouldShowSubcategorySections) return [];

    return subcategories
      .map((subcategory) => {
        const sectionArticles = articles.filter(
          (article) =>
            article.subcategory_slug === subcategory.slug &&
            article.category === subcategory.category
        );

        if (sectionArticles.length === 0) {
          return null;
        }

        const leadArticle = sectionArticles[0];
        const supportingArticles = sectionArticles.slice(1, 5);
        const categoryConfig = getCategoryConfigByName(subcategory.category);

        return {
          ...subcategory,
          categoryPath: categoryConfig
            ? `${getCategoryPath(categoryConfig.slug)}?subcategory=${subcategory.slug}`
            : "/",
          leadArticle,
          supportingArticles
        };
      })
      .filter(Boolean);
  }, [articles, shouldShowSubcategorySections, subcategories]);

  useEffect(() => {
    setArticles(Array.isArray(initialArticles) ? initialArticles : []);
    setBreaking(Array.isArray(initialBreaking) ? initialBreaking : []);
    setSubcategories(Array.isArray(initialSubcategories) ? initialSubcategories : []);
    setShorts(Array.isArray(initialShorts) ? initialShorts : []);
    setLoadError(initialLoadError);
    setLoading(
      (Array.isArray(initialArticles) ? initialArticles.length : 0) === 0 &&
        (Array.isArray(initialBreaking) ? initialBreaking.length : 0) === 0 &&
        !initialLoadError
    );
  }, [
    forcedCategory,
    initialArticles,
    initialBreaking,
    initialSubcategories,
    initialShorts,
    initialLoadError
  ]);

  useEffect(() => {
    let cancelled = false;

    async function loadData() {
      if (!forcedCategory) {
        const cachedArticles = loadCachedArticles();
        const cachedBreaking = loadCachedBreaking();

        if (cachedArticles.length > 0) setArticles(cachedArticles);
        if (cachedBreaking.length > 0) setBreaking(cachedBreaking);
      }

      try {
        if (initialArticles.length === 0 && initialBreaking.length === 0) setLoading(true);
        const [allArticles, breakingArticles] = await Promise.all([
          forcedCategory
            ? fetchArticles({ category: forcedCategory, limit: 60 })
            : fetchArticles({ limit: 60 }),
          fetchBreaking()
        ]);
        const [subcategoryData, shortData] = await Promise.all([
          fetchSubcategories().catch(() => []),
          forcedCategory ? Promise.resolve([]) : fetchShorts().catch(() => [])
        ]);
        if (cancelled) return;
        setArticles(Array.isArray(allArticles) ? allArticles : []);
        setBreaking(breakingArticles);
        setSubcategories(Array.isArray(subcategoryData) ? subcategoryData : []);
        if (!forcedCategory) {
          setShorts(Array.isArray(shortData) ? shortData : []);
        }
        setLoadError("");
      } catch (err) {
        if (cancelled) return;
        console.error("Failed to load articles:", err);
        setLoadError(err.message || "Failed to load articles.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    if (initialLoadError) {
      loadData();
    } else {
      setLoading(false);
    }

    return () => {
      cancelled = true;
    };
  }, [
    forcedCategory,
    initialArticles.length,
    initialBreaking.length,
    initialSubcategories.length,
    initialShorts.length,
    initialLoadError
  ]);

  const hasMultipleSlides = heroSlides.length > 1;

  const extendedSlides = useMemo(() => {
    if (!hasMultipleSlides) return heroSlides;
    return [
      heroSlides[heroSlides.length - 1],
      ...heroSlides,
      heroSlides[0]
    ];
  }, [hasMultipleSlides, heroSlides]);

  const effectiveActiveIndex = hasMultipleSlides
    ? Math.min(Math.max(activeIndex, 0), extendedSlides.length - 1)
    : 0;

  useEffect(() => {
    const targetIndex = hasMultipleSlides ? 1 : 0;
    setIsTransitioning(false);
    setActiveIndex(targetIndex);
  }, [forcedCategory, hasMultipleSlides, heroSlides.length]);

  useEffect(() => {
    if (!hasMultipleSlides) {
      if (activeIndex !== 0) setActiveIndex(0);
      return;
    }
    if (activeIndex > extendedSlides.length - 1) {
      setActiveIndex(1);
    }
  }, [activeIndex, extendedSlides.length, hasMultipleSlides]);

  useEffect(() => {
    if (!hasMultipleSlides) return undefined;
    const intervalId = window.setInterval(() => {
      setActiveIndex((prev) => prev + 1);
    }, 6500);
    return () => window.clearInterval(intervalId);
  }, [hasMultipleSlides]);

  useEffect(() => {
    if (!isTransitioning) {
      const forceRepaint = document.body.offsetHeight;
      setIsTransitioning(true);
    }
  }, [isTransitioning]);

  const handleTransitionEnd = () => {
    if (!hasMultipleSlides) return;
    if (activeIndex === 0) {
      setIsTransitioning(false);
      setActiveIndex(heroSlides.length);
    } else if (activeIndex === heroSlides.length + 1) {
      setIsTransitioning(false);
      setActiveIndex(1);
    }
  };

  const handlePrev = () => {
    if (!hasMultipleSlides || activeIndex <= 0) return;
    setIsTransitioning(true);
    setActiveIndex((prev) => prev - 1);
  };

  const handleNext = () => {
    if (!hasMultipleSlides || activeIndex >= heroSlides.length + 1) return;
    setIsTransitioning(true);
    setActiveIndex((prev) => prev + 1);
  };

  function goToHeroSlide(index) {
    if (!hasMultipleSlides || heroSlides.length === 0) return;
    setIsTransitioning(true);
    setActiveIndex(index + 1);
  }

  function handleHeroTouchStart(event) {
    touchStartX.current = event.touches?.[0]?.clientX ?? null;
  }

  function handleHeroTouchEnd(event) {
    if (touchStartX.current == null) return;
    const touchEndX = event.changedTouches?.[0]?.clientX ?? touchStartX.current;
    const deltaX = touchEndX - touchStartX.current;
    touchStartX.current = null;

    if (Math.abs(deltaX) < 45 || heroSlides.length <= 1) return;
    if (deltaX < 0) {
      handleNext();
    } else {
      handlePrev();
    }
  }

  return (
    <div className="min-h-screen overflow-x-hidden bg-black font-sans text-white antialiased">
      <Seo
        title={pageTitle}
        description={pageDescription}
        path={forcedCategory ? getCategoryPath(forcedCategory) : "/"}
        canonical={pageCanonical}
        robots={isFilteredHomeView ? "noindex,follow" : "index,follow"}
        absoluteTitle
      />

      {heroArticle && isImageUsable(heroArticle.hero_image) ? (
        <Head>
          <link rel="preload" as="image" href={getHeroImageUrl(heroArticle.hero_image, heroArticle.hero_focus)} />
        </Head>
      ) : null}

      {showMarketsWidgets && <DeferredMarketTickerTape />}

      {/* ── HERO SLIDER (At the Top) ── */}
      {heroArticle && (
        <header className="mx-auto mt-4 max-w-7xl px-3 sm:mt-6 sm:px-4">
          <div className="relative overflow-hidden rounded-md min-h-[430px] sm:min-h-[470px] md:h-96 bg-black" onTouchStart={handleHeroTouchStart} onTouchEnd={handleHeroTouchEnd}>
            <div
              className="absolute inset-0 flex w-full h-full"
              style={{
                transform: `translate3d(-${effectiveActiveIndex * 100}%, 0, 0)`,
                transition: hasMultipleSlides && isTransitioning ? "transform 700ms cubic-bezier(0.25, 1, 0.5, 1)" : "none"
              }}
              onTransitionEnd={handleTransitionEnd}
            >
              {extendedSlides.map((slide, index) => (
                <div
                  key={`extended-slide-${index}-${slide.id || slide.slug}`}
                  className="relative h-full w-full flex-shrink-0 cursor-pointer"
                >
                  <Link to={`/article/${slide.slug}`} className="block h-full w-full relative">
                    {isImageUsable(slide.hero_image) ? (
                      <>
                        <ResilientImg
                          src={getHeroImageUrl(slide.hero_image, slide.hero_focus)}
                          alt=""
                          aria-hidden="true"
                          className="absolute inset-0 h-full w-full object-cover blur-sm opacity-45"
                          style={getImagePresentation(slide.hero_focus, slide.hero_crop)}
                          loading={index === (hasMultipleSlides ? 1 : 0) ? "eager" : "lazy"}
                          decoding="async"
                          onFail={() => markImageFailed(slide.hero_image)}
                        />
                        <ResilientImg
                          src={getHeroImageUrl(slide.hero_image, slide.hero_focus)}
                          alt={slide.title || "Top story"}
                          className="absolute inset-0 h-full w-full object-contain"
                          style={getImagePresentation(slide.hero_focus, slide.hero_crop)}
                          loading={index === (hasMultipleSlides ? 1 : 0) ? "eager" : "lazy"}
                          decoding="async"
                          onFail={() => markImageFailed(slide.hero_image)}
                        />
                      </>
                    ) : (
                      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,#2a0408_0%,#0d0d0d_55%,#030303_100%)]" />
                    )}

                    {(slide.is_editorial || slide.is_live) ? (
                      <div className="absolute right-4 top-4 z-[1] flex flex-wrap justify-end gap-2">
                        {slide.is_live ? <LiveBadge /> : null}
                        {slide.is_editorial ? <EditorialBadge /> : null}
                      </div>
                    ) : null}

                    <div className="absolute inset-0 flex items-end bg-gradient-to-t from-black via-black/55 to-transparent p-5 sm:p-6 md:px-16 md:pb-8 text-left">
                      <div className="max-w-3xl lg:max-w-4xl">
                        <div className="text-sm font-semibold sm:text-base md:text-xs md:tracking-[0.2em]" style={{ color: "var(--veritas-red)" }}>
                          {slide.is_breaking ? "BREAKING" : "TOP STORY"}
                        </div>

                        <h1 className={getHeroHeadlineClass(slide.title)}>
                          {slide.title || "Loading..."}
                        </h1>

                        <p className="mt-3 max-w-2xl text-base leading-relaxed text-neutral-300 sm:text-lg md:mt-2.5 md:line-clamp-2 md:text-base">
                          {slide.subheadline || slide.paragraphs?.[0]?.slice(0, 140)}
                        </p>
                      </div>
                    </div>
                  </Link>
                </div>
              ))}
            </div>

            {heroSlides.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={handlePrev}
                  className="absolute left-3 top-1/2 z-10 -translate-y-1/2 rounded-full border border-white/20 bg-black/55 px-3 py-2 text-white backdrop-blur transition hover:bg-black/75"
                  aria-label="Previous hero article"
                >
                  &#8249;
                </button>

                <button
                  type="button"
                  onClick={handleNext}
                  className="absolute right-3 top-1/2 z-10 -translate-y-1/2 rounded-full border border-white/20 bg-black/55 px-3 py-2 text-white backdrop-blur transition hover:bg-black/75"
                  aria-label="Next hero article"
                >
                  &#8250;
                </button>

                <div className="absolute bottom-4 right-4 z-10 flex items-center gap-1.5">
                  {heroSlides.map((slide, index) => (
                    <button
                      key={`hero-dot-${index}-${slide.id || slide.slug}`}
                      type="button"
                      onClick={() => goToHeroSlide(index)}
                      aria-label={`Go to hero article ${index + 1}`}
                      className={`h-2 rounded-full transition-all ${index === activeLogicalIndex ? "w-6 bg-[var(--veritas-red)]" : "w-2 bg-white/45 hover:bg-white/70"
                        }`}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        </header>
      )}

      {/* ── ADVERTISEMENT BANNER ── */}
      <div className="mx-auto mt-4 max-w-7xl px-3 sm:mt-6 sm:px-4">

        <HighRevenueAd format="banner" />
      </div>

      {/* ── SECTION 1: 3-Column Grid below Hero Slider ── */}
      {gridArticles.length > 0 && (
        <section className="mx-auto mt-6 max-w-7xl px-3 sm:mt-8 sm:px-4">
          {gridArticles.length >= 5 ? (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_2fr_1fr]">

              {/* Left Column — 2 side articles */}
              <div className="order-2 grid grid-cols-2 gap-4 lg:order-1 lg:grid-cols-1">
                {gridArticles.slice(1, 3).map((article) => (
                  <Link
                    key={article.id || article.slug}
                    to={`/article/${article.slug}`}
                    className="group flex flex-col overflow-hidden rounded-md border border-neutral-800 bg-neutral-900 transition-all hover:border-neutral-600"
                  >
                    <div className="relative h-32 flex-shrink-0 overflow-hidden sm:h-36 lg:h-40">
                      {isImageUsable(article.hero_image) ? (
                        <ResilientImg
                          src={getCardImageUrl(article.hero_image, article.hero_focus)}
                          alt={article.title}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                          style={getImagePresentation(article.hero_focus, article.hero_crop)}
                          loading="lazy"
                          decoding="async"
                          onFail={() => markImageFailed(article.hero_image)}
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center bg-[radial-gradient(circle_at_top,#2a0408_0%,#111_65%,#050505_100%)] text-[10px] uppercase tracking-widest text-neutral-500">
                          The Veritas
                        </div>
                      )}
                    </div>
                    <div className="flex flex-1 flex-col justify-between p-3">
                      <div>
                        <div
                          className="text-[10px] font-semibold uppercase tracking-[0.2em]"
                          style={{ color: "var(--veritas-red)" }}
                        >
                          {article.category?.toUpperCase()}
                        </div>
                        {article.is_live ? <LiveBadge className="mt-2" /> : null}
                        <h3
                          className="mt-1.5 text-sm font-bold leading-snug group-hover:underline sm:text-[0.95rem]"
                          style={{
                            display: "-webkit-box",
                            WebkitLineClamp: 3,
                            WebkitBoxOrient: "vertical",
                            overflow: "hidden"
                          }}
                        >
                          {article.title}
                        </h3>
                      </div>
                      <span className="mt-2 text-[10.5px] text-neutral-500">
                        {getArticleDisplayTime(article)}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>

              {/* Center — 1 Main article */}
              <div className="order-1 lg:order-2">
                {gridArticles[0] && (
                  <Link
                    to={`/article/${gridArticles[0].slug}`}
                    className="group flex h-full flex-col overflow-hidden rounded-md border border-neutral-800 bg-neutral-900 transition-all hover:border-neutral-600"
                  >
                    <div className="relative h-60 flex-shrink-0 overflow-hidden sm:h-72 lg:h-[320px]">
                      {isImageUsable(gridArticles[0].hero_image) ? (
                        <ResilientImg
                          src={getHeroImageUrl(gridArticles[0].hero_image, gridArticles[0].hero_focus)}
                          alt={gridArticles[0].title}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                          style={getImagePresentation(gridArticles[0].hero_focus, gridArticles[0].hero_crop)}
                          loading="lazy"
                          decoding="async"
                          onFail={() => markImageFailed(gridArticles[0].hero_image)}
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center bg-[radial-gradient(circle_at_top,#2a0408_0%,#111_65%,#050505_100%)] text-xs uppercase tracking-[0.25em] text-neutral-500">
                          The Veritas
                        </div>
                      )}
                    </div>
                    <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
                      <div>
                        <div
                          className="text-[10px] font-semibold uppercase tracking-[0.2em]"
                          style={{ color: "var(--veritas-red)" }}
                        >
                          {gridArticles[0].category?.toUpperCase()}
                        </div>
                        <h2 className="mt-2 font-serif text-xl font-bold leading-snug group-hover:underline sm:text-2xl text-white">
                          {gridArticles[0].title}
                        </h2>
                        <p
                          className="mt-2 text-sm leading-relaxed text-neutral-400"
                          style={{
                            display: "-webkit-box",
                            WebkitLineClamp: 3,
                            WebkitBoxOrient: "vertical",
                            overflow: "hidden"
                          }}
                        >
                          {gridArticles[0].subheadline || gridArticles[0].paragraphs?.[0]?.slice(0, 140)}
                        </p>
                      </div>
                      <span className="mt-3 text-xs text-neutral-500">
                        {getArticleDisplayTime(gridArticles[0])}
                      </span>
                    </div>
                  </Link>
                )}
              </div>

              {/* Right Column — 2 side articles */}
              <div className="order-3 grid grid-cols-2 gap-4 lg:grid-cols-1">
                {gridArticles.slice(3, 5).map((article) => (
                  <Link
                    key={article.id || article.slug}
                    to={`/article/${article.slug}`}
                    className="group flex flex-col overflow-hidden rounded-md border border-neutral-800 bg-neutral-900 transition-all hover:border-neutral-600"
                  >
                    <div className="relative h-32 flex-shrink-0 overflow-hidden sm:h-36 lg:h-40">
                      {isImageUsable(article.hero_image) ? (
                        <ResilientImg
                          src={getCardImageUrl(article.hero_image, article.hero_focus)}
                          alt={article.title}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                          style={getImagePresentation(article.hero_focus, article.hero_crop)}
                          loading="lazy"
                          decoding="async"
                          onFail={() => markImageFailed(article.hero_image)}
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center bg-[radial-gradient(circle_at_top,#2a0408_0%,#111_65%,#050505_100%)] text-[10px] uppercase tracking-widest text-neutral-500">
                          The Veritas
                        </div>
                      )}
                    </div>
                    <div className="flex flex-1 flex-col justify-between p-3">
                      <div>
                        <div
                          className="text-[10px] font-semibold uppercase tracking-[0.2em]"
                          style={{ color: "var(--veritas-red)" }}
                        >
                          {article.category?.toUpperCase()}
                        </div>
                        <h3
                          className="mt-1.5 text-sm font-bold leading-snug group-hover:underline sm:text-[0.95rem]"
                          style={{
                            display: "-webkit-box",
                            WebkitLineClamp: 3,
                            WebkitBoxOrient: "vertical",
                            overflow: "hidden"
                          }}
                        >
                          {article.title}
                        </h3>
                      </div>
                      <span className="mt-2 text-[10.5px] text-neutral-500">
                        {getArticleDisplayTime(article)}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>

            </div>
          ) : (
            <div
              className={`grid grid-cols-1 gap-4 ${
                gridArticles.length === 1
                  ? ""
                  : gridArticles.length === 2
                    ? "md:grid-cols-2"
                    : gridArticles.length === 3
                      ? "lg:grid-cols-[2fr_1fr]"
                      : "sm:grid-cols-2 lg:grid-cols-4"
              }`}
            >
              {gridArticles.length === 3 ? (
                <>
                  <Link
                    to={`/article/${gridArticles[0].slug}`}
                    className="group flex h-full flex-col overflow-hidden rounded-md border border-neutral-800 bg-neutral-900 transition-all hover:border-neutral-600"
                  >
                    <div className="relative h-60 flex-shrink-0 overflow-hidden sm:h-72 lg:h-[320px]">
                      {isImageUsable(gridArticles[0].hero_image) ? (
                        <ResilientImg
                          src={getHeroImageUrl(gridArticles[0].hero_image, gridArticles[0].hero_focus)}
                          alt={gridArticles[0].title}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                          style={getImagePresentation(gridArticles[0].hero_focus, gridArticles[0].hero_crop)}
                          loading="lazy"
                          decoding="async"
                          onFail={() => markImageFailed(gridArticles[0].hero_image)}
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center bg-[radial-gradient(circle_at_top,#2a0408_0%,#111_65%,#050505_100%)] text-xs uppercase tracking-[0.25em] text-neutral-500">
                          The Veritas
                        </div>
                      )}
                    </div>
                    <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
                      <div>
                        <div
                          className="text-[10px] font-semibold uppercase tracking-[0.2em]"
                          style={{ color: "var(--veritas-red)" }}
                        >
                          {gridArticles[0].category?.toUpperCase()}
                        </div>
                        <h2 className="mt-2 font-serif text-xl font-bold leading-snug group-hover:underline sm:text-2xl text-white">
                          {gridArticles[0].title}
                        </h2>
                        <p
                          className="mt-2 text-sm leading-relaxed text-neutral-400"
                          style={{
                            display: "-webkit-box",
                            WebkitLineClamp: 3,
                            WebkitBoxOrient: "vertical",
                            overflow: "hidden"
                          }}
                        >
                          {gridArticles[0].subheadline || gridArticles[0].paragraphs?.[0]?.slice(0, 140)}
                        </p>
                      </div>
                      <span className="mt-3 text-xs text-neutral-500">
                        {getArticleDisplayTime(gridArticles[0])}
                      </span>
                    </div>
                  </Link>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-1">
                    {gridArticles.slice(1, 3).map((article) => (
                      <Link
                        key={article.id || article.slug}
                        to={`/article/${article.slug}`}
                        className="group flex flex-col overflow-hidden rounded-md border border-neutral-800 bg-neutral-900 transition-all hover:border-neutral-600"
                      >
                        <div className="relative h-36 flex-shrink-0 overflow-hidden lg:h-40">
                          {isImageUsable(article.hero_image) ? (
                            <img
                              src={getCardImageUrl(article.hero_image, article.hero_focus)}
                              alt={article.title}
                              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                              style={getImagePresentation(article.hero_focus, article.hero_crop)}
                              loading="lazy"
                              decoding="async"
                              onError={() => markImageFailed(article.hero_image)}
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center bg-[radial-gradient(circle_at_top,#2a0408_0%,#111_65%,#050505_100%)] text-[10px] uppercase tracking-widest text-neutral-500">
                              The Veritas
                            </div>
                          )}
                        </div>
                        <div className="flex flex-1 flex-col justify-between p-3">
                          <div>
                            <div
                              className="text-[10px] font-semibold uppercase tracking-[0.2em]"
                              style={{ color: "var(--veritas-red)" }}
                            >
                              {article.category?.toUpperCase()}
                            </div>
                            {article.is_live ? <LiveBadge className="mt-2" /> : null}
                            <h3
                              className="mt-1.5 text-sm font-bold leading-snug group-hover:underline sm:text-[0.95rem]"
                              style={{
                                display: "-webkit-box",
                                WebkitLineClamp: 3,
                                WebkitBoxOrient: "vertical",
                                overflow: "hidden"
                              }}
                            >
                              {article.title}
                            </h3>
                          </div>
                          <span className="mt-2 text-[10.5px] text-neutral-500">
                            {getArticleDisplayTime(article)}
                          </span>
                        </div>
                      </Link>
                    ))}
                  </div>
                </>
              ) : (
                gridArticles.slice(0, 4).map((article) => (
                  <Link
                    key={article.id || article.slug}
                    to={`/article/${article.slug}`}
                    className="group flex flex-col overflow-hidden rounded-md border border-neutral-800 bg-neutral-900 transition-all hover:border-neutral-600"
                  >
                    <div className={`relative flex-shrink-0 overflow-hidden ${gridArticles.length === 1 ? "h-60 sm:h-72" : "h-44"}`}>
                      {isImageUsable(article.hero_image) ? (
                        <ResilientImg
                          src={getCardImageUrl(article.hero_image, article.hero_focus)}
                          alt={article.title}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                          style={getImagePresentation(article.hero_focus, article.hero_crop)}
                          loading="lazy"
                          decoding="async"
                          onFail={() => markImageFailed(article.hero_image)}
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center bg-[radial-gradient(circle_at_top,#2a0408_0%,#111_65%,#050505_100%)] text-[10px] uppercase tracking-widest text-neutral-500">
                          The Veritas
                        </div>
                      )}
                    </div>
                    <div className="flex flex-1 flex-col justify-between p-4">
                      <div>
                        <div
                          className="text-[10px] font-semibold uppercase tracking-[0.2em]"
                          style={{ color: "var(--veritas-red)" }}
                        >
                          {article.category?.toUpperCase()}
                        </div>
                        {article.is_live ? <LiveBadge className="mt-2" /> : null}
                        <h3 className={`mt-1.5 font-bold leading-snug group-hover:underline ${gridArticles.length === 1 ? "font-serif text-xl sm:text-2xl" : "text-sm sm:text-[0.95rem]"}`}>
                          {article.title}
                        </h3>
                        {gridArticles.length <= 2 ? (
                          <p
                            className="mt-2 text-sm leading-relaxed text-neutral-400"
                            style={{
                              display: "-webkit-box",
                              WebkitLineClamp: 3,
                              WebkitBoxOrient: "vertical",
                              overflow: "hidden"
                            }}
                          >
                            {article.subheadline || article.paragraphs?.[0]?.slice(0, 140)}
                          </p>
                        ) : null}
                      </div>
                      <span className="mt-2 text-xs text-neutral-500">
                        {getArticleDisplayTime(article)}
                      </span>
                    </div>
                  </Link>
                ))
              )}
            </div>
          )}
        </section>
      )}

      {/* Loading state */}
      {loading && (
        <div className="mx-auto max-w-7xl px-3 py-20 text-center text-neutral-400 sm:px-4">
          <div className="mx-auto max-w-xl rounded-md border border-neutral-800 bg-neutral-950 px-6 py-10">
            <div className="veritas-loader mx-auto" aria-hidden="true" />
            <div className="mt-5 font-serif text-2xl text-white">Loading stories</div>
            <p className="mt-3 text-sm leading-relaxed text-neutral-400 sm:text-base">
              Pulling in the latest Veritas stories now.
            </p>
          </div>
        </div>
      )}

      {/* Empty state */}
      {!loading && finalArticles.length === 0 && (
        <div className="mx-auto max-w-7xl px-3 py-20 text-center text-neutral-400 sm:px-4">
          <div className="mx-auto max-w-xl rounded-md border border-neutral-800 bg-neutral-950 px-6 py-10">
            <h2 className="font-serif text-3xl text-white">No articles found.</h2>
            <p className="mt-3 text-sm leading-relaxed text-neutral-400 sm:text-base">
              {loadError
                ? "We're reconnecting to the latest story feed. Please check back in a moment."
                : "The latest article feed is empty right now. Please check back shortly."}
            </p>
          </div>
        </div>
      )}

      {/* ── SECTION 2: MARKETS ACTION ── */}
      {showMarketsWidgets && !isFilteredHomeView && (
        <DeferredSection minHeightClass="min-h-[520px]">
          <DeferredMarketsSection />
        </DeferredSection>
      )}

      {/* ── SECTION: Top Market News ── */}
      {homeMarketArticles.length > 0 && (
        <section className="mx-auto max-w-7xl px-3 pt-6 sm:px-4 sm:pt-8">
          <div className="mb-4 flex items-center justify-between gap-4 border-b border-neutral-800 pb-3">
            <h2 className="text-sm font-extrabold uppercase tracking-[0.12em] text-white sm:text-base">
              Top Market News <span className="ml-1 text-[var(--veritas-red)]" aria-hidden="true">→</span>
            </h2>
            <Link
              to="/markets"
              className="shrink-0 text-xs font-semibold uppercase tracking-wider text-neutral-400 transition hover:text-white"
            >
              More <span aria-hidden="true">→</span>
            </Link>
          </div>

          <div className="grid gap-5 md:grid-cols-[1.8fr,1fr] md:gap-6">
            {homeMarketArticles[0] && (
              <Link
                to={`/article/${homeMarketArticles[0].slug}`}
                className="group relative block min-h-[280px] overflow-hidden rounded-md bg-neutral-900 sm:min-h-[360px] lg:min-h-[420px]"
              >
                {isImageUsable(homeMarketArticles[0].hero_image) ? (
                  <ResilientImg
                    src={getHeroImageUrl(homeMarketArticles[0].hero_image, homeMarketArticles[0].hero_focus)}
                    alt={homeMarketArticles[0].title}
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    loading="lazy"
                    style={getImagePresentation(homeMarketArticles[0].hero_focus, homeMarketArticles[0].hero_crop)}
                    onFail={() => markImageFailed(homeMarketArticles[0].hero_image)}
                  />
                ) : (
                  <div className="absolute inset-0 bg-gradient-to-br from-neutral-800 via-neutral-900 to-black" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/55 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7">
                  <span className="inline-flex rounded bg-emerald-500 px-2 py-1 text-[10px] font-extrabold uppercase tracking-wider text-black">
                    Editor&apos;s Pick
                  </span>
                  <h3 className="mt-3 max-w-3xl font-serif text-xl font-bold leading-tight text-white sm:text-2xl lg:text-3xl">
                    {homeMarketArticles[0].title}
                  </h3>
                  {homeMarketArticles[0].subheadline ? (
                    <p className="mt-2 line-clamp-2 max-w-3xl text-sm leading-relaxed text-neutral-300 sm:text-base">
                      {homeMarketArticles[0].subheadline}
                    </p>
                  ) : null}
                  <span className="mt-3 inline-block text-sm font-bold text-[var(--veritas-red)]">Read Full Story →</span>
                </div>
              </Link>
            )}

            <div className="flex min-w-0 flex-col divide-y divide-neutral-800 border-y border-neutral-800">
              {homeMarketArticles.slice(1, 5).map((article) => (
                <Link
                  key={article.id || article.slug}
                  to={`/article/${article.slug}`}
                  className="group flex flex-1 flex-col justify-center py-4 first:pt-4 last:pb-4"
                >
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-[11px] font-semibold uppercase tracking-wide">
                    <span className="text-[var(--veritas-red)]">{getArticleDisplayTime(article)}</span>
                    <span className="rounded border border-indigo-500/40 bg-indigo-500/10 px-2 py-1 text-indigo-300">Markets</span>
                  </div>
                  <h3 className="mt-2 font-serif text-base font-bold leading-snug text-white transition group-hover:text-[var(--veritas-red)] sm:text-lg">
                    {article.title}
                  </h3>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── SIDE-BY-SIDE AD BANNERS ── */}
      <div className="mx-auto mt-6 max-w-5xl px-3 sm:mt-8 sm:px-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6">
          <HighRevenueAd format="rectangle" />
          <HighRevenueAd format="rectangle" />
        </div>
      </div>

      {/* ── SECTION: The Veritas Original ── */}
      {featuredOriginal && (
        <section className="mx-auto max-w-7xl px-3 py-8 sm:px-4 sm:py-10">
          <div className="mb-6 flex items-center gap-4">
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-neutral-700 to-transparent" />
            <Link to="/originals" className="shrink-0 transition hover:opacity-80">
              <img
                src="/originals-logo.png"
                alt="Originals"
                className="h-7 w-auto sm:h-9"
                width={1434}
                height={161}
                loading="lazy"
                decoding="async"
              />
            </Link>
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-neutral-700 to-transparent" />
          </div>

          <div className="grid gap-8 lg:grid-cols-[1.7fr,1fr] lg:items-stretch lg:gap-10">
            {/* Featured: player on top, its copy directly underneath. */}
            <div className="min-w-0">
              {/* The player is the heaviest thing on the page, so it waits until
                  the section is nearly in view. The copy below it renders now. */}
              <DeferredSection minHeightClass="min-h-[220px] sm:min-h-[340px]">
                <div className="rounded-[20px] border border-[rgba(222,2,22,0.7)] p-2">
                  <YouTubeEmbed url={featuredOriginal.youtube_url} title={featuredOriginal.title} />
                </div>
              </DeferredSection>

              <div className="mt-5 px-1">
                <div
                  className="text-[11px] font-bold uppercase tracking-[0.2em]"
                  style={{ color: "var(--veritas-red)" }}
                >
                  The Veritas Original
                </div>
                <h3 className="mt-2 font-serif text-2xl font-bold leading-tight text-white sm:text-3xl lg:text-[2.1rem]">
                  <OriginalLink
                    original={featuredOriginal}
                    className="transition hover:text-[var(--veritas-red)]"
                  >
                    {featuredOriginal.title}
                  </OriginalLink>
                </h3>
                <div className="my-4 w-16 border-b" style={{ borderColor: "var(--veritas-red)" }} />
                {featuredOriginal.description ? (
                  // Blank lines in the CMS text become tight paragraph breaks
                  // rather than a full empty line at this line-height.
                  <div className="max-w-3xl space-y-2 font-serif text-[16px] leading-[1.85] text-neutral-300">
                    {featuredOriginal.description
                      .split(/\n\s*\n/)
                      .filter((para) => para.trim())
                      .map((para, index) => (
                        <p key={index} className="whitespace-pre-line">
                          {para.trim()}
                        </p>
                      ))}
                  </div>
                ) : null}
              </div>
            </div>

            {/* More Originals: thumbnail + title row, synopsis spanning the full
                width beneath it. The column stretches to the featured block's
                height so "All Originals" lands level with its last line. */}
            <div className="flex min-w-0 flex-col">
              {otherOriginals.length > 0 ? (
                <div className="flex flex-1 flex-col justify-between divide-y divide-neutral-800 border-t border-neutral-800">
                  {otherOriginals.map((original) => (
                    <OriginalLink
                      key={original.id}
                      original={original}
                      className="group block py-3"
                    >
                      <div className="flex items-start gap-4">
                        <div className="relative w-[50%] flex-shrink-0 overflow-hidden rounded-lg border border-neutral-800 bg-neutral-950">
                          <img
                            src={getYouTubeThumbnailUrl(original.youtube_url, "mqdefault")}
                            alt=""
                            className="aspect-video w-full object-cover transition-transform duration-300 group-hover:scale-105"
                            loading="lazy"
                            decoding="async"
                          />
                          {/* YouTube-style play badge, centred like YouTube's own player. */}
                          <svg
                            className="absolute left-1/2 top-1/2 h-8 w-11 -translate-x-1/2 -translate-y-1/2 opacity-90 drop-shadow-md transition-opacity group-hover:opacity-100"
                            viewBox="0 0 68 48"
                            aria-hidden="true"
                          >
                            <path
                              d="M66.52 7.74c-.78-2.93-2.49-5.41-5.42-6.19C55.79.13 34 0 34 0S12.21.13 6.9 1.55c-2.93.78-4.63 3.26-5.42 6.19C.06 13.05 0 24 0 24s.06 10.95 1.48 16.26c.78 2.93 2.49 5.41 5.42 6.19C12.21 47.87 34 48 34 48s21.79-.13 27.1-1.55c2.93-.78 4.64-3.26 5.42-6.19C67.94 34.95 68 24 68 24s-.06-10.95-1.48-16.26z"
                              fill="#ff0000"
                            />
                            <path d="M45 24 27 14v20z" fill="#fff" />
                          </svg>
                        </div>
                        <span className="min-w-0 font-serif text-[1.05rem] font-semibold leading-snug text-white transition-colors group-hover:text-[var(--veritas-red)] sm:text-[1.2rem]">
                          {original.title}
                        </span>
                      </div>
                      {original.description ? (
                        <p className="mt-2 line-clamp-2 font-serif text-[15px] leading-[1.7] text-neutral-400">
                          {original.description.replace(/\s+/g, " ").trim()}
                        </p>
                      ) : null}
                    </OriginalLink>
                  ))}
                </div>
              ) : null}

              <Link
                to="/originals"
                className="mt-2 inline-flex items-center gap-2 border-t border-neutral-800 pt-4 text-sm font-semibold uppercase tracking-[0.16em] text-neutral-400 transition-colors hover:text-[var(--veritas-red)]"
              >
                All Originals <span aria-hidden="true">&rarr;</span>
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* ── SECTION 2: Latest News ── */}
      {hasLatestNews && (
        <section className="mx-auto max-w-7xl px-3 py-8 sm:px-4 sm:py-10">
          <div className="mb-6 flex items-center gap-4">
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-neutral-700 to-transparent" />
            <h2 className="whitespace-nowrap font-serif text-2xl font-bold tracking-tight sm:text-3xl text-white">
              Latest News
            </h2>
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-neutral-700 to-transparent" />
          </div>

          {/* Large main articles */}
          {latestLargeArticles.length > 0 && (
            <div className={`grid grid-cols-1 gap-4 sm:gap-5 ${latestLargeArticles.length === 1 ? "" : "md:grid-cols-2"}`}>
              {latestLargeArticles.map((article) => (
                <Link
                  key={article.id || article.slug}
                  to={`/article/${article.slug}`}
                  className="group overflow-hidden rounded-md border border-neutral-800 bg-neutral-900 transition-all hover:border-neutral-600"
                >
                  <div className="relative h-52 overflow-hidden sm:h-64">
                    {isImageUsable(article.hero_image) ? (
                      <ResilientImg
                        src={getHeroImageUrl(article.hero_image, article.hero_focus)}
                        alt={article.title}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        style={getImagePresentation(article.hero_focus, article.hero_crop)}
                        loading="lazy"
                        decoding="async"
                        onFail={() => markImageFailed(article.hero_image)}
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center bg-[radial-gradient(circle_at_top,#2a0408_0%,#111_65%,#050505_100%)] text-xs uppercase tracking-[0.25em] text-neutral-500">
                        The Veritas
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  </div>
                  <div className="p-4 sm:p-5">
                    <div
                      className="text-[11px] font-semibold uppercase tracking-[0.22em]"
                      style={{ color: "var(--veritas-red)" }}
                    >
                      {article.category?.toUpperCase()}
                    </div>
                    {article.is_live ? <LiveBadge className="mt-2" /> : null}
                    <h3 className="mt-2 font-serif text-xl font-bold leading-snug group-hover:underline sm:text-2xl text-white">
                      {article.title}
                    </h3>
                    <p
                      className="mt-2 text-sm leading-relaxed text-neutral-400"
                      style={{
                        display: "-webkit-box",
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: "vertical",
                        overflow: "hidden"
                      }}
                    >
                      {article.subheadline || article.paragraphs?.[0]?.slice(0, 150)}
                    </p>
                    <span className="mt-3 inline-block text-xs text-neutral-500">
                      {getArticleDisplayTime(article)}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}

          {/* Smaller articles */}
          {latestSmallArticles.length > 0 && (
            <div
              className={`grid grid-cols-1 gap-4 sm:gap-5 ${latestLargeArticles.length > 0 ? "mt-4" : ""} ${
                latestSmallArticles.length === 1
                  ? ""
                  : latestSmallArticles.length === 2
                    ? "sm:grid-cols-2"
                    : "sm:grid-cols-2 md:grid-cols-3"
              }`}
            >
              {latestSmallArticles.map((article) => (
                <Link
                  key={article.id || article.slug}
                  to={`/article/${article.slug}`}
                  className="group overflow-hidden rounded-md border border-neutral-800 bg-neutral-900 transition-all hover:border-neutral-600"
                >
                  <div className="relative h-40 overflow-hidden sm:h-44">
                    {isImageUsable(article.hero_image) ? (
                      <ResilientImg
                        src={getCardImageUrl(article.hero_image, article.hero_focus)}
                        alt={article.title}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        style={getImagePresentation(article.hero_focus, article.hero_crop)}
                        loading="lazy"
                        decoding="async"
                        onFail={() => markImageFailed(article.hero_image)}
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center bg-[radial-gradient(circle_at_top,#2a0408_0%,#111_65%,#050505_100%)] text-[10px] uppercase tracking-widest text-neutral-500">
                        The Veritas
                      </div>
                    )}
                  </div>
                  <div className="p-3 sm:p-4">
                    <div
                      className="text-[10px] font-semibold uppercase tracking-[0.2em]"
                      style={{ color: "var(--veritas-red)" }}
                    >
                      {article.category?.toUpperCase()}
                    </div>
                    {article.is_live ? <LiveBadge className="mt-2" /> : null}
                    <h3
                      className="mt-1.5 text-[0.9rem] font-bold leading-snug group-hover:underline text-white"
                      style={{
                        display: "-webkit-box",
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: "vertical",
                        overflow: "hidden"
                      }}
                    >
                      {article.title}
                    </h3>
                    <span className="mt-2 inline-block text-[11px] text-neutral-500">
                      {getArticleDisplayTime(article)}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Inline Ad */}
      <div className="mx-auto my-6 max-w-7xl px-3 sm:my-8 sm:px-4">
        <HighRevenueAd format="banner" />
      </div>

      {/* ── SECTION 3: Latest Videos ── */}
      {shorts.length > 0 && (
        <DeferredSection minHeightClass="min-h-[520px]">
        <section className="mx-auto max-w-7xl px-3 py-6 sm:px-4 sm:py-8">
          <div className="mb-5 flex items-center gap-4">
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-neutral-700 to-transparent" />
            <h2 className="whitespace-nowrap font-serif text-xl font-bold tracking-tight sm:text-2xl text-white">
              Latest Videos
            </h2>
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-neutral-700 to-transparent" />
          </div>

          <div className="veritas-shorts-row flex items-start gap-4 overflow-x-auto pb-4">
            {shorts.map((short) => (
              <div
                key={short.href}
                className="flex w-[220px] flex-shrink-0 flex-col overflow-hidden rounded-[1.25rem] border bg-neutral-900 sm:w-[240px]"
                style={{ borderColor: "rgba(222, 2, 22, 0.25)" }}
              >
                <div className="flex items-center justify-between border-b border-white/10 px-3 py-2">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-neutral-400">
                    Featured Short
                  </span>
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: "var(--veritas-red)" }}
                  />
                </div>

                <div className="relative bg-black" style={{ aspectRatio: "9 / 16" }}>
                  <iframe
                    src={short.embed}
                    title={`Short ${short.href}`}
                    className="absolute inset-0 h-full w-full"
                    loading="lazy"
                    allowTransparency={true}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                  />
                </div>
                <a
                  href={short.href}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2 px-4 py-3 text-sm font-medium text-white transition-colors hover:text-[var(--veritas-red)]"
                >
                  Open Short
                </a>
              </div>
            ))}
          </div>
        </section>
        </DeferredSection>
      )}

      {/* ── SECTION 4: More Top Stories ── */}
      {moreTopStoriesData && (
        <section className="mx-auto max-w-7xl px-3 py-6 sm:px-4 sm:py-8">
          <div className="mb-6 flex items-center gap-4">
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-neutral-700 to-transparent" />
            <h2 className="whitespace-nowrap font-serif text-2xl font-bold tracking-tight sm:text-3xl text-white">
              More Top Stories
            </h2>
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-neutral-700 to-transparent" />
          </div>

          <div
            className={`grid grid-cols-1 gap-6 items-stretch ${
              moreTopStoriesData.headlineList.length > 0 && moreTopStoriesData.mostReadList.length > 0
                ? "md:grid-cols-[40%_38%_22%]"
                : moreTopStoriesData.headlineList.length > 0 || moreTopStoriesData.mostReadList.length > 0
                  ? "md:grid-cols-[46%_54%]"
                  : ""
            }`}
          >

            {/* Left Column (Featured story card) — roughly 40% width */}
            <div className="flex flex-col">
              <div className="mb-1 text-[11px] font-bold uppercase tracking-[0.2em] text-neutral-400">
                More Top Stories
              </div>
              <div className="h-px bg-neutral-800 mb-4" />

              <Link
                to={`/article/${moreTopStoriesData.featuredStory.slug}`}
                className="group flex flex-col h-full overflow-hidden rounded-md border border-neutral-800 bg-neutral-900 transition-all hover:border-neutral-600"
              >
                <div className="relative overflow-hidden shrink-0">
                  {isImageUsable(moreTopStoriesData.featuredStory.hero_image) ? (
                    <ResilientImg
                      src={getCardImageUrl(moreTopStoriesData.featuredStory.hero_image, moreTopStoriesData.featuredStory.hero_focus)}
                      alt={moreTopStoriesData.featuredStory.title}
                      className="w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      style={{
                        ...getImagePresentation(moreTopStoriesData.featuredStory.hero_focus, moreTopStoriesData.featuredStory.hero_crop),
                        aspectRatio: "4/3"
                      }}
                      loading="lazy"
                      decoding="async"
                      onFail={() => markImageFailed(moreTopStoriesData.featuredStory.hero_image)}
                    />
                  ) : (
                    <div className="flex w-full items-center justify-center bg-[radial-gradient(circle_at_top,#2a0408_0%,#111_65%,#050505_100%)] text-[10px] uppercase tracking-widest text-neutral-500" style={{ aspectRatio: "4/3" }}>
                      The Veritas
                    </div>
                  )}
                </div>

                <div className="flex flex-1 flex-col justify-start p-4">
                  {(moreTopStoriesData.featuredStory.hero_caption || moreTopStoriesData.featuredStory.image_caption || moreTopStoriesData.featuredStory.photo_credit) ? (
                    <p className="mb-2 text-xs italic text-neutral-400">
                      {moreTopStoriesData.featuredStory.hero_caption || moreTopStoriesData.featuredStory.image_caption || moreTopStoriesData.featuredStory.photo_credit}
                    </p>
                  ) : null}
                  <h3
                    className="font-serif font-bold text-lg sm:text-xl text-white group-hover:underline leading-snug"
                    style={{
                      display: "-webkit-box",
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: "vertical",
                      overflow: "hidden"
                    }}
                  >
                    {moreTopStoriesData.featuredStory.title}
                  </h3>
                </div>
              </Link>
            </div>

            {/* Middle Column (Text-only headline list) — roughly 38% width */}
            {moreTopStoriesData.headlineList.length > 0 && (
              <div className="flex flex-col">
                <div className="mb-1 text-[11px] font-bold uppercase tracking-[0.2em] text-transparent select-none hidden md:block">
                  Spacer
                </div>
                <div className="h-px bg-neutral-800 mb-4 hidden md:block" />

                <div className="flex flex-col justify-between h-full divide-y divide-neutral-800">
                  {moreTopStoriesData.headlineList.map((article, idx) => (
                    <div key={article.slug} className={`py-3.5 ${idx === 0 ? "pt-0" : ""} ${idx === moreTopStoriesData.headlineList.length - 1 ? "pb-0" : ""}`}>
                      <Link to={`/article/${article.slug}`} className="group block">
                        <h3
                          className="font-serif font-bold text-base sm:text-lg text-white group-hover:underline leading-snug"
                          style={{
                            display: "-webkit-box",
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: "vertical",
                            overflow: "hidden"
                          }}
                        >
                          {article.title}
                        </h3>
                      </Link>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Right Column ("Most Read" list) — roughly 22% width */}
            {moreTopStoriesData.mostReadList.length > 0 && (
              <div className="flex flex-col">
                <div className="mb-1 text-[11px] font-bold uppercase tracking-[0.2em] text-neutral-400">
                  Most Read
                </div>
                <div className="h-px bg-neutral-800 mb-4" />

                <div className="flex flex-col divide-y divide-neutral-800">
                  {moreTopStoriesData.mostReadList.map((article, index) => {
                    const isExclusive = article.is_exclusive || article.exclusive;
                    return (
                      <div key={article.slug} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
                        <span className="font-sans font-bold text-[22px] text-neutral-400 select-none leading-none shrink-0 w-6 text-right">
                          {index + 1}
                        </span>
                        <div className="flex-1 min-w-0">
                          <Link to={`/article/${article.slug}`} className="group block">
                            <h4
                              className="font-sans text-[13px] sm:text-[14px] font-semibold text-white group-hover:underline leading-snug"
                              style={{
                                display: "-webkit-box",
                                WebkitLineClamp: 3,
                                WebkitBoxOrient: "vertical",
                                overflow: "hidden"
                              }}
                            >
                              {isExclusive ? (
                                <span className="inline-flex items-center bg-black text-white border border-neutral-700 font-sans text-[9px] font-extrabold tracking-wider px-1.5 py-0.5 rounded-full mr-1.5 uppercase select-none align-middle">
                                  EXCLUSIVE
                                </span>
                              ) : null}
                              {article.title}
                            </h4>
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

          </div>
        </section>
      )}
<div className="mx-auto mt-4 max-w-7xl px-3 sm:mt-6 sm:px-4">
        
        <HighRevenueAd format="banner" />
      </div>
      {forcedCategory.toLowerCase() === "politics" && (
        <DeferredSection minHeightClass="min-h-[460px]">
          <DeferredElectionResultsSection />
        </DeferredSection>
      )}
      {homepageSubcategorySections.length > 0 ? (
        <DeferredSection minHeightClass="min-h-[640px]">
          <section className="mx-auto max-w-7xl px-3 pb-10 sm:px-4">
            <div className="space-y-6">
              {homepageSubcategorySections.map((section) => (
                <div key={section.slug} className="rounded-md border border-neutral-800 bg-neutral-950 p-3.5 sm:p-4">
                <div className="mb-4 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-xs uppercase tracking-[0.28em] text-neutral-400">
                      {section.category}
                    </div>
                    <h2 className="mt-1.5 font-serif text-xl text-white sm:text-2xl">{section.name}</h2>
                  </div>
                </div>

                <div className="grid gap-4 lg:grid-cols-[minmax(0,1.2fr),minmax(0,1fr)]">
                  <Link
                    to={`/article/${section.leadArticle.slug}`}
                    className="group overflow-hidden rounded-md border border-neutral-800 bg-neutral-900"
                  >
                    {isImageUsable(section.leadArticle.hero_image) ? (
                      <ResilientImg
                        src={getHeroImageUrl(section.leadArticle.hero_image, section.leadArticle.hero_focus)}
                        alt={section.leadArticle.title}
                        className="h-64 w-full object-cover transition-transform duration-300 group-hover:scale-[1.02] sm:h-72"
                        style={getImagePresentation(section.leadArticle.hero_focus, section.leadArticle.hero_crop)}
                        loading="lazy"
                        decoding="async"
                        onFail={() => markImageFailed(section.leadArticle.hero_image)}
                      />
                    ) : (
                      <div className="flex h-64 w-full items-center justify-center bg-[radial-gradient(circle_at_top,#2a0408_0%,#111_65%,#050505_100%)] text-xs uppercase tracking-[0.25em] text-neutral-500 sm:h-72">
                        The Veritas
                      </div>
                    )}

                    <div className="p-4 sm:p-5">
                      <div className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--veritas-red)]">
                        {section.leadArticle.category}
                      </div>
                      <h3 className="mt-3 font-serif text-2xl leading-tight text-white group-hover:underline sm:text-[2rem]">
                        {section.leadArticle.title}
                      </h3>
                      <p className="mt-3 text-sm leading-[1.7] text-neutral-300">
                        {section.leadArticle.subheadline || section.leadArticle.paragraphs?.[0]?.slice(0, 160)}
                      </p>
                    </div>
                  </Link>

                  <div className="grid gap-3">
                    {section.supportingArticles.map((article) => (
                      <Link
                        key={article.id}
                        to={`/article/${article.slug}`}
                        className="grid min-h-[108px] grid-cols-[84px,1fr] gap-3 rounded-md border border-neutral-800 bg-neutral-900 p-2.5 transition-colors hover:border-neutral-700"
                      >
                        <div className="overflow-hidden rounded bg-neutral-950">
                          {isImageUsable(article.hero_image) ? (
                            <ResilientImg
                              src={getCardImageUrl(article.hero_image, article.hero_focus)}
                              alt={article.title}
                              className="h-full w-full object-cover"
                              style={getImagePresentation(article.hero_focus, article.hero_crop)}
                              loading="lazy"
                              decoding="async"
                              onFail={() => markImageFailed(article.hero_image)}
                            />
                          ) : (
                            <div className="flex h-full min-h-[92px] items-center justify-center bg-[radial-gradient(circle_at_top,#2a0408_0%,#111_65%,#050505_100%)] text-[10px] uppercase tracking-[0.24em] text-neutral-500">
                              The Veritas
                            </div>
                          )}
                        </div>

                        <div className="flex min-w-0 flex-col justify-between">
                          <div>
                            <div className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[var(--veritas-red)]">
                              {article.category}
                            </div>
                            {article.is_live ? <LiveBadge className="mt-2" /> : null}
                            <h4
                              className="mt-2 text-base font-semibold leading-snug text-white hover:underline"
                              style={{
                                display: "-webkit-box",
                                WebkitLineClamp: 3,
                                WebkitBoxOrient: "vertical",
                                overflow: "hidden"
                              }}
                            >
                              {article.title}
                            </h4>
                            <p
                              className="mt-2 text-sm leading-[1.55] text-neutral-400"
                              style={{
                                display: "-webkit-box",
                                WebkitLineClamp: 2,
                                WebkitBoxOrient: "vertical",
                                overflow: "hidden"
                              }}
                            >
                              {article.subheadline || article.paragraphs?.[0]?.slice(0, 88)}
                            </p>
                          </div>

                          <div className="mt-3 text-xs text-neutral-500">{getArticleDisplayTime(article)}</div>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>

                <div className="mt-5">
                  <Link
                    to={section.categoryPath}
                    className="inline-flex items-center rounded-full border border-white/15 px-4 py-2 text-sm font-medium text-white transition-colors hover:border-white/30 hover:bg-white/5"
                  >
                    More
                  </Link>
                </div>
                </div>
              ))}
            </div>
          </section>
        </DeferredSection>
      ) : null}

      <style>{`
        .veritas-loader {
          width: 68px;
          height: 68px;
          border-radius: 999px;
          border: 3px solid rgba(255,255,255,0.12);
          border-top-color: var(--veritas-red);
          border-right-color: #fecc1c;
          position: relative;
          animation: veritasSpin 1s linear infinite;
          box-shadow:
            0 0 0 1px rgba(255,255,255,0.03) inset,
            0 0 24px rgba(222, 2, 22, 0.18);
        }

        .veritas-loader::before,
        .veritas-loader::after {
          content: "";
          position: absolute;
          inset: 11px;
          border-radius: 999px;
          border: 2px solid transparent;
        }

        .veritas-loader::before {
          border-left-color: #fecc1c;
          border-bottom-color: rgba(222, 2, 22, 0.9);
          animation: veritasSpinReverse 1.4s linear infinite;
        }

        .veritas-loader::after {
          inset: 24px;
          background:
            radial-gradient(circle, #fecc1c 0 18%, transparent 20%),
            radial-gradient(circle, rgba(222, 2, 22, 0.9) 0 14%, transparent 16%);
          background-position: 50% 28%, 50% 72%;
          background-repeat: no-repeat;
          filter: drop-shadow(0 0 10px rgba(222, 2, 22, 0.35));
        }

        @keyframes veritasSpin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        @keyframes veritasSpinReverse {
          from { transform: rotate(360deg); }
          to { transform: rotate(0deg); }
        }
      `}</style>
    </div>
  );
}
