import { getPlantBySlug, plants } from "../data/plants.js";
import { getBlogPostBySlug, getPublishedBlogPosts, getReadingTimeMinutes } from "../data/blogPosts.js";
import { languages, localizedPath } from "../i18n/languages.js";
import { indoorPicks, lowMaintenancePicks } from "../data/recommendations.js";
import pages from "../i18n/pages.json";
import { articleBreadcrumbs, plantBreadcrumbs } from "./breadcrumbs.js";
import { hasPlantPhoto } from "./plantImages.js";

export const origin = "https://www.floraseek.org";
const absolute = path => new URL(path, origin).href;
export const canonicalPaths = [
  ...Object.keys(pages).filter(path => path !== "404"),
  ...plants.map(plant => "/plants/" + plant.slug),
  ...getPublishedBlogPosts().map(post => "/blog/" + post.slug),
];

export function pageMetadata(pathname, locale, t) {
  const path = pathname.replace(/\/+$/, "") || "/";
  const plant = !pages[path] && getPlantBySlug(path.replace(/^\/plants\//, ""));
  const post = path.startsWith("/blog/") && getBlogPostBySlug(path.slice(6));
  const canonicalPath = plant ? "/plants/" + plant.slug : path;
  const known = Boolean(pages[path] || plant || post);
  const indexable = known && path !== "/saved-plants";
  const [heading, summary] = post ? [post.title, post.description] : pages[path] || pages["404"];
  let title = t(heading);
  let description = t(summary);
  if (plant) {
    const template = plant.type === "technique" ? "{name} growing technique and guide" : "{name} care and growing conditions";
    title = plant.seoTitle ? t(plant.seoTitle) : t(template, { name: t(plant.name) });
    const overview = t(plant.shortDescription || plant.summary);
    const firstSentence = overview.match(/^.+?(?:[。！？]|[.!?](?=\s|$))/u)?.[0];
    description = plant.seoDescription ? t(plant.seoDescription) :
      overview.length > 160 && firstSentence?.length >= 45 ? firstSentence : overview;
  }
  const pageUrl = route => absolute(localizedPath(locale, route));
  const url = known ? pageUrl(canonicalPath) : null;
  const page = {
    "@context": "https://schema.org", "@type": "WebPage",
    name: title, description, url, inLanguage: locale,
  };
  const article = entry => ({
    "@type": "BlogPosting", headline: t(entry.title), description: t(entry.description),
    datePublished: entry.date, url: pageUrl("/blog/" + entry.slug), inLanguage: locale,
  });
  let schema;
  if (post && indexable) {
    const organization = { "@type": "Organization", name: "Floraseek" };
    schema = { "@context": "https://schema.org", ...article(post), dateModified: post.updatedAt || post.date,
      articleSection: t(post.category), keywords: post.topics?.map(topic => t(topic)),
      timeRequired: "PT" + getReadingTimeMinutes(post) + "M", mainEntityOfPage: pageUrl(path),
      image: post.coverImage ? absolute(post.coverImage) : undefined, author: organization, publisher: organization };
  } else if (path === "/blog") {
    schema = { "@context": "https://schema.org", "@type": "Blog", inLanguage: locale, name: title,
      description, url, blogPost: getPublishedBlogPosts().map(article) };
  } else if (path === "/") {
    schema = { ...page, "@type": "WebSite", name: "Floraseek" };
  } else if (path === "/best-indoor-plants" || path === "/low-maintenance-plants") {
    const picks = path === "/best-indoor-plants" ? indoorPicks : lowMaintenancePicks;
    schema = { ...page, "@type": "CollectionPage", mainEntity: {
      "@type": "ItemList", itemListElement: picks.map(({ slug }, index) => ({
        "@type": "ListItem", position: index + 1, name: t(getPlantBySlug(slug).name), url: pageUrl("/plants/" + slug),
      })),
    } };
  } else if (plant) {
    schema = { ...page, about: { "@type": "Thing", name: t(plant.name),
      alternateName: [plant.scientificName, ...(plant.alternativeNames || []).map(name => t(name))].filter(Boolean),
      description: t(plant.shortDescription || plant.summary),
    }, image: hasPlantPhoto(plant) ? absolute(plant.image) : undefined };
  } else if (indexable) {
    schema = page;
  }
  const breadcrumbs = plant ? plantBreadcrumbs(plant) : post ? articleBreadcrumbs(post) : [];
  const breadcrumbSchema = indexable && breadcrumbs.length ? {
    "@context": "https://schema.org", "@type": "BreadcrumbList",
    itemListElement: breadcrumbs.map(({ path: route, label }, index) => ({
      "@type": "ListItem", position: index + 1, name: t(label), item: pageUrl(route),
    })),
  } : undefined;
  return {
    title: title + " | Floraseek", description, schema, indexable,
    breadcrumbSchema,
    canonical: url,
    alternates: indexable ? [...languages.map(({ code }) => [code, absolute(localizedPath(code, canonicalPath))]),
      ["x-default", absolute(canonicalPath)]] : [],
  };
}

export function applyPageMetadata(meta) {
  document.title = meta.title;
  document.querySelector('meta[name="description"]').content = meta.description;
  document.head.querySelectorAll("[data-floraseek-seo]").forEach(node => node.remove());
  function append(tag, attrs, content) {
    const node = document.createElement(tag);
    node.dataset.floraseekSeo = "";
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
    if (content) node.textContent = content;
    document.head.appendChild(node);
  }
  if (meta.canonical) append("link", { rel: "canonical", href: meta.canonical });
  for (const [hreflang, href] of meta.alternates) append("link", { rel: "alternate", hreflang, href });
  if (meta.schema) append("script", { type: "application/ld+json" }, JSON.stringify(meta.schema));
  if (meta.breadcrumbSchema) append("script", { type: "application/ld+json" }, JSON.stringify(meta.breadcrumbSchema));
  if (!meta.indexable) append("meta", { name: "robots", content: "noindex, follow" });
}
