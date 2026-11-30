import Icon from "./Icon";
import "./FavoriteButton.css";

export default function FavoriteButton({
  pokemonName,
  active,
  onToggle,
  size = "md",
  className = "",
}) {
  const label = active
    ? `Remover ${pokemonName} dos favoritos`
    : `Adicionar ${pokemonName} aos favoritos`;

  return (
    <button
      type="button"
      className={`favorite favorite--${size}${active ? " is-active" : ""}${className ? ` ${className}` : ""}`}
      aria-pressed={active}
      aria-label={label}
      title={label}
      onClick={(event) => {
        event.stopPropagation();
        onToggle();
      }}
    >
      <Icon name="star" size={size === "sm" ? 15 : 18} filled={active} />
    </button>
  );
}
