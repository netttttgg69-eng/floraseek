import { Analytics } from "@vercel/analytics/react";
import { Route, Routes } from "react-router-dom";
import Layout from "./components/Layout.jsx";
import ScrollToTop from "./components/ScrollToTop.jsx";
import AboutPage from "./pages/AboutPage.jsx";
import AiPolicyPage from "./pages/AiPolicyPage.jsx";
import BlogArticlePage from "./pages/BlogArticlePage.jsx";
import BlogPage from "./pages/BlogPage.jsx";
import HomePage from "./pages/HomePage.jsx";
import { toolRoutes } from "./toolRoutes.js";
import IndoorPlantsPage from "./pages/IndoorPlantsPage.jsx";
import LowMaintenancePlantsPage from "./pages/LowMaintenancePlantsPage.jsx";
import CategoryPage from "./pages/CategoryPage.jsx";
import ComparePage from "./pages/ComparePage.jsx";
import ContactPage from "./pages/ContactPage.jsx";
import FindMyPlantPage from "./pages/FindMyPlantPage.jsx";
import PlantPage from "./pages/PlantPage.jsx";
import SavedPlantsPage from "./pages/SavedPlantsPage.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";

export default function App({ ToolPage }) {
  return (
    <>
      <ScrollToTop />
      <Analytics />
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<HomePage />} />
          {toolRoutes.map(({ path }) => (
            <Route key={path} path={path} element={ToolPage && <ToolPage />} />
          ))}
          <Route path="best-indoor-plants" element={<IndoorPlantsPage />} />
          <Route path="low-maintenance-plants" element={<LowMaintenancePlantsPage />} />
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
