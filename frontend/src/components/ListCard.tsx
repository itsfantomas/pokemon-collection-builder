import { Link } from 'react-router-dom';
import { PokemonListSummary } from '../types/list.types';
import './ListCard.css';

interface ListCardProps {
  list: PokemonListSummary;
}

export default function ListCard({ list }: ListCardProps) {
  const formattedDate = new Date(list.createdAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <Link to={`/lists/${list._id}`} className="list-card">
      <div className="list-card__header">
        <h3 className="list-card__name">{list.name}</h3>
        <span className="list-card__date">{formattedDate}</span>
      </div>

      {list.pokemonPreview.length > 0 && (
        <div className="list-card__preview">
          {list.pokemonPreview.slice(0, 5).map((url, i) => (
            <img
              key={i}
              src={url}
              alt=""
              className="list-card__preview-sprite"
              width={40}
              height={40}
              loading="lazy"
            />
          ))}
          {list.pokemonCount > 5 && (
            <span className="list-card__preview-more">
              +{list.pokemonCount - 5}
            </span>
          )}
        </div>
      )}

      <div className="list-card__stats">
        <span className="list-card__stat">
          🎮 <strong>{list.pokemonCount}</strong> Pokémon
        </span>
        <span className="list-card__stat">
          🏷️ <strong>{list.uniqueSpeciesCount}</strong> Species
        </span>
        <span className="list-card__stat">
          ⚖️ <strong>{list.totalWeight}</strong> hg
        </span>
      </div>
    </Link>
  );
}
