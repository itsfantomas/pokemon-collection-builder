import { ReactNode, useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { syncDatabase, getSyncStatus, SyncStatus } from '../api/pokemon.api';
import './Layout.css';

interface LayoutProps {
  children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const location = useLocation();
  const [syncState, setSyncState] = useState<SyncStatus>({
    syncing: false,
    progress: 0,
    total: 0,
    message: 'idle',
  });
  const [syncStarted, setSyncStarted] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [syncDone, setSyncDone] = useState(false);
 
  useEffect(() => {
   
    if (!syncStarted || syncDone) return;

    const interval = setInterval(async () => {
      try {
        const status = await getSyncStatus();
        setSyncState(status);

         
        if (!status.syncing) {
          clearInterval(interval);  
          setSyncStarted(false);    
          
          if (status.message?.startsWith('Sync complete') || status.progress === status.total) {
            setSyncDone(true);
          }
        }
      } catch {
         
        clearInterval(interval);
        setSyncStarted(false);
        setSyncError('Polling connection lost');
      }
    }, 2000);

     
    return () => clearInterval(interval);
  }, [syncStarted, syncDone]);

  const handleSync = async () => {
    setSyncError(null);
    setSyncDone(false);
    try {
      await syncDatabase();
      setSyncStarted(true); 
    } catch (err) {
      setSyncError(err instanceof Error ? err.message : 'Sync request failed');
    }
  };

  const isSyncing = syncState.syncing || syncStarted;
  const progressPercent =
    syncState.total > 0
      ? Math.round((syncState.progress / syncState.total) * 100)
      : 0;

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="header-inner">
          <Link to="/" className="header-logo">
            <span className="header-logo-icon">⚡</span>
            <h1 className="header-title">
              Pokémon <span className="header-title-accent">Collection Builder</span>
            </h1>
          </Link>

          <div className="header-actions">
            <nav className="header-nav">
              <Link
                to="/"
                className={`nav-link ${location.pathname === '/' ? 'nav-link--active' : ''}`}
              >
                Home
              </Link>
              <Link
                to="/create"
                className={`nav-link ${location.pathname === '/create' ? 'nav-link--active' : ''}`}
              >
                Create New
              </Link>
            </nav>

            <button
              className={`sync-btn ${isSyncing ? 'sync-btn--syncing' : ''} ${syncDone ? 'sync-btn--done' : ''}`}
              onClick={handleSync}
              disabled={isSyncing}
              title="Download all Pokémon data to local MongoDB"
            >
              {isSyncing ? (
                <>
                  <span className="sync-spinner" />
                  <span className="sync-btn-text">
                    {syncState.total > 0 ? `${progressPercent}%` : 'Starting...'}
                  </span>
                </>
              ) : syncDone ? (
                <>
                  <span className="sync-check">✓</span>
                  <span className="sync-btn-text">Synced!</span>
                </>
              ) : (
                <>
                  <span className="sync-icon">🔄</span>
                  <span className="sync-btn-text">Sync DB</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Progress bar that appears during sync */}
        {isSyncing && syncState.total > 0 && (
          <div className="sync-progress-bar-container">
            <div
              className="sync-progress-bar-fill"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        )}

        {syncError && (
          <div className="sync-error-banner">
            ⚠️ {syncError}
            <button onClick={() => setSyncError(null)} className="sync-error-dismiss">✕</button>
          </div>
        )}
      </header>

      <main className="app-main">{children}</main>

      <footer className="app-footer">
        <p>Pokémon Collection Builder &middot; Built with React &amp; TypeScript</p>
      </footer>
    </div>
  );
}
