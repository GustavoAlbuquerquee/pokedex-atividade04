import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import DeletePokemonDialog from "./components/pokemon/DeletePokemonDialog";
import PokemonDetails from "./components/pokemon/PokemonDetails";
import PokemonForm from "./components/pokemon/PokemonForm";
import AppShell from "./components/layout/AppShell";
import Icon from "./components/ui/Icon";
import Modal from "./components/ui/Modal";
import { APP, STORAGE_KEYS } from "./config/appConfig";
import useCompare from "./hooks/useCompare";
import useFavorites from "./hooks/useFavorites";
import useHashRoute from "./hooks/useHashRoute";
import useLocalStorage, { TEXT_CODEC } from "./hooks/useLocalStorage";
import { useDataVersion } from "./hooks/usePokedexData";
import useSearchHistory from "./hooks/useSearchHistory";
import useTheme from "./hooks/useTheme";
import {
  createPokemon,
  deletePokemon,
  fetchNextPokemonId,
  updatePokemon,
} from "./services/pokedexApi";
import {
  allPokemon,
  allPokemonIds,
  allTrainers,
  loadFromApi,
  pokemonById,
  trainersOf,
  typeCatalog,
} from "./services/pokedexRepository";
import AboutView from "./views/AboutView";
import CompareView from "./views/CompareView";
import FavoritesView from "./views/FavoritesView";
import PokedexView from "./views/PokedexView";
import StatsView from "./views/StatsView";
import TrainersView from "./views/TrainersView";
import "./App.css";

const LIST_VIEWS = new Set(["pokedex", "favoritos", "treinadores", "estatisticas", "comparar"]);

const PAGE_META = {
  pokedex: { title: "Pokédex", subtitle: "Pokémon servidos pela API Spring Boot + MongoDB" },
  favoritos: { title: "Favoritos", subtitle: "Salvos neste navegador" },
  comparar: { title: "Comparar", subtitle: "Dois Pokémon, atributo por atributo" },
  treinadores: { title: "Treinadores", subtitle: "Insígnias e times do arquivo de dados" },
  estatisticas: { title: "Estatísticas", subtitle: "Leitura geral do acervo" },
  sobre: { title: "Sobre", subtitle: `${APP.name} · ${APP.author}` },
};

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const favorites = useFavorites();
  const compare = useCompare();
  const searchHistory = useSearchHistory();
  const { route, navigate, replace } = useHashRoute();
  useDataVersion();
  const pokemonList = allPokemon();
  const trainerCount = allTrainers().length;

  const [editor, setEditor] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [notice, setNotice] = useState("");

  const [storedView, setStoredView] = useLocalStorage(
    STORAGE_KEYS.density,
    "grid",
    TEXT_CODEC,
  );
  const view = storedView === "list" ? "list" : "grid";

  const [detailsContext, setDetailsContext] = useState({
    order: allPokemonIds(),
    returnPath: "pokedex",
  });

  const [pendingType, setPendingType] = useState(null);

  const isDetails = route.view === "pokemon";
  const openPokemon = isDetails ? pokemonById(route.param) : null;

  const detailsOrder = useMemo(() => {
    if (!openPokemon) return allPokemonIds();
    return detailsContext.order.includes(openPokemon.id)
      ? detailsContext.order
      : allPokemonIds();
  }, [openPokemon, detailsContext.order]);

  const activeView = useMemo(() => {
    if (isDetails) {
      const base = detailsContext.returnPath.split("/")[0];
      return LIST_VIEWS.has(base) ? base : "pokedex";
    }
    return PAGE_META[route.view] ? route.view : "pokedex";
  }, [isDetails, route.view, detailsContext.returnPath]);

  const lastView = useRef(activeView);
  useEffect(() => {
    if (lastView.current === activeView) return;
    lastView.current = activeView;
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [activeView]);

  const currentPath = useMemo(
    () => (route.segments.length > 0 ? route.segments.join("/") : "pokedex"),
    [route.segments],
  );

  const openDetails = useCallback(
    (id, order = allPokemonIds()) => {
      const list = order.length > 0 ? [...new Set(order)] : allPokemonIds();
      setDetailsContext((current) => ({
        order: list,
        returnPath: route.view === "pokemon" ? current.returnPath : currentPath,
      }));
      navigate(`pokemon/${id}`);
    },
    [navigate, route.view, currentPath],
  );

  const closeDetails = useCallback(() => {
    replace(detailsContext.returnPath || "pokedex");
  }, [replace, detailsContext.returnPath]);

  const goToPokemon = useCallback((id) => replace(`pokemon/${id}`), [replace]);

  const openRandom = useCallback(() => {
    const currentId = openPokemon?.id ?? null;
    let pick;
    do {
      pick = pokemonList[Math.floor(Math.random() * pokemonList.length)];
    } while (pick.id === currentId && pokemonList.length > 1);

    if (isDetails) goToPokemon(pick.id);
    else openDetails(pick.id, allPokemonIds());
  }, [openPokemon, isDetails, goToPokemon, openDetails, pokemonList]);

  const filterByType = useCallback(
    (typeName) => {
      setPendingType(typeName);
      navigate("pokedex");
    },
    [navigate],
  );

  const openTrainer = useCallback((trainerId) => navigate(`treinadores/${trainerId}`), [navigate]);

  const goToPokedex = useCallback(() => navigate("pokedex"), [navigate]);

  const toggleCompare = useCallback(
    (id) => (compare.has(id) ? compare.remove(id) : compare.add(id)),
    [compare],
  );

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 3200);
    return () => clearTimeout(timer);
  }, [notice]);

  const openCreate = useCallback(async () => {
    let suggestedId = null;
    try {
      suggestedId = await fetchNextPokemonId();
    } catch {
      suggestedId = null;
    }
    setEditor({ pokemon: null, suggestedId });
  }, []);

  const openEdit = useCallback((pokemon) => setEditor({ pokemon }), []);
  const closeEditor = useCallback(() => setEditor(null), []);
  const askDelete = useCallback((pokemon) => setToDelete(pokemon), []);
  const cancelDelete = useCallback(() => setToDelete(null), []);

  async function savePokemon(payload) {
    const editing = editor?.pokemon ?? null;
    const saved = editing
      ? await updatePokemon(editing.id, payload)
      : await createPokemon(payload);
    await loadFromApi();
    setEditor(null);
    if (editing) {
      setNotice(`${saved.name} atualizado no MongoDB`);
    } else {
      setNotice(`${saved.name} cadastrado com o número #${saved.id}`);
      openDetails(saved.id, allPokemonIds());
    }
  }

  async function confirmDelete() {
    const target = toDelete;
    await deletePokemon(target.id);
    setToDelete(null);
    if (isDetails && Number(route.param) === target.id) closeDetails();
    if (favorites.isFavorite(target.id)) favorites.toggleFavorite(target.id);
    if (compare.has(target.id)) compare.remove(target.id);
    await loadFromApi();
    setNotice(`${target.name} excluído`);
  }

  const navItems = useMemo(
    () => [
      { id: "pokedex", label: "Pokédex", shortLabel: "Pokédex", icon: "pokeball" },
      { id: "favoritos", label: "Favoritos", icon: "star", count: favorites.count, badge: true },
      { id: "comparar", label: "Comparar", icon: "scales", count: compare.count, badge: true },
      { id: "treinadores", label: "Treinadores", shortLabel: "Treinos", icon: "users", count: trainerCount },
      { id: "estatisticas", label: "Estatísticas", shortLabel: "Dados", icon: "chart" },
      { id: "sobre", label: "Sobre", icon: "info", secondary: true },
    ],
    [favorites.count, compare.count, trainerCount],
  );

  const browserProps = {
    favoriteIds: favorites.favoriteIds,
    compareIds: compare.slots,
    onOpen: openDetails,
    onToggleFavorite: favorites.toggleFavorite,
    onToggleCompare: toggleCompare,
    searchHistory: searchHistory.history,
    onRememberSearch: searchHistory.remember,
    onClearSearchHistory: searchHistory.clear,
    view,
    onViewChange: setStoredView,
  };

  function renderView() {
    switch (activeView) {
      case "favoritos":
        return (
          <FavoritesView
            {...browserProps}
            onGoToPokedex={goToPokedex}
            onClearFavorites={favorites.clearFavorites}
          />
        );
      case "comparar":
        return (
          <CompareView
            compare={compare}
            onOpenPokemon={(id) => openDetails(id, allPokemonIds())}
            onGoToPokedex={goToPokedex}
          />
        );
      case "treinadores":
        return (
          <TrainersView
            highlightId={route.view === "treinadores" ? route.param : null}
            onOpenPokemon={openDetails}
          />
        );
      case "estatisticas":
        return (
          <StatsView
            favoriteCount={favorites.count}
            onSelectType={filterByType}
            onOpenPokemon={(id) => openDetails(id, allPokemonIds())}
          />
        );
      case "sobre":
        return <AboutView />;
      default:
        return (
          <PokedexView
            {...browserProps}
            onRandom={openRandom}
            onCreate={openCreate}
            externalTypeFilter={pendingType}
            onExternalTypeFilterApplied={() => setPendingType(null)}
          />
        );
    }
  }

  const meta = PAGE_META[activeView] ?? PAGE_META.pokedex;

  return (
    <>
      <AppShell
        items={navItems}
        current={activeView}
        onNavigate={navigate}
        theme={theme}
        onToggleTheme={toggleTheme}
        onRandom={openRandom}
        title={meta.title}
        subtitle={meta.subtitle}
      >
        {renderView()}
      </AppShell>

      <Modal
        open={Boolean(openPokemon || editor || toDelete)}
        onClose={editor ? closeEditor : toDelete ? cancelDelete : closeDetails}
        labelledBy={editor ? "pokemon-form-title" : toDelete ? "delete-title" : "details-title"}
        size={editor || toDelete ? "md" : "lg"}
        closeLabel={editor ? "Fechar formulário" : toDelete ? "Cancelar exclusão" : "Fechar detalhes"}
      >
        {editor ? (
          <PokemonForm
            key={editor.pokemon?.id ?? "novo"}
            pokemon={editor.pokemon}
            suggestedId={editor.suggestedId}
            types={typeCatalog()}
            titleId="pokemon-form-title"
            onSubmit={savePokemon}
            onCancel={closeEditor}
          />
        ) : toDelete ? (
          <DeletePokemonDialog
            pokemon={toDelete}
            trainerCount={trainersOf(toDelete.id).length}
            titleId="delete-title"
            onConfirm={confirmDelete}
            onCancel={cancelDelete}
          />
        ) : (
          openPokemon && (
            <PokemonDetails
              pokemon={openPokemon}
              order={detailsOrder}
              titleId="details-title"
              favorite={favorites.isFavorite(openPokemon.id)}
              inCompare={compare.has(openPokemon.id)}
              onToggleFavorite={favorites.toggleFavorite}
              onToggleCompare={toggleCompare}
              onNavigate={goToPokemon}
              onOpenPokemon={goToPokemon}
              onOpenTrainer={openTrainer}
              onFilterType={filterByType}
              onEdit={openEdit}
              onDelete={askDelete}
            />
          )
        )}
      </Modal>

      {notice && (
        <p className="app-notice" role="status">
          <Icon name="check" size={16} />
          {notice}
        </p>
      )}
    </>
  );
}
