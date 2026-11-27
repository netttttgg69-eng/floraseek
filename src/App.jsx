import { Analytics } from "@vercel/analytics/react";
import { Route, Routes } from "react-router-dom";
import Layout from "./components/Layout.jsx";
import ScrollToTop from "./components/ScrollToTop.jsx";
import AboutPage from "./pages/AboutPage.jsx";
import AiPolicyPage from "./pages/AiPolicyPage.jsx";
import BlogArticlePage from "./pages/BlogArticlePage.jsx";
import BlogPage from "./pages/BlogPage.jsx";
import HomePage from "./pages/HomePage.jsx";
import { lazy, Suspense } from "react";
import CategoryPage from "./pages/CategoryPage.jsx";
import ComparePage from "./pages/ComparePage.jsx";
import ContactPage from "./pages/ContactPage.jsx";
import FindMyPlantPage from "./pages/FindMyPlantPage.jsx";
import FloraViewPage from "./pages/FloraViewPage.jsx";
import PlantPage from "./pages/PlantPage.jsx";
import SavedPlantsPage from "./pages/SavedPlantsPage.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";

const ClientFinder = lazy(() => import("./pages/FinderPage.jsx"));

export default function App({ Finder = ClientFinder }) {
  return (
    <>
      <ScrollToTop />
      <Analytics />
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="finder" element={<Suspense fallback={null}><Finder /></Suspense>} />
          <Route path="floraview" element={<FloraViewPage />} />
          <Route path="compare" element={<ComparePage />} />
          <Route path="find-my-plant" element={<FindMyPlantPage />} />
          <Route path="saved-plants" element={<SavedPlantsPage />} />
          <Route path="blog" element={<BlogPage />} />
          <Route path="blog/:slug" element={<BlogArticlePage />} />
          <Route path="about" element={<AboutPage />} />
          <Route path="ai-policy" element={<AiPolicyPage />} />
          <Route path="contact" element={<ContactPage />} />
          <Route path="flowers" element={<CategoryPage type="flower" />} />
          <Route path="plants" element={<CategoryPage type="plant" />} />
          <Route path="plants/:slug" element={<PlantPage />} />
          <Route path=":legacySlug" element={<PlantPage legacy />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </>
  );
}
