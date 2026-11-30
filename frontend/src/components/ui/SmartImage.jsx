import { useState } from "react";
import fallbackImage from "../../assets/sem-imagem.svg";
import "./SmartImage.css";

export default function SmartImage({
  sources,
  alt,
  className = "",
  width,
  height,
  eager = false,
  pixelated = false,
  fallback = null,
}) {
  const list = (Array.isArray(sources) ? sources : [sources]).filter(Boolean);
  const [index, setIndex] = useState(0);
  const [loaded, setLoaded] = useState(false);

  const exhausted = index >= list.length;

  if (exhausted && fallback) return fallback;

  const src = exhausted ? fallbackImage : list[index];

  return (
    <img
      key={src}
      className={`smart-image${loaded ? " is-loaded" : ""}${pixelated && !exhausted ? " is-pixelated" : ""}${className ? ` ${className}` : ""}`}
      src={src}
      alt={alt}
      width={width}
      height={height}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      draggable="false"
      onLoad={() => setLoaded(true)}
      onError={() => setIndex((current) => current + 1)}
    />
  );
}
