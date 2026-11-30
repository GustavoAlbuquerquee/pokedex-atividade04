import { useMemo, useState } from "react";
import { STAT_MAX } from "../../config/appConfig";
import { TYPELESS } from "../../domain/pokemonTypes";
import { STATS } from "../../domain/stats";
import Icon from "../ui/Icon";
import "./PokemonForm.css";

function initialValues(pokemon, suggestedId) {
  if (!pokemon) {
    return {
      id: suggestedId ? String(suggestedId) : "",
      name: "",
      imageUrl: "",
      type1: "",
      type2: "",
      ...Object.fromEntries(STATS.map((stat) => [stat.key, "50"])),
    };
  }
  const names = pokemon.types.map((t) => t.name).filter((name) => name !== TYPELESS.name);
  return {
    id: String(pokemon.id),
    name: pokemon.name,
    imageUrl: pokemon.imageUrl ?? "",
    type1: names[0] ?? "",
    type2: names[1] ?? "",
    ...Object.fromEntries(STATS.map((stat) => [stat.key, String(pokemon.stats[stat.key])])),
  };
}

function validate(values, isEdit) {
  const errors = {};
  if (!isEdit && values.id !== "") {
    const id = Number(values.id);
    if (!Number.isInteger(id) || id < 1) errors.id = "Informe um número inteiro positivo";
  }
  if (!values.name.trim()) errors.name = "O nome é obrigatório";
  else if (values.name.trim().length > 40) errors.name = "Use no máximo 40 caracteres";
  if (values.imageUrl.trim() && !/^https?:\/\//i.test(values.imageUrl.trim())) {
    errors.imageUrl = "A URL deve começar com http:// ou https://";
  }
  if (values.type2 && !values.type1) errors.type1 = "Escolha o tipo principal primeiro";
  if (values.type2 && values.type2 === values.type1) errors.type2 = "Os dois tipos são iguais";
  for (const stat of STATS) {
    const value = Number(values[stat.key]);
    if (values[stat.key] === "" || !Number.isInteger(value) || value < 1 || value > STAT_MAX) {
      errors[stat.key] = `Entre 1 e ${STAT_MAX}`;
    }
  }
  return errors;
}

function toPayload(values, isEdit) {
  const payload = {
    name: values.name.trim(),
    types: [values.type1, values.type2].filter(Boolean),
    ...Object.fromEntries(STATS.map((stat) => [stat.key, Number(values[stat.key])])),
  };
  if (!isEdit && values.id !== "") payload.id = Number(values.id);
  if (values.imageUrl.trim()) payload.imageUrl = values.imageUrl.trim();
  return payload;
}

export default function PokemonForm({ pokemon, suggestedId, types, titleId, onSubmit, onCancel }) {
  const isEdit = Boolean(pokemon);
  const [values, setValues] = useState(() => initialValues(pokemon, suggestedId));
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [saving, setSaving] = useState(false);

  const options = useMemo(() => types.filter((type) => type.name !== TYPELESS.name), [types]);

  function change(field) {
    return (event) => {
      const { value } = event.target;
      setValues((current) => ({ ...current, [field]: value }));
      setErrors((current) => (current[field] ? { ...current, [field]: undefined } : current));
      setServerError("");
    };
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const found = validate(values, isEdit);
    setErrors(found);
    setServerError("");
    if (Object.values(found).some(Boolean)) return;

    setSaving(true);
    try {
      await onSubmit(toPayload(values, isEdit));
    } catch (error) {
      setServerError(error.message);
      setErrors(error.fields ?? {});
      setSaving(false);
    }
  }

  const fieldError = (field) =>
    errors[field] ? (
      <span className="pokemon-form__error" id={`pf-${field}-error`}>
        {errors[field]}
      </span>
    ) : null;

  const describedBy = (field) => (errors[field] ? `pf-${field}-error` : undefined);

  return (
    <form className="pokemon-form" onSubmit={handleSubmit} noValidate>
      <header className="pokemon-form__head">
        <p className="eyebrow">{isEdit ? `Editando #${pokemon.number}` : "Novo registro"}</p>
        <h2 className="pokemon-form__title" id={titleId}>
          {isEdit ? `Editar ${pokemon.name}` : "Cadastrar Pokémon"}
        </h2>
        <p className="pokemon-form__lead">
          Os dados são enviados para a API REST e gravados no MongoDB.
        </p>
      </header>

      {serverError && (
        <p className="pokemon-form__alert" role="alert">
          <Icon name="info" size={16} />
          {serverError}
        </p>
      )}

      <div className="pokemon-form__grid">
        <label className="pokemon-form__field pokemon-form__field--id">
          <span className="pokemon-form__label">Número (ID)</span>
          <input
            className="pokemon-form__input numeric"
            name="id"
            type="number"
            min="1"
            inputMode="numeric"
            value={values.id}
            onChange={change("id")}
            disabled={isEdit}
            placeholder="Automático"
            aria-invalid={Boolean(errors.id)}
            aria-describedby={describedBy("id")}
          />
          {fieldError("id")}
        </label>

        <label className="pokemon-form__field pokemon-form__field--name">
          <span className="pokemon-form__label">Nome</span>
          <input
            className="pokemon-form__input"
            name="name"
            type="text"
            value={values.name}
            onChange={change("name")}
            maxLength={40}
            required
            aria-invalid={Boolean(errors.name)}
            aria-describedby={describedBy("name")}
          />
          {fieldError("name")}
        </label>

        <label className="pokemon-form__field">
          <span className="pokemon-form__label">Tipo principal</span>
          <select
            className="pokemon-form__input"
            name="type1"
            value={values.type1}
            onChange={change("type1")}
            aria-invalid={Boolean(errors.type1)}
            aria-describedby={describedBy("type1")}
          >
            <option value="">Sem tipo</option>
            {options.map((type) => (
              <option key={type.id} value={type.name}>
                {type.label}
              </option>
            ))}
          </select>
          {fieldError("type1")}
        </label>

        <label className="pokemon-form__field">
          <span className="pokemon-form__label">Tipo secundário</span>
          <select
            className="pokemon-form__input"
            name="type2"
            value={values.type2}
            onChange={change("type2")}
            aria-invalid={Boolean(errors.type2)}
            aria-describedby={describedBy("type2")}
          >
            <option value="">Nenhum</option>
            {options.map((type) => (
              <option key={type.id} value={type.name}>
                {type.label}
              </option>
            ))}
          </select>
          {fieldError("type2") ?? fieldError("types")}
        </label>

        <label className="pokemon-form__field pokemon-form__field--wide">
          <span className="pokemon-form__label">URL da imagem (opcional)</span>
          <input
            className="pokemon-form__input"
            name="imageUrl"
            type="url"
            value={values.imageUrl}
            onChange={change("imageUrl")}
            placeholder="Em branco usa a arte oficial pelo número"
            aria-invalid={Boolean(errors.imageUrl)}
            aria-describedby={describedBy("imageUrl")}
          />
          {fieldError("imageUrl")}
        </label>
      </div>

      <fieldset className="pokemon-form__stats">
        <legend className="pokemon-form__label">Atributos base (1 a {STAT_MAX})</legend>
        {STATS.map((stat) => (
          <label key={stat.key} className="pokemon-form__field">
            <span className="pokemon-form__stat-label">
              <Icon name={stat.icon} size={14} />
              {stat.label}
            </span>
            <input
              className="pokemon-form__input numeric"
              name={stat.key}
              type="number"
              min="1"
              max={STAT_MAX}
              inputMode="numeric"
              value={values[stat.key]}
              onChange={change(stat.key)}
              aria-invalid={Boolean(errors[stat.key])}
              aria-describedby={describedBy(stat.key)}
            />
            {fieldError(stat.key)}
          </label>
        ))}
      </fieldset>

      <footer className="pokemon-form__actions">
        <button type="button" className="btn btn--ghost" onClick={onCancel} disabled={saving}>
          Cancelar
        </button>
        <button type="submit" className="btn btn--primary" disabled={saving}>
          <Icon name={isEdit ? "check" : "plus"} size={16} />
          {saving ? "Salvando..." : isEdit ? "Salvar alterações" : "Cadastrar"}
        </button>
      </footer>
    </form>
  );
}
