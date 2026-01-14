import { useAuth } from '../hooks/useAuth';
import './Dashboard.css';

export function Dashboard() {
  const { user, logout } = useAuth();

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div className="header-brand">
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
            <rect width="32" height="32" rx="8" fill="var(--color-primary)"/>
            <path d="M10 16l4 4 8-8" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <span>AIMS Auth</span>
        </div>
        <div className="header-user">
          <div className="user-avatar">
            {user?.name?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase() || '?'}
          </div>
          <span className="user-email">{user?.email}</span>
          <button className="logout-btn" onClick={logout}>
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <path d="M6.75 15.75H3.75a1.5 1.5 0 01-1.5-1.5V3.75a1.5 1.5 0 011.5-1.5h3M12 12.75L15.75 9 12 5.25M15.75 9h-9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Logout
          </button>
        </div>
      </header>
      <main className="dashboard-main">
        <div className="welcome-card">
          <div className="welcome-icon">
            <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
              <circle cx="24" cy="24" r="23" stroke="var(--color-success)" strokeWidth="2"/>
              <path d="M16 24l6 6 12-12" stroke="var(--color-success)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <h1>Welcome back{user?.name ? `, ${user.name}` : ''}!</h1>
          <p>You have successfully authenticated using FusionAuth.</p>
        </div>
        <div className="info-grid">
          <div className="info-card">
            <h2>
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" fill="currentColor"/>
              </svg>
              User Information
            </h2>
            <dl className="info-list">
              <div className="info-item">
                <dt>User ID</dt>
                <dd><code>{user?.id}</code></dd>
              </div>
              <div className="info-item">
                <dt>Email</dt>
                <dd>{user?.email}</dd>
              </div>
              {user?.name && (
                <div className="info-item">
                  <dt>Username</dt>
                  <dd>{user?.username}</dd>
                </div>
              )}
              {user?.jurisdiction_id && (
                <div className="info-item">
                  <dt>Jurisdiction ID</dt>
                  <dd>{user?.jurisdiction_id}</dd>
                </div>
              )}
            </dl>
          </div>
        </div>
      </main>
    </div>
  );
}

