import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePokemonCatalog } from '../hooks/usePokemonCatalog';
import { useListBuilder } from '../hooks/useListBuilder';
import { createList } from '../api/lists.api';
import { PokemonSummary } from '../types/pokemon.types';
import PokemonGrid from '../components/PokemonGrid';
import SearchBar from '../components/SearchBar';
import FileUploader from '../components/FileUploader';
import ListSummaryBar from '../components/ListSummaryBar';
import './CreateListPage.css';

export default function CreateListPage() {
  const navigate = useNavigate();
  const catalog = usePokemonCatalog();
  const builder = useListBuilder();
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const selectedIds = builder.state.selectedPokemon.map((p) => p.pokemonId);

  const handleToggle = (pokemon: PokemonSummary) => {
    if (builder.isSelected(pokemon.id)) {
      builder.removePokemon(pokemon.id);
    } else {
      builder.addPokemon({
        pokemonId: pokemon.id,
        name: pokemon.name,
        species: pokemon.species,
        weight: pokemon.weight,
        spriteUrl: pokemon.spriteUrl,
      });
    }
  };

  const handleSave = async () => {
    if (!builder.state.validation.isValid || !builder.state.name.trim()) return;
    setSaving(true);
    setSaveError(null);
    try {
      const result = await createList({
        name: builder.state.name.trim(),
        pokemon: builder.state.selectedPokemon,
      });
      navigate(`/lists/${result._id}`);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Failed to save collection');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="create-page fade-in-up">
      {/* Top Section */}
      <div className="create-page__top">
        <div className="create-page__top-left">
          <h2 className="create-page__title">Create New Collection</h2>
          <p className="create-page__subtitle">
            Select Pokémon from the catalog below to build your collection.
          </p>
        </div>
        <div className="create-page__top-right">
          <FileUploader onFileLoaded={builder.loadFromFile} />
        </div>
      </div>

      {saveError && (
        <div className="create-page__error">
          <p>⚠️ {saveError}</p>
        </div>
      )}

      {/* Search */}
      <div className="create-page__search-row">
        <SearchBar value={catalog.search} onChange={catalog.setSearch} />
        <span className="create-page__result-count">
          {catalog.total} Pokémon found
        </span>
      </div>

      {/* Catalog Error */}
      {catalog.error && (
        <div className="create-page__error">
          <p>⚠️ {catalog.error}</p>
        </div>
      )}

      {/* Loading */}
      {catalog.loading && (
        <div className="create-page__loading">
          <div className="spinner" />
          <span>Loading Pokémon…</span>
        </div>
      )}

      {/* Grid */}
      {!catalog.loading && (
        <PokemonGrid
          pokemon={catalog.pokemon}
          selectedIds={selectedIds}
          onToggle={handleToggle}
        />
      )}

      {/* Pagination */}
      {!catalog.loading && catalog.totalPages > 1 && (
        <div className="create-page__pagination">
          <button
            className="create-page__page-btn"
            disabled={catalog.page === 0}
            onClick={() => catalog.setPage(catalog.page - 1)}
          >
            ← Previous
          </button>
          <span className="create-page__page-info">
            Page {catalog.page + 1} of {catalog.totalPages}
          </span>
          <button
            className="create-page__page-btn"
            disabled={catalog.page >= catalog.totalPages - 1}
            onClick={() => catalog.setPage(catalog.page + 1)}
          >
            Next →
          </button>
        </div>
      )}

      {/* Summary Bar */}
      <ListSummaryBar
        validation={builder.state.validation}
        pokemonCount={builder.state.selectedPokemon.length}
        onSave={handleSave}
        saving={saving}
        listName={builder.state.name}
        onNameChange={builder.setName}
      />
    </div>
  );
}
