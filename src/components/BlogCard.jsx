import { useLanguage } from "../i18n/context.js";
import { ArrowRight, ArrowUpRight, CalendarDays } from "lucide-react";
import { Link } from "react-router-dom";
import { formatBlogDate, getReadingTimeMinutes } from "../data/blogPosts.js";
import BlogCoverImage from "./BlogCoverImage.jsx";

export default function BlogCard({ post, variant = "default" }) {
  const { t, locale } = useLanguage();
  const isMedium = Boolean(post.url);
  const title = isMedium ? post.title : t(post.title);
  const ArticleLink = isMedium ? "a" : Link;
  const linkProps = isMedium
    ? { href: post.url, target: "_blank", rel: "noopener noreferrer" }
    : { to: `/blog/${post.slug}` };
  const isFeatured = variant === "featured";

  return (
    <article className={`blog-card blog-card-${isMedium ? "medium" : variant}`}>
      <ArticleLink className="blog-card-media" {...linkProps} aria-label={t("Read {title}", { title })}>
        <BlogCoverImage
          alt={isMedium ? "" : t(post.coverImageAlt)}
          category={isMedium ? undefined : post.category}
          fallbackSrc={isMedium ? "/images/blog/floraseek-story.webp" : undefined}
          label={isMedium ? "Medium" : isFeatured ? t("Featured Article") : t("Floraseek Journal")}
          loading={isFeatured ? "eager" : "lazy"}
          src={post.coverImage}
          title={title}
        />
      </ArticleLink>

      <div className="blog-card-body">
        <div className="blog-meta-row">
          <span>{isMedium ? "Medium" : t(post.category)}</span>
          <time dateTime={post.date}>
            <CalendarDays size={15} aria-hidden="true" />
            {formatBlogDate(post.date, locale)}
          </time>
        </div>

        <h3>
          <ArticleLink {...linkProps}>{title}</ArticleLink>
        </h3>
        <p>{isMedium ? post.description : t(post.description)}</p>

        <div className="blog-card-footer">
          <span>{t("{minutes} min read", { minutes: isMedium ? post.minutes : getReadingTimeMinutes(post) })}</span>
          <ArticleLink className={isMedium ? "button secondary" : "text-link"} {...linkProps}>
            {isMedium ? t("Read on Medium") : t("Read article")}
            {isMedium ? <ArrowUpRight size={17} aria-hidden="true" /> : <ArrowRight size={17} aria-hidden="true" />}
          </ArticleLink>
        </div>
      </div>
    </article>
  );
}
