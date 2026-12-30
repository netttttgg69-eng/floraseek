import { useLanguage } from "../i18n/context.js";
export default function SectionHeader({ eyebrow, title, children, headingRef }) {
  const { t } = useLanguage();
  return (
    <div className="section-header">
      {eyebrow && <p className="eyebrow">{t(eyebrow)}</p>}
      <h2 ref={headingRef} tabIndex={headingRef ? -1 : undefined}>{t(title)}</h2>
      {children && <p>{t(children)}</p>}
    </div>
  );
}
