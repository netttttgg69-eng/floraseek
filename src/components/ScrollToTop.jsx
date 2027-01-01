import { useEffect } from "react";
import { useLocation } from "react-router-dom";

export default function ScrollToTop() {
  const { hash, pathname } = useLocation();

  useEffect(() => {
    if (hash) {
      // Shared links can contain escaped characters or incomplete fragments.
      let id = hash.slice(1);
      try { id = decodeURIComponent(id); } catch { /* Try the literal fragment. */ }
      document.getElementById(id)?.scrollIntoView({ behavior: "instant" });
      return;
    }

    window.scrollTo({ top: 0, behavior: "instant" });
  }, [hash, pathname]);

  return null;
}
