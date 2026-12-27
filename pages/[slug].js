import Layout from "../src/components/Layout";
import TheVeritasShowcase from "../src/TheVeritasShowcase";
import MarketsPage from "../src/MarketsPage";
import { CATEGORY_CONFIG, getCategoryConfigBySlug } from "../src/content/categories";
import { API_BASE } from "../src/lib/env";
import { getMarketsSnapshot } from "../src/lib/marketsServer";

export default function CategoryPage(props) {
  // Render the dedicated Markets page for the "markets" slug
  if (props.forcedCategory === "Markets") {
    return (
      <Layout>
        <MarketsPage
          initialArticles={props.initialArticles}
          initialMarketsSnapshot={props.initialMarketsSnapshot || null}
        />
      </Layout>
    );
  }

  return (
    <Layout>
      <TheVeritasShowcase {...props} />
    </Layout>
  );
}

export async function getStaticPaths() {
  return {
    paths: CATEGORY_CONFIG.map((category) => ({ params: { slug: category.slug } })),
    fallback: false
  };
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

export async function getStaticProps({ params }) {
  const category = getCategoryConfigBySlug(params?.slug);

  if (!category) {
    return { notFound: true };
  }

  try {
    const isMarkets = category.slug === "markets";
    const [articlesRes, breakingRes, subcategoriesRes, initialMarketsSnapshot] = await Promise.all([
      fetch(`${API_BASE}/articles?category=${encodeURIComponent(category.name)}&limit=60`),
      fetch(`${API_BASE}/articles/breaking`),
      fetch(`${API_BASE}/subcategories`),
      isMarkets ? getMarketsSnapshot().catch(() => null) : Promise.resolve(null)
    ]);

    const [initialArticles, initialBreaking, initialSubcategories] = await Promise.all([
      articlesRes.ok ? articlesRes.json() : [],
      breakingRes.ok ? breakingRes.json() : [],
      subcategoriesRes.ok ? subcategoriesRes.json() : []
    ]);
    const initialLoadError = [articlesRes, breakingRes, subcategoriesRes]
      .some((response) => !response.ok)
      ? "Some category content could not be loaded."
      : "";

    const minimizedArticles = (Array.isArray(initialArticles) ? initialArticles : [])
      .slice(0, 60)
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
        initialMarketsSnapshot: initialMarketsSnapshot ? JSON.parse(JSON.stringify(initialMarketsSnapshot)) : null,
        initialLoadError,
        forcedCategory: category.name,
        pageTitle: `${category.title} | The Veritas`,
        pageDescription: category.description,
        pageCanonical: `https://www.theveritas.in/${category.slug}`
      },
      revalidate: isMarkets ? 60 : 180
    };
  } catch {
    return {
      props: {
        initialArticles: [],
        initialBreaking: [],
        initialSubcategories: [],
        initialMarketsSnapshot: null,
        initialLoadError: "Category content could not be loaded.",
        forcedCategory: category.name,
        pageTitle: `${category.title} | The Veritas`,
        pageDescription: category.description,
        pageCanonical: `https://www.theveritas.in/${category.slug}`
      },
      revalidate: 60
    };
  }
}

