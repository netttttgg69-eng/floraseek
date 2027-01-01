import { getPlantBySlug, plants } from "../data/plants.js";
import { getBlogPostBySlug, getPublishedBlogPosts, getReadingTimeMinutes } from "../data/blogPosts.js";
import { languages, localizedPath } from "../i18n/languages.js";
import { indoorPicks, lowMaintenancePicks } from "../data/recommendations.js";
import pages from "../i18n/pages.json";
import { articleBreadcrumbs, plantBreadcrumbs } from "./breadcrumbs.js";
import { plantPhotoUrl } from "./plantImages.js";
import { answerGuides, standaloneAnswerPaths } from "../data/answerGuides.js";
import { contactEmail, officialProfiles, siteDescription, toolInfo } from "../data/siteInfo.js";

export const origin = "https://floraseek.org";
const absolute = path => new URL(path, origin).href;
export const canonicalPaths = [
  ...Object.keys(pages).filter(path => path !== "404"),
  ...plants.map(plant => "/plants/" + plant.slug),
  ...getPublishedBlogPosts().map(post => "/blog/" + post.slug),
];

export function pageMetadata(pathname, locale, t, taxon) {
  const path = pathname.split(/[?#]/, 1)[0].replace(/\/+$/, "") || "/";
  const plant = !pages[path] && getPlantBySlug(path.replace(/^\/plants\//, ""));
  const photoUrl = plant && plantPhotoUrl(plant);
  const post = path.startsWith("/blog/") && getBlogPostBySlug(path.slice(6));
  const canonicalPath = plant ? "/plants/" + plant.slug : path;
  const garden = path === "/my-garden";
  const known = Boolean(garden || pages[path] || plant || post);
  const indexable = known && !garden && path !== "/saved-plants";
  const [heading, summary] = garden ? ["My Garden", "Manage your own plants in this browser."]
    : post ? [post.title, post.description] : pages[path] || pages["404"];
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
  const organizationId = origin + "/#organization";
  // Language variants are pages of one site. Only the WebPage ID varies.
  const websiteId = origin + "/#website";
  const logoUrl = absolute("/favicon-512x512.png");
  const contactId = origin + "/contact#email";
  const inLanguage = languages.map(({ code }) => code);
  const publisher = { "@id": organizationId };
  const organization = {
    "@type": "Organization", "@id": organizationId, name: "Floraseek", url: origin + "/",
    logo: { "@type": "ImageObject", "@id": origin + "/#logo", url: logoUrl, contentUrl: logoUrl, width: 512, height: 512 },
    mainEntityOfPage: { "@id": origin + "/about#webpage" },
    ...(path === "/contact" && { contactPoint: {
      "@type": "ContactPoint", "@id": contactId, email: contactEmail, url: absolute("/contact"),
    } }),
    sameAs: Object.values(officialProfiles),
    description: t(siteDescription), founder: { "@id": origin + "/#creator" },
  };
  const website = { "@type": "WebSite", "@id": websiteId, name: "Floraseek", url: origin + "/", description: t(siteDescription), inLanguage, publisher };
  const identitySchema = indexable ? { "@context": "https://schema.org", "@graph": [organization,
    { "@type": "Person", "@id": origin + "/#creator", name: "Lincoln Zhang", url: absolute("/about") },
    website,
  ] } : undefined;
  const page = {
    "@context": "https://schema.org", "@type": "WebPage",
    "@id": url && url + "#webpage", name: title, description, url, inLanguage: locale,
    isPartOf: { "@id": websiteId }, publisher,
  };
  const itemList = slugs => ({
    "@type": "ItemList", numberOfItems: slugs.length,
    itemListElement: slugs.map((slug, index) => ({
      "@type": "ListItem", position: index + 1, name: t(getPlantBySlug(slug).name), url: pageUrl("/plants/" + slug),
    })),
  });
  const article = entry => ({
    "@type": "BlogPosting", headline: t(entry.title), description: t(entry.description),
    datePublished: entry.date, url: pageUrl("/blog/" + entry.slug), inLanguage: locale,
  });
  let schema;
  if (post && indexable) {
    schema = { "@context": "https://schema.org", ...article(post), dateModified: answerGuides[path]?.updatedAt || post.updatedAt || post.date,
      articleSection: t(post.category), keywords: post.topics?.map(topic => t(topic)),
      timeRequired: "PT" + getReadingTimeMinutes(post) + "M", mainEntityOfPage: pageUrl(path),
      image: post.coverImage ? absolute(post.coverImage) : undefined,
      author: publisher, publisher, isPartOf: { "@id": websiteId } };
  } else if (path === "/blog") {
    schema = { ...page, "@type": "Blog",
      blogPost: getPublishedBlogPosts().map(article) };
  } else if (path === "/") {
    schema = { ...page, about: publisher };
  } else if (path === "/about") {
    schema = { ...page, "@type": "AboutPage", mainEntity: publisher, about: [{ "@id": organizationId }, { "@id": origin + "/#creator" }] };
  } else if (path === "/contact") {
    schema = { ...page, "@type": "ContactPage", about: publisher, mainEntity: { "@id": contactId } };
  } else if (toolInfo[path]) {
    schema = { ...page, mainEntity: {
      "@type": "WebApplication", "@id": url + "#tool", name: title, description, url,
      inLanguage: locale, applicationCategory: "LifestyleApplication", operatingSystem: "Web browser", publisher,
    } };
  } else if (path === "/plants" || path === "/flowers") {
    const type = path === "/flowers" ? "flower" : "plant";
    schema = { ...page, "@type": "CollectionPage", mainEntity: itemList(plants.filter(plant => plant.type === type).map(plant => plant.slug)) };
  } else if (standaloneAnswerPaths.includes(path)) {
    schema = { ...page, "@type": "CollectionPage", mainEntity: itemList(answerGuides[path].table.rows.map(row => row.slug)) };
  } else if (path === "/best-indoor-plants" || path === "/low-maintenance-plants") {
    const picks = path === "/best-indoor-plants" ? indoorPicks : lowMaintenancePicks;
    schema = { ...page, "@type": "CollectionPage", mainEntity: itemList(picks.map(({ slug }) => slug)) };
  } else if (plant) {
    const alternateName = [plant.scientificName || taxon, ...(plant.alternativeNames || []).map(name => t(name))].filter(Boolean);
    schema = {
      ...page,
      keywords: alternateName.length ? [t(plant.name), ...alternateName] : undefined,
      about: {
        "@type": "Thing", name: t(plant.name), alternateName,
        description: t(plant.shortDescription || plant.summary),
      },
      image: photoUrl ? absolute(photoUrl) : undefined,
    };
  } else if (indexable) {
    schema = page;
  }
  if (schema && answerGuides[path]) {
    const guide = answerGuides[path];
    const sources = [...(guide.sources || []), ...(guide.table?.rows.flatMap(row => row.sources || []) || []),
      ...(guide.sections?.flatMap(section => section.sources || []) || [])];
    if (sources.length) schema.citation = [...new Set(sources.map(source => source.href))];
  }
  const breadcrumbs = plant ? plantBreadcrumbs(plant) : post ? articleBreadcrumbs(post)
    : standaloneAnswerPaths.includes(path) ? [{ path: "/", label: "Home" }, { path, label: heading }] : [];
  const breadcrumbSchema = indexable && breadcrumbs.length ? {
    "@context": "https://schema.org", "@type": "BreadcrumbList",
    itemListElement: breadcrumbs.map(({ path: route, label }, index) => ({
      "@type": "ListItem", position: index + 1, name: t(label), item: pageUrl(route),
    })),
  } : undefined;
  const pageTitle = path === "/" ? "Floraseek | " + title
    : ["/about", "/contact"].includes(path) ? title : title + " | Floraseek";
  const image = post?.coverImage || photoUrl;
  return {
    title: pageTitle, description, schema, indexable,
    breadcrumbSchema, identitySchema,
    social: known ? [
      ["property", "og:site_name", "Floraseek"], ["property", "og:title", pageTitle],
      ["property", "og:description", description], ["property", "og:url", url],
      ["property", "og:type", post ? "article" : "website"],
      ["property", "og:image", image ? absolute(image) : logoUrl],
      ...(!image ? [
        ["property", "og:image:width", "512"], ["property", "og:image:height", "512"],
        ["property", "og:image:type", "image/png"], ["property", "og:image:alt", t("Floraseek logo")],
      ] : []),
      ["name", "twitter:card", "summary"],
    ] : [],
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
  for (const [attribute, name, content] of meta.social) append("meta", { [attribute]: name, content });
  if (meta.schema) append("script", { type: "application/ld+json" }, JSON.stringify(meta.schema));
  if (meta.breadcrumbSchema) append("script", { type: "application/ld+json" }, JSON.stringify(meta.breadcrumbSchema));
  if (meta.identitySchema) append("script", { type: "application/ld+json" }, JSON.stringify(meta.identitySchema));
  if (!meta.indexable) append("meta", { name: "robots", content: "noindex, follow" });
}
