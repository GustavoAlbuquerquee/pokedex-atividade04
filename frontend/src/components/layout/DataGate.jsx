import usePokedexData from "../../hooks/usePokedexData";
import { API_URL } from "../../services/pokedexApi";
import "./ErrorBoundary.css";
import "./DataGate.css";

export default function DataGate({ children }) {
  const { status, error, reload } = usePokedexData();

  if (status === "ready") return children;

  if (status === "loading") {
    return (
      <div className="crash" role="status" aria-live="polite">
        <div className="crash__panel data-gate">
          <span className="data-gate__spinner" aria-hidden="true" />
          <h1 className="crash__title">Carregando a Pokédex</h1>
          <p className="crash__text">Buscando Pokémon, tipos e treinadores na API ({API_URL}).</p>
        </div>
      </div>
    );
  }

  return (
    <div className="crash" role="alert">
      <div className="crash__panel">
        <h1 className="crash__title">Não foi possível carregar os dados</h1>
        <p className="crash__text">
          A Pokédex agora lê os dados da API Spring Boot, que por sua vez consulta o MongoDB.
          Confira se o backend está rodando e se a variável MONGODB_URI está configurada.
        </p>
        <pre className="crash__detail">{String(error?.message ?? error)}</pre>
        <div className="crash__actions">
          <button type="button" className="btn btn--primary" onClick={reload}>
            Tentar novamente
          </button>
        </div>
      </div>
    </div>
  );
}
