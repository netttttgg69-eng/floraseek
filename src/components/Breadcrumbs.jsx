import { Link } from "react-router-dom";
import { useLanguage } from "../i18n/context.js";
import { localizedPath } from "../i18n/languages.js";

export default function Breadcrumbs({ items }) {
  const { t, locale } = useLanguage();
  return (
    <nav className="breadcrumbs" aria-label={t("Breadcrumb")}>
      <ol>
        {items.map(({ path, label }, index) => (
          <li key={path}>
            {index > 0 && <span aria-hidden="true">/</span>}
            {index === items.length - 1
              ? <span aria-current="page">{t(label)}</span>
              : path === "/" ? <a href={localizedPath(locale, path)}>{t(label)}</a>
              : <Link to={path}>{t(label)}</Link>}
          </li>
        ))}
      </ol>
    </nav>
  );
}
