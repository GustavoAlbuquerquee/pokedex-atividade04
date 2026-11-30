import "./TypeBadge.css";

export default function TypeBadge({ type, size = "md", variant = "soft", as: Tag = "span" }) {
  return (
    <Tag
      className={`type-badge type-badge--${size} type-badge--${variant}`}
      style={{ "--type-rgb": type.rgb, "--type-ink": type.ink }}
      title={`Tipo ${type.label}`}
    >
      <span className="type-badge__dot" aria-hidden="true" />
      {type.label}
    </Tag>
  );
}
