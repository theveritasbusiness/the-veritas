import Layout from "../../src/components/Layout";
import ArticlePage from "../../src/ArticlePage";
import ReadMore from "../../src/components/ReadMore";
import { buildReadMore } from "../../src/content/categories";
import { API_BASE } from "../../src/lib/env";

function cleanArticleSlug(slug) {
  return String(slug || "").trim().replace(/-\d{10,}$/, "");
}

export default function ArticleRoute({ readMore = [], ...props }) {
  return (
    <Layout>
      <ArticlePage {...props} />
      <ReadMore articles={readMore} category={props.initialArticle?.category || ""} />
    </Layout>
  );
}

export async function getStaticPaths() {
  return { paths: [], fallback: "blocking" };
}

export async function getStaticProps({ params }) {
  const slug = params?.slug;

  if (!slug) {
    return { notFound: true };
  }

  try {
    const [articleRes, latestRes] = await Promise.all([
      fetch(`${API_BASE}/articles/${slug}`),
      fetch(`${API_BASE}/articles?limit=30`)
    ]);

    if (!articleRes.ok) {
      return { notFound: true, revalidate: 60 };
    }

    const [initialArticle, latestData] = await Promise.all([
      articleRes.json(),
      latestRes.ok ? latestRes.json() : []
    ]);

    const latestArticles = Array.isArray(latestData) ? latestData : [];
    let readMorePool = latestArticles;
    if (
      initialArticle?.category &&
      buildReadMore(latestArticles, initialArticle).length < 3
    ) {
      const categoryRes = await fetch(
        `${API_BASE}/articles?category=${encodeURIComponent(initialArticle.category)}&limit=6`
      ).catch(() => null);
      if (categoryRes?.ok) {
        const categoryData = await categoryRes.json().catch(() => []);
        if (Array.isArray(categoryData) && categoryData.length > 0) {
          readMorePool = categoryData;
        }
      }
    }

    const normalizedIncomingSlug = cleanArticleSlug(slug);
    const normalizedArticleSlug = cleanArticleSlug(initialArticle?.slug);

    if (normalizedArticleSlug && normalizedArticleSlug !== slug) {
      return {
        redirect: {
          destination: `/article/${normalizedArticleSlug}`,
          permanent: true
        }
      };
    }

    if (normalizedIncomingSlug && normalizedIncomingSlug !== slug) {
      return {
        redirect: {
          destination: `/article/${normalizedIncomingSlug}`,
          permanent: true
        }
      };
    }

    return {
      props: {
        initialArticle: initialArticle || null,
        initialLatest: latestArticles.slice(0, 5),
        readMore: buildReadMore(readMorePool, initialArticle),
        initialError: ""
      },
      revalidate: 60
    };
  } catch {
    return { notFound: true, revalidate: 60 };
  }
}

