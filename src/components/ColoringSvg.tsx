import React from "react";
import type { ColoringDecoration, ColoringPage, ColoringRegion, ShapeTag } from "../types/coloring";

interface ColoringSvgProps {
  page: ColoringPage;
  fills?: Record<string, string>;
  interactive?: boolean;
  onRegionClick?: (regionId: string, label: string) => void;
  onRegionHover?: (label: string | null) => void;
  className?: string;
}

function renderSvgPrimitive(
  tag: ShapeTag,
  attrs: Record<string, string | number>,
  commonProps: React.SVGProps<SVGElement>,
  key: string,
) {
  const {
    d,
    cx,
    cy,
    r,
    rx,
    ry,
    x,
    y,
    width,
    height,
    points,
    transform,
    strokeWidth,
  } = attrs;

  const mergedStrokeWidth = typeof strokeWidth === "number" ? strokeWidth : commonProps.strokeWidth;

  switch (tag) {
    case "path":
      return (
        <path
          key={key}
          {...(commonProps as React.SVGProps<SVGPathElement>)}
          d={String(d ?? "")}
          transform={transform ? String(transform) : undefined}
          strokeWidth={mergedStrokeWidth}
        />
      );
    case "circle":
      return (
        <circle
          key={key}
          {...(commonProps as React.SVGProps<SVGCircleElement>)}
          cx={cx}
          cy={cy}
          r={r}
          transform={transform ? String(transform) : undefined}
          strokeWidth={mergedStrokeWidth}
        />
      );
    case "ellipse":
      return (
        <ellipse
          key={key}
          {...(commonProps as React.SVGProps<SVGEllipseElement>)}
          cx={cx}
          cy={cy}
          rx={rx}
          ry={ry}
          transform={transform ? String(transform) : undefined}
          strokeWidth={mergedStrokeWidth}
        />
      );
    case "rect":
      return (
        <rect
          key={key}
          {...(commonProps as React.SVGProps<SVGRectElement>)}
          x={x}
          y={y}
          width={width}
          height={height}
          rx={rx}
          ry={ry}
          transform={transform ? String(transform) : undefined}
          strokeWidth={mergedStrokeWidth}
        />
      );
    case "polygon":
      return (
        <polygon
          key={key}
          {...(commonProps as React.SVGProps<SVGPolygonElement>)}
          points={String(points ?? "")}
          transform={transform ? String(transform) : undefined}
          strokeWidth={mergedStrokeWidth}
        />
      );
    default:
      return null;
  }
}

export const ColoringSvg: React.FC<ColoringSvgProps> = ({
  page,
  fills = {},
  interactive = false,
  onRegionClick,
  onRegionHover,
  className = "w-full h-full block",
}) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={page.viewBox || "0 0 800 600"}
      className={className}
      role="img"
      aria-label={page.title}
    >
      <rect x="0" y="0" width="800" height="600" fill="#FFFFFF" />
      {page.regions.map((region: ColoringRegion) => {
        const fillColor = fills[region.id] || "#FFFFFF";
        const props: React.SVGProps<SVGElement> & { "data-region-id"?: string } = {
          "data-region-id": region.id,
          fill: fillColor,
          stroke: "#1E293B",
          strokeWidth: interactive ? 4.2 : 4,
          strokeLinecap: "round",
          strokeLinejoin: "round",
          className: interactive ? "coloring-region coloring-region-fillable" : undefined,
          "aria-label": interactive ? region.label : undefined,
          onClick: interactive
            ? (e) => {
                e.stopPropagation();
                onRegionClick?.(region.id, region.label);
              }
            : undefined,
          onMouseEnter: interactive ? () => onRegionHover?.(region.label) : undefined,
          onMouseLeave: interactive ? () => onRegionHover?.(null) : undefined,
        };
        return renderSvgPrimitive(region.tag, region.attrs, props, region.id);
      })}
      {(page.decorations || []).map((deco: ColoringDecoration, idx: number) => {
        const props: React.SVGProps<SVGElement> = {
          fill: deco.filled ? "#1E293B" : "none",
          stroke: deco.filled ? "none" : "#1E293B",
          strokeWidth: 3.6,
          strokeLinecap: "round",
          strokeLinejoin: "round",
          pointerEvents: "none",
        };
        return renderSvgPrimitive(deco.tag, deco.attrs, props, `deco-${idx}`);
      })}
    </svg>
  );
};
