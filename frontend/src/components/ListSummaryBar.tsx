import { ValidationResult, MAX_TOTAL_WEIGHT, MIN_UNIQUE_SPECIES } from '../utils/validation';
import './ListSummaryBar.css';

interface ListSummaryBarProps {
  validation: ValidationResult;
  pokemonCount: number;
  onSave: () => void;
  saving: boolean;
  listName: string;
  onNameChange: (name: string) => void;
}

export default function ListSummaryBar({
  validation,
  pokemonCount,
  onSave,
  saving,
  listName,
  onNameChange,
}: ListSummaryBarProps) {
  const weightPct = Math.min((validation.totalWeight / MAX_TOTAL_WEIGHT) * 100, 100);
  const weightColor =
    validation.totalWeight > MAX_TOTAL_WEIGHT
      ? 'var(--danger)'
      : validation.totalWeight > 1000
        ? 'var(--warning)'
        : 'var(--success)';

  const speciesMet = validation.uniqueSpeciesCount >= MIN_UNIQUE_SPECIES;

  return (
    <div className="summary-bar">
      <div className="summary-bar__inner">
        {/* Name Input */}
        <div className="summary-bar__name-section">
          <input
            type="text"
            className="summary-bar__name-input"
            placeholder="Collection name…"
            value={listName}
            onChange={(e) => onNameChange(e.target.value)}
            maxLength={100}
          />
        </div>

        {/* Stats */}
        <div className="summary-bar__stats">
          <div className="summary-bar__stat">
            <span className="summary-bar__stat-label">
              🎮 Pokémon: <strong>{pokemonCount}</strong>
            </span>
          </div>

          <div className="summary-bar__stat">
            <span className="summary-bar__stat-label">
              🏷️ Species: <strong>{validation.uniqueSpeciesCount}/{MIN_UNIQUE_SPECIES}</strong>
              {speciesMet ? (
                <span className="summary-bar__check"> ✅</span>
              ) : (
                <span className="summary-bar__cross"> ❌</span>
              )}
            </span>
          </div>

          <div className="summary-bar__stat summary-bar__stat--weight">
            <span className="summary-bar__stat-label">
              ⚖️ Weight: <strong>{validation.totalWeight}/{MAX_TOTAL_WEIGHT}</strong> hg
            </span>
            <div className="summary-bar__weight-track">
              <div
                className="summary-bar__weight-fill"
                style={{ width: `${weightPct}%`, backgroundColor: weightColor }}
              />
            </div>
          </div>
        </div>

        {/* Errors */}
        {validation.errors.length > 0 && (
          <div className="summary-bar__errors">
            {validation.errors.map((err, i) => (
              <p key={i} className="summary-bar__error">
                {err}
              </p>
            ))}
          </div>
        )}

        {/* Save */}
        <button
          className="summary-bar__save-btn"
          onClick={onSave}
          disabled={!validation.isValid || saving || !listName.trim()}
        >
          {saving ? <span className="spinner" /> : 'Save Collection'}
        </button>
      </div>
    </div>
  );
}
