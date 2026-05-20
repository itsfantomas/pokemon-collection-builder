import { PokemonSummary } from '../types/pokemon.types';
import './PokemonCard.css';

const TYPE_COLORS: Record<string, string> = {
  fire: '#F08030',
  water: '#6890F0',
  grass: '#78C850',
  electric: '#F8D030',
  psychic: '#F85888',
  ice: '#98D8D8',
  dragon: '#7038F8',
  dark: '#705848',
  fairy: '#EE99AC',
  normal: '#A8A878',
  fighting: '#C03028',
  poison: '#A040A0',
  ground: '#E0C068',
  flying: '#A890F0',
  bug: '#A8B820',
  rock: '#B8A038',
  ghost: '#705898',
  steel: '#B8B8D0',
};

interface PokemonCardProps {
  pokemon: PokemonSummary;
  isSelected: boolean;
  onToggle: (pokemon: PokemonSummary) => void;
  disabled?: boolean;
}

export default function PokemonCard({
  pokemon,
  isSelected,
  onToggle,
  disabled = false,
}: PokemonCardProps) {
  const handleClick = () => {
    if (!disabled) {
      onToggle(pokemon);
    }
  };

  return (
    <button
      className={`pokemon-card ${isSelected ? 'pokemon-card--selected' : ''} ${disabled ? 'pokemon-card--disabled' : ''}`}
      onClick={handleClick}
      disabled={disabled}
      type="button"
      aria-pressed={isSelected}
      aria-label={`${pokemon.name}${isSelected ? ' (selected)' : ''}`}
    >
      {isSelected && (
        <span className="pokemon-card__check" aria-hidden="true">
          ✓
        </span>
      )}
      <div className="pokemon-card__sprite-wrapper">
        <img
          className="pokemon-card__sprite"
          src={pokemon.spriteUrl}
          alt={pokemon.name}
          width={96}
          height={96}
          loading="lazy"
        />
      </div>
      <p className="pokemon-card__name">{pokemon.name}</p>
      <div className="pokemon-card__types">
        {pokemon.types.map((type) => (
          <span
            key={type}
            className="pokemon-card__type-badge"
            style={{ backgroundColor: TYPE_COLORS[type] || '#888' }}
          >
            {type}
          </span>
        ))}
      </div>
      <p className="pokemon-card__weight">{pokemon.weight} hg</p>
    </button>
  );
}
