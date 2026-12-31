import PrivacyAnalytics from "./components/PrivacyAnalytics.jsx";
import { Route, Routes } from "react-router-dom";
import GardenRoute from "./garden/GardenRoute.jsx";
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
import ContactPage from "./pages/ContactPage.jsx";
import PlantPage from "./pages/PlantPage.jsx";
import SavedPlantsPage from "./pages/SavedPlantsPage.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";
import AnswerGuide from "./components/AnswerGuide.jsx";
import ToolOverview from "./components/ToolOverview.jsx";
import { standaloneAnswerPaths } from "./data/answerGuides.js";
import { canonicalPaths, origin } from "./utils/meta.js";

export default function App({ ToolPage, plantProfile }) {
  return (
    <>
      <ScrollToTop />
      <PrivacyAnalytics publicPaths={canonicalPaths} origin={origin} />
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<HomePage />} />
          {toolRoutes.map(({ path }) => (
            <Route key={path} path={path} element={<>
              {ToolPage && <ToolPage />}
              {path === "/floraview" ? <div className="container"><AnswerGuide path={path} /></div> : <ToolOverview path={path} />}
            </>} />
          ))}
          {standaloneAnswerPaths.map(path => <Route key={path} path={path} element={<AnswerGuide path={path} standalone />} />)}
          <Route path="best-indoor-plants" element={<IndoorPlantsPage />} />
          <Route path="low-maintenance-plants" element={<LowMaintenancePlantsPage />} />
          <Route path="my-garden" element={<GardenRoute />} />
          <Route path="saved-plants" element={<SavedPlantsPage />} />
          <Route path="blog" element={<BlogPage />} />
          <Route path="blog/:slug" element={<BlogArticlePage />} />
          <Route path="about" element={<AboutPage />} />
          <Route path="ai-policy" element={<AiPolicyPage />} />
          <Route path="contact" element={<ContactPage />} />
          <Route path="flowers" element={<CategoryPage type="flower" />} />
          <Route path="plants" element={<CategoryPage type="plant" />} />
          <Route path="plants/:slug" element={<PlantPage profile={plantProfile} />} />
          <Route path=":legacySlug" element={<PlantPage profile={plantProfile} />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </>
  );
}
