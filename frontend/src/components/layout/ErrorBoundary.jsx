import { Component } from "react";
import "./ErrorBoundary.css";

export default class ErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error("Erro na interface da Pokédex:", error, info);
  }

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;

    return (
      <div className="crash" role="alert">
        <div className="crash__panel">
          <h1 className="crash__title">Algo quebrou na interface</h1>
          <p className="crash__text">
            A Pokédex encontrou um erro inesperado ao desenhar esta tela. Os seus
            favoritos continuam salvos no navegador.
          </p>

          <pre className="crash__detail">{String(error?.message ?? error)}</pre>

          <div className="crash__actions">
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => {
                window.location.hash = "#/pokedex";
                window.location.reload();
              }}
            >
              Recarregar a Pokédex
            </button>
          </div>
        </div>
      </div>
    );
  }
}
