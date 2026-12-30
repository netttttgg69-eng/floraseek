import { CardGrid } from "../components/ui.jsx";
import { useLanguage } from "../i18n/context.js";
import { Flower2, Sprout } from "lucide-react";
import { Link } from "react-router-dom";
import PlantCard from "../components/PlantCard.jsx";
import SectionHeader from "../components/SectionHeader.jsx";
import { plants } from "../data/plants.js";

export default function CategoryPage({ type }) {
  const { t } = useLanguage();
  const isFlower = type === "flower";
  const categoryPlants = plants.filter((plant) => plant.type === type);
  const title = isFlower ? "Flowers" : "Plants";
  const Icon = isFlower ? Flower2 : Sprout;

  return (
    <section className="page-section">
      <div className="container">
        <div className="page-heading">
          <p className="eyebrow">
            <Icon size={16} aria-hidden="true" />
            {t("Category")}
          </p>
          <h1>{t(title)}</h1>
          <p>{isFlower ? t("Compare flowers by climate and care needs, then open a profile for planting advice.") : t("Explore houseplants, succulents, trees and edible plants by climate and growing difficulty.")}</p>
        </div>

        <SectionHeader title={t("{title} profiles", { title: t(title) })}>
          {t("Open any card to view its summary, difficulty, climate, type, and related plants.")}
        </SectionHeader>

        <CardGrid>
          {categoryPlants.map((plant) => (
            <PlantCard key={plant.id} plant={plant} />
          ))}
        </CardGrid>
        {!isFlower && <section className="section">
          <h2>{t("Growing techniques")}</h2>
          <ul className="guide-links">
            {plants.filter(plant => plant.type === "technique").map(plant => (
              <li key={plant.id}><Link to={"/plants/" + plant.slug}>{t(plant.name)}</Link></li>
            ))}
          </ul>
        </section>}
      </div>
    </section>
  );
}
