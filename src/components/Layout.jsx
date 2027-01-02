import { useLanguage } from "../i18n/context.js";
import LanguageSelector from "./LanguageSelector.jsx";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import { Menu, Search, X } from "lucide-react";
import useComparison from "../hooks/useComparison.js";
import FlowerBuckDisplay from "./FlowerBuckDisplay.jsx";
import PlantSearch from "./PlantSearch.jsx";
import { beginnerGuide } from "../data/recommendations.js";
import { officialProfiles } from "../data/siteInfo.js";
import { PreferenceNotice } from "./ui.jsx";

const mainNavLinks = [
  { to: "/", label: "Home" },
  { to: "/finder", label: "Plant Finder" },
  { to: "/floraview", label: "FloraView" },
  { to: "/blog", label: "Blog" },
  { to: "/compare", label: "Compare", showCount: true },
  { to: "/saved-plants", label: "Saved Plants" },
  { to: "/my-garden", label: "My Garden" },
];

const mobileNavLinks = [
  ...mainNavLinks,
  { to: "/about", label: "About Floraseek" },
  { to: "/contact", label: "Contact" },
];

export default function Layout() {
  const { t } = useLanguage();
  const { comparisonCount } = useComparison();
  const { pathname } = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);

  function closeHeaderPanels() {
    setIsMobileMenuOpen(false);
    setIsMobileSearchOpen(false);
  }

  useEffect(() => {
    closeHeaderPanels();
  }, [pathname]);

  useEffect(() => {
    if (!isMobileSearchOpen && !isMobileMenuOpen) return;
    const id = isMobileSearchOpen ? "mobile-search-panel" : "mobile-navigation";
    const panel = document.getElementById(id);
    const trigger = document.querySelector(`[aria-controls="${id}"]`);
    panel.querySelector("input, a")?.focus();

    function dismiss(event) {
      if (event.key !== "Escape" || event.isComposing || event.defaultPrevented) return;
      if (document.querySelector("dialog[open], .language-selector [aria-expanded=true]")) return;
      if (panel.contains(document.activeElement)) {
        event.preventDefault();
        trigger?.focus();
      }
      closeHeaderPanels();
    }
    window.addEventListener("keydown", dismiss);
    return () => window.removeEventListener("keydown", dismiss);
  }, [isMobileSearchOpen, isMobileMenuOpen]);

  function renderNavLink({ to, label, showCount }) {
    return (
      <NavLink key={to} to={to} onClick={closeHeaderPanels}>
        <span>{t(label)}</span>
        {showCount && comparisonCount > 0 && (
          <>
            <span className="nav-count" aria-hidden="true">{comparisonCount}</span>
            <span className="sr-only">{comparisonCount === 1
              ? t("1 plant selected for comparison")
              : t("{comparisonCount} plants selected for comparison", { comparisonCount })}</span>
          </>
        )}
      </NavLink>
    );
  }

  return (
    <div className="site-shell">
      <a className="skip-link" href="#main-content">{t("Skip to main content")}</a>
      <header className="site-header">
        <div className="nav container">
          <NavLink to="/" className="brand" aria-label={t("Floraseek homepage")}>
            <img
              className="brand-logo"
              src="/images/floraseek-logo.svg"
              alt="Floraseek"
              width="224"
              height="48"
            />
          </NavLink>

          <nav className="nav-links desktop-nav" aria-label={t("Main navigation")}>
            {t(mainNavLinks.map(renderNavLink))}
          </nav>

          <PlantSearch
            className="nav-search desktop-search"
            label={t("Search plants")}
            placeholder={t("Search plants")}
          />

          <LanguageSelector />
          <FlowerBuckDisplay />
          <NavLink className="nav-contact" to="/contact">{t("Contact")}</NavLink>

          <div className="mobile-header-actions">
            <button
              className="header-icon-button"
              type="button"
              aria-label={isMobileSearchOpen ? t("Close plant search") : t("Open plant search")}
              aria-controls="mobile-search-panel"
              aria-expanded={isMobileSearchOpen}
              onClick={() => {
                setIsMobileSearchOpen((isOpen) => !isOpen);
                setIsMobileMenuOpen(false);
              }}
            >
              {isMobileSearchOpen ? <X size={21} aria-hidden="true" /> : <Search size={21} aria-hidden="true" />}
            </button>
            <button
              className="header-icon-button"
              type="button"
              aria-label={isMobileMenuOpen ? t("Close navigation menu") : t("Open navigation menu")}
              aria-controls="mobile-navigation"
              aria-expanded={isMobileMenuOpen}
              onClick={() => {
                setIsMobileMenuOpen((isOpen) => !isOpen);
                setIsMobileSearchOpen(false);
              }}
            >
              {isMobileMenuOpen ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
            </button>
          </div>
        </div>

        {isMobileSearchOpen && (
          <div className="mobile-search-panel container" id="mobile-search-panel">
            <PlantSearch
              className="mobile-search"
              label={t("Search plants")}
              placeholder={t("Search plants")}
              onSelect={closeHeaderPanels}
            />
          </div>
        )}

        {isMobileMenuOpen && (
          <nav className="mobile-menu-panel container" id="mobile-navigation" aria-label={t("Mobile navigation")}>
            {t(mobileNavLinks.map(renderNavLink))}
          </nav>
        )}
      </header>

      <PreferenceNotice />
      <main>
        <div id="main-content" tabIndex={-1}>
          <Outlet />
        </div>
      </main>

      <footer className="site-footer">
        <div className="container footer-grid">
          <NavLink to="/" className="brand" aria-label={t("Floraseek homepage")}>
            <img className="brand-logo" src="/images/floraseek-logo.svg" alt="Floraseek" width="224" height="48" />
          </NavLink>
          <nav className="footer-links" aria-label={t("Footer navigation")}>
            <NavLink to="/my-garden">{t("My Garden")}</NavLink>
            <NavLink to="/find-my-plant">{t("Plant recommendation quiz")}</NavLink>
            <NavLink to="/best-indoor-plants">{t("Best indoor plants for your space")}</NavLink>
            <NavLink to={beginnerGuide}>{t("Plants for beginners")}</NavLink>
            <NavLink to="/low-maintenance-plants">{t("Low-maintenance plants")}</NavLink>
            <NavLink to="/pet-safe-houseplants">{t("Pet-safe houseplants")}</NavLink>
            <NavLink to="/low-light-houseplants">{t("Low-light houseplants")}</NavLink>
            <NavLink to="/flowers">{t("Flowers")}</NavLink>
            <NavLink to="/plants">{t("Plants")}</NavLink>
            <Link to="/#how-it-works">{t("How Floraseek works")}</Link>
            <NavLink to="/about">{t("About Floraseek")}</NavLink>
            <Link to="/about#image-credits">{t("Image credits")}</Link>
            <NavLink to="/contact">{t("Contact")}</NavLink>
            <NavLink to="/ai-policy">{t("AI Policy")}</NavLink>
            {Object.entries(officialProfiles).map(([platform, href]) => (
              <a key={platform} href={href} target="_blank" rel="noopener noreferrer">{t("Floraseek on {platform}", { platform })}</a>
            ))}
          </nav>
        </div>
      </footer>
    </div>
  );
}
