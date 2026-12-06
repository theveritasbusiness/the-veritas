import Layout from "../src/components/Layout";
import TheVeritasShowcase from "../src/TheVeritasShowcase";
import { API_BASE } from "../src/lib/env";

export default function HomePage(props) {
  return (
    <Layout>
      <TheVeritasShowcase {...props} />
    </Layout>
  );
}

function minimizeArticle(article) {
  if (!article) return null;
  return {
    id: article.id || null,
    title: article.title || "",
    slug: article.slug || "",
    category: article.category || "",
    subcategory: article.subcategory || "",
    subcategory_slug: article.subcategory_slug || "",
    hero_image: article.hero_image || null,
    hero_focus: article.hero_focus || null,
    hero_crop: article.hero_crop || null,
    is_breaking: Boolean(article.is_breaking),
    is_live: Boolean(article.is_live),
    is_editorial: Boolean(article.is_editorial),
    is_exclusive: Boolean(article.is_exclusive),
    exclusive: Boolean(article.exclusive),
    published_at: article.published_at || null,
    published_ago: article.published_ago || null,
    live_updated_at: article.live_updated_at || null,
    show_on_slider: Boolean(article.show_on_slider),
    show_on_category_slider: Boolean(article.show_on_category_slider),
    subheadline: article.subheadline || "",
    image_caption: article.image_caption || "",
    photo_credit: article.photo_credit || "",
    hero_caption: article.hero_caption || "",
    paragraphs: Array.isArray(article.paragraphs) && article.paragraphs.length > 0 
      ? [article.paragraphs[0]] 
      : []
  };
}

function minimizeOriginal(original) {
  if (!original) return null;
  return {
    id: original.id || null,
    title: original.title || "",
    description: original.description || "",
    youtube_url: original.youtube_url || "",
    article_slug: original.article_slug || null,
    created_at: original.created_at || null
  };
}

export async function getStaticProps() {
  try {
    const [articlesRes, sliderRes, breakingRes, subcategoriesRes, shortsRes, originalsRes] = await Promise.all([
      fetch(`${API_BASE}/articles?limit=60`),
      fetch(`${API_BASE}/articles?homepage_slider=true`),
      fetch(`${API_BASE}/articles/breaking`),
      fetch(`${API_BASE}/subcategories`),
      fetch(`${API_BASE}/shorts`),
      fetch(`${API_BASE}/originals`)
    ]);

    const [recentArticles, sliderArticles, initialBreaking, initialSubcategories, initialShorts, initialOriginals] =
      await Promise.all([
        articlesRes.ok ? articlesRes.json() : [],
        sliderRes.ok ? sliderRes.json() : [],
        breakingRes.ok ? breakingRes.json() : [],
        subcategoriesRes.ok ? subcategoriesRes.json() : [],
        shortsRes.ok ? shortsRes.json() : [],
        originalsRes.ok ? originalsRes.json() : []
      ]);
    const initialArticles = [...new Map(
      [...(Array.isArray(recentArticles) ? recentArticles : []), ...(Array.isArray(sliderArticles) ? sliderArticles : [])]
        .map((article) => [String(article.id || article.slug), article])
    ).values()];
    const initialLoadError = [articlesRes, sliderRes, breakingRes, subcategoriesRes, shortsRes, originalsRes]
      .some((response) => !response.ok)
      ? "Some homepage content could not be loaded."
      : "";

    const minimizedArticles = (Array.isArray(initialArticles) ? initialArticles : [])
      .filter((article, index) => index < 60 || article.show_on_slider)
      .map(minimizeArticle)
      .filter(Boolean);

    const minimizedBreaking = (Array.isArray(initialBreaking) ? initialBreaking : [])
      .map(minimizeArticle)
      .filter(Boolean);

    return {
      props: {
        initialArticles: minimizedArticles,
        initialBreaking: minimizedBreaking,
        initialSubcategories: Array.isArray(initialSubcategories) ? initialSubcategories : [],
        initialShorts: Array.isArray(initialShorts) ? initialShorts.slice(0, 10) : [],
        initialOriginals: (Array.isArray(initialOriginals) ? initialOriginals : [])
          .slice(0, 4)
          .map(minimizeOriginal)
          .filter(Boolean),
        initialLoadError
      },
      revalidate: 180
    };
  } catch {
    return {
      props: {
        initialArticles: [],
        initialBreaking: [],
        initialSubcategories: [],
        initialShorts: [],
        initialOriginals: [],
        initialLoadError: "Homepage content could not be loaded."
      },
      revalidate: 180
    };
  }
}

