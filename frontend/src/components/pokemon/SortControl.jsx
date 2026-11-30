import { useId } from "react";
import { SORT_FIELDS } from "../../services/pokedexQuery";
import Icon from "../ui/Icon";
import "./SortControl.css";

export default function SortControl({ sort, onFieldChange, onToggleDirection }) {
  const id = useId();
  const ascending = sort.direction === "asc";

  return (
    <div className="sort-control">
      <label className="visually-hidden" htmlFor={id}>
        Ordenar por
      </label>

      <div className="sort-control__select">
        <Icon name="sliders" size={16} className="sort-control__icon" />
        <select
          id={id}
          value={sort.field}
          onChange={(event) => onFieldChange(event.target.value)}
        >
          {SORT_FIELDS.map((field) => (
            <option key={field.value} value={field.value}>
              {field.label}
            </option>
          ))}
        </select>
        <Icon name="chevronDown" size={14} className="sort-control__caret" />
      </div>

      <button
        type="button"
        className="btn btn--icon sort-control__direction"
        onClick={onToggleDirection}
        aria-label={
          ascending
            ? "Ordem crescente. Clique para inverter para decrescente."
            : "Ordem decrescente. Clique para inverter para crescente."
        }
        title={ascending ? "Crescente" : "Decrescente"}
      >
        <Icon name={ascending ? "arrowUp" : "arrowDown"} size={16} />
      </button>
    </div>
  );
}
