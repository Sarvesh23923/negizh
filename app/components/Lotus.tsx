/* Line-art lotus in the spirit of the Negizh mark. Drawn with
   currentColor strokes so it can sit in the nav or bloom in the hero. */
export function Lotus({
  className,
  withStem = false,
}: {
  className?: string;
  withStem?: boolean;
}) {
  return (
    <svg
      viewBox={withStem ? "0 0 120 150" : "12 10 96 80"}
      className={`lotus ${className ?? ""}`}
      aria-hidden
      style={{ color: "inherit" }}
    >
      <g style={{ stroke: "currentColor" }}>
        {/* outer petals */}
        <path className="petal petal-l" d="M60 74C40 72 25 60 18 43c17 1 33 13 42 31Z" />
        <path className="petal petal-r" d="M60 74c20-2 35-14 42-31-17 1-33 13-42 31Z" />
        {/* inner petals */}
        <path className="petal petal-l" d="M60 72C47 62 40 46 42 28c10 9 17 25 18 44Z" />
        <path className="petal petal-r" d="M60 72c13-10 20-26 18-44-10 9-17 25-18 44Z" />
        {/* centre petal and vein */}
        <path d="M60 16c11 16 12 37 0 56-12-19-11-40 0-56Z" />
        <path d="M60 30v32" />
        {/* sepals */}
        <path d="M36 76c12 7 36 7 48 0-7 10-41 10-48 0Z" />
        {withStem && <path d="M60 83c-1 20 2 42 0 67" />}
      </g>
    </svg>
  );
}
