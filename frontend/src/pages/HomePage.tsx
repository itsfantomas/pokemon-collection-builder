import { Link } from 'react-router-dom';
import { useLists } from '../hooks/useLists';
import ListCard from '../components/ListCard';
import './HomePage.css';

export default function HomePage() {
  const { lists, loading, error } = useLists();

  return (
    <div className="home-page fade-in-up">
      <div className="home-page__header">
        <h2 className="home-page__title">Your Pokémon Collections</h2>
        <Link to="/create" className="home-page__create-btn">
          ✨ Create New List
        </Link>
      </div>

      {error && (
        <div className="home-page__error">
          <p>⚠️ {error}</p>
        </div>
      )}

      {loading && (
        <div className="home-page__grid">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="skeleton home-page__skeleton-card" />
          ))}
        </div>
      )}

      {!loading && !error && lists.length === 0 && (
        <div className="home-page__empty">
          <span className="home-page__empty-icon">📦</span>
          <h3>No collections yet</h3>
          <p>Create your first one!</p>
          <Link to="/create" className="home-page__empty-btn">
            Get Started
          </Link>
        </div>
      )}

      {!loading && lists.length > 0 && (
        <div className="home-page__grid">
          {lists.map((list) => (
            <ListCard key={list._id} list={list} />
          ))}
        </div>
      )}
    </div>
  );
}
