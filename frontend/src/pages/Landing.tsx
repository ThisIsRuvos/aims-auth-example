import { useAuth } from '../hooks/useAuth';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useEffect } from 'react';
import './Landing.css';

export function Landing() {
  const { login, isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const error = searchParams.get('error');

  // If already authenticated, redirect to dashboard
  useEffect(() => {
    if (isAuthenticated && !isLoading) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, isLoading, navigate]);

  return (
    <div className="landing">
      
      <main className="landing-content">
        
        <h1 className="landing-title">
          AIMS <span className="title-accent">+</span> FusionAuth
        </h1>
        
        <p className="landing-description">
          Proof of concept demonstrating authorization code flow with FusionAuth.
        </p>
        <p className="landing-description">
          Secure session management with httpOnly cookies.
        </p>

        {error && (
          <div className="landing-error">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path d="M10 6v4m0 4h.01M19 10a9 9 0 11-18 0 9 9 0 0118 0z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Authentication failed. Please try again.
          </div>
        )}

        <button 
          className="landing-cta"
          onClick={login}
          disabled={isLoading}
        >
          {isLoading ? (
            <span className="loading-spinner-small" />
          ) : (
            <>
              Sign in
            </>
          )}
        </button>
      </main>
    </div>
  );
}

