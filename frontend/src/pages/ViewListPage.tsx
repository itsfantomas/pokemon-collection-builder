import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getListById, deleteList } from '../api/lists.api';
import { downloadListAsJson } from '../utils/file';
import { PokemonListFull } from '../types/list.types';
import './ViewListPage.css';

export default function ViewListPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [list, setList] = useState<PokemonListFull | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setError(null);
    getListById(id)
      .then((data) => setList(data))
      .catch((err) =>
        setError(err instanceof Error ? err.message : 'Failed to load collection')
      )
      .finally(() => setLoading(false));
  }, [id]);

  const handleDelete = async () => {
    if (!id) return;
    setDeleting(true);
    try {
      await deleteList(id);
      navigate('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete collection');
      setDeleting(false);
      setConfirmDelete(false);
    }
  };

  if (loading) {
    return (
      <div className="view-page fade-in-up">
        <div className="view-page__loading">
          <div className="spinner" />
          <span>Loading collection…</span>
        </div>
      </div>
    );
  }

  if (error || !list) {
    return (
      <div className="view-page fade-in-up">
        <div className="view-page__error-box">
          <p>⚠️ {error || 'Collection not found'}</p>
          <Link to="/" className="view-page__back-link">
            ← Back to Home
          </Link>
        </div>
      </div>
    );
  }

  const formattedDate = new Date(list.createdAt).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div className="view-page fade-in-up">
      {/* Back */}
      <Link to="/" className="view-page__back-link">
        ← Back to Collections
      </Link>

      {/* Header */}
      <div className="view-page__header">
        <div>
          <h2 className="view-page__title">{list.name}</h2>
          <p className="view-page__date">Created {formattedDate}</p>
        </div>
        <div className="view-page__actions">
          <button
            className="view-page__download-btn"
            onClick={() => downloadListAsJson(list)}
          >
            📥 Download JSON
          </button>
          {!confirmDelete ? (
            <button
              className="view-page__delete-btn"
              onClick={() => setConfirmDelete(true)}
            >
              🗑️ Delete
            </button>
          ) : (
            <div className="view-page__confirm-delete">
              <span>Are you sure?</span>
              <button
                className="view-page__confirm-yes"
                onClick={handleDelete}
                disabled={deleting}
              >
                {deleting ? <span className="spinner" /> : 'Yes, delete'}
              </button>
              <button
                className="view-page__confirm-no"
                onClick={() => setConfirmDelete(false)}
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="view-page__stats">
        <div className="view-page__stat-card">
          <span className="view-page__stat-icon">🎮</span>
          <span className="view-page__stat-value">{list.pokemonCount}</span>
          <span className="view-page__stat-label">Pokémon</span>
        </div>
        <div className="view-page__stat-card">
          <span className="view-page__stat-icon">🏷️</span>
          <span className="view-page__stat-value">{list.uniqueSpeciesCount}</span>
          <span className="view-page__stat-label">Unique Species</span>
        </div>
        <div className="view-page__stat-card">
          <span className="view-page__stat-icon">⚖️</span>
          <span className="view-page__stat-value">{list.totalWeight}</span>
          <span className="view-page__stat-label">Total Weight (hg)</span>
        </div>
      </div>

      {/* Pokemon Grid */}
      <h3 className="view-page__section-title">Pokémon in this Collection</h3>
      <div className="view-page__pokemon-grid">
        {list.pokemon.map((entry) => (
          <div key={entry.pokemonId} className="view-page__pokemon-card">
            <img
              className="view-page__pokemon-sprite"
              src={entry.spriteUrl}
              alt={entry.name}
              width={80}
              height={80}
              loading="lazy"
            />
            <p className="view-page__pokemon-name">{entry.name}</p>
            <p className="view-page__pokemon-species">{entry.species}</p>
            <p className="view-page__pokemon-weight">{entry.weight} hg</p>
          </div>
        ))}
      </div>
    </div>
  );
}
