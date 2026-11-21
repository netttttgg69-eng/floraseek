import { ArrowDownToLine, ArrowUpToLine, Minus, Plus, RotateCcw, RotateCw, Trash2, Undo2 } from "lucide-react";
import { useLanguage } from "../i18n/context.js";

export default function PlantTools({ item, index, total, change, reorder, remove }) {
  const { t } = useLanguage();
  function button(Icon, label, action, disabled) {
    return <button type="button" title={t(label)} aria-label={t(label)} disabled={!item || disabled}
      onClick={action}><Icon size={17} aria-hidden="true" /></button>;
  }
  return <div className="fv-tools" role="group" aria-label={t("Plant controls")}>
    <div><span>{t("Size")}</span>
      {button(Minus, "Make smaller", () => change({ size: Math.max(0.08, item.size / 1.15) }), item?.size <= 0.08)}
      {button(Plus, "Make larger", () => change({ size: Math.min(2, item.size * 1.15) }), item?.size >= 2)}
    </div>
    <div><span>{t("Rotate")}</span>
      {button(RotateCcw, "Rotate left", () => change({ rotation: item.rotation - 15 }))}
      {button(RotateCw, "Rotate right", () => change({ rotation: item.rotation + 15 }))}
    </div>
    <div><span>{t("Order")}</span>
      {button(ArrowDownToLine, "Move backward", () => reorder(-1), index < 1)}
      {button(ArrowUpToLine, "Move forward", () => reorder(1), index === total - 1)}
    </div>
    <div>{button(Undo2, "Reset plant", () => change(item.original))}
      {button(Trash2, "Remove plant", remove)}
    </div>
  </div>;
}
