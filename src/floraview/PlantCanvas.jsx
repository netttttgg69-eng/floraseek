import { useLayoutEffect, useRef, useState } from "react";
import { Stage, Layer, Image as CanvasImage, Transformer } from "react-konva/es/ReactKonvaCore";
import "konva/lib/shapes/Image";
import "konva/lib/shapes/Transformer";
import { plantBounds } from "./photo.js";
import { useLanguage } from "../i18n/context.js";

function SelectionControls({ selected, width, height }) {
  const transformer = useRef(null);
  useLayoutEffect(() => {
    const controls = transformer.current;
    const node = selected && controls.getLayer().findOne("#instance-" + selected);
    controls.nodes(node ? [node] : []);
  }, [selected]);
  return <Transformer ref={transformer} enabledAnchors={["top-left", "top-right", "bottom-left", "bottom-right"]}
    keepRatio flipEnabled={false} ignoreStroke rotateAnchorOffset={26} anchorSize={12} anchorCornerRadius={6}
    anchorFill="#f3f8ed" anchorStroke="#35604a" borderStroke="#35604a" borderDash={[5, 3]}
    boundBoxFunc={(oldBox, box) => {
      const size = Math.max(Math.abs(box.width), Math.abs(box.height)) / Math.min(width, height);
      return size < 0.08 || size > 2 ? oldBox : box;
    }} />;
}

export default function PlantCanvas({ photo, assets, items, selected, onSelect, onChange, onRemove }) {
  const { t } = useLanguage();
  const host = useRef(null);
  const [viewport, setViewport] = useState({ width: 0, height: 0 });
  useLayoutEffect(() => {
    const observer = new ResizeObserver(([{ contentRect }]) => {
      setViewport({ width: contentRect.width, height: contentRect.height });
    });
    observer.observe(host.current);
    return () => observer.disconnect();
  }, []);
  const scale = Math.min(viewport.width / photo.width, viewport.height / photo.height);
  const width = photo.width * scale, height = photo.height * scale;

  function keyboard(event) {
    const item = items.find(entry => entry.id === selected);
    if (!item || event.ctrlKey || event.metaKey || event.altKey) return;
    const step = event.shiftKey ? 10 : 1;
    const moves = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    if (moves[event.key]) {
      const [dx, dy] = moves[event.key];
      onChange(selected, { x: Math.max(0, Math.min(1, item.x + dx / width)), y: Math.max(0, Math.min(1, item.y + dy / height)) });
    } else if (event.key === "Escape") onSelect(null);
    else if (event.key === "Delete" || event.key === "Backspace") onRemove();
    else return;
    event.preventDefault();
  }

  return (
    <div className="fv-canvas" ref={host} tabIndex={0} role="group" aria-label={t("Photo canvas. Use arrow keys to move the selected plant.")} onKeyDown={keyboard}
      onPointerDown={() => host.current.focus({ preventScroll: true })}>
      {width > 0 && <Stage width={width} height={height}
        onPointerDown={event => { if (event.target === event.target.getStage()) onSelect(null); }}>
        <Layer listening={false}>
          <CanvasImage image={photo.preview} width={width} height={height} />
        </Layer>
        <Layer>
          {items.map(item => {
            const { image } = assets.find(asset => asset.id === item.plantId);
            const box = plantBounds(item, image, width, height);
            return <CanvasImage key={item.id} id={"instance-" + item.id} image={image} {...box}
              offsetX={box.width / 2} offsetY={box.height / 2} rotation={item.rotation} draggable
              onPointerDown={() => onSelect(item.id)}
              dragBoundFunc={p => ({ x: Math.max(0, Math.min(width, p.x)), y: Math.max(0, Math.min(height, p.y)) })}
              onDragEnd={({ target }) => onChange(item.id, { x: target.x() / width, y: target.y() / height })}
              onTransformEnd={({ target }) => {
                const size = item.size * target.scaleX();
                target.scale({ x: 1, y: 1 });
                onChange(item.id, { x: target.x() / width, y: target.y() / height, size, rotation: target.rotation() });
              }} />;
          })}
          <SelectionControls selected={selected} width={width} height={height} />
        </Layer>
      </Stage>}
    </div>
  );
}
