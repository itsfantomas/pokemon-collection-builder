import { PokemonSummary } from '../types/pokemon.types';
import PokemonCard from './PokemonCard';
import './PokemonGrid.css';

interface PokemonGridProps {
  pokemon: PokemonSummary[];
  selectedIds: number[];
  onToggle: (pokemon: PokemonSummary) => void;
  readOnly?: boolean;
}

export default function PokemonGrid({
  pokemon,
  selectedIds,
  onToggle,
  readOnly = false,
}: PokemonGridProps) {
  if (pokemon.length === 0) {
    return (
      <div className="pokemon-grid__empty">
        <span className="pokemon-grid__empty-icon">🔍</span>
        <p>No Pokémon found</p>
      </div>
    );
  }

  return (
    <div className="pokemon-grid">
      {pokemon.map((p) => (
        <PokemonCard
          key={p.id}
          pokemon={p}
          isSelected={selectedIds.includes(p.id)}
          onToggle={onToggle}
          disabled={readOnly}
        />
      ))}
    </div>
  );
}
