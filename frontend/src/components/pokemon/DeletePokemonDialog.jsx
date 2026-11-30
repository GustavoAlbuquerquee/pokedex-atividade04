import { useState } from "react";
import { plural } from "../../utils/text";
import Icon from "../ui/Icon";
import "./PokemonForm.css";

export default function DeletePokemonDialog({ pokemon, trainerCount, titleId, onConfirm, onCancel }) {
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  async function confirm() {
    setDeleting(true);
    setError("");
    try {
      await onConfirm();
    } catch (err) {
      setError(err.message);
      setDeleting(false);
    }
  }

  return (
    <div className="confirm-dialog">
      <h2 className="confirm-dialog__title" id={titleId}>
        Excluir {pokemon.name}?
      </h2>
      <p className="confirm-dialog__text">
        O registro #{pokemon.number} será removido do MongoDB pela API.
        {trainerCount > 0 &&
          ` Ele também sai do time de ${plural(trainerCount, "treinador", "treinadores")}.`}
      </p>

      {error && (
        <p className="pokemon-form__alert" role="alert">
          <Icon name="info" size={16} />
          {error}
        </p>
      )}

      <div className="confirm-dialog__actions">
        <button type="button" className="btn btn--ghost" onClick={onCancel} disabled={deleting}>
          Cancelar
        </button>
        <button type="button" className="btn btn--danger" onClick={confirm} disabled={deleting}>
          <Icon name="trash" size={16} />
          {deleting ? "Excluindo..." : "Excluir"}
        </button>
      </div>
    </div>
  );
}
