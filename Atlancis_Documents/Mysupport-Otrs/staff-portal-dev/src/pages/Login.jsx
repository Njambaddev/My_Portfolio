// src/pages/Login.jsx - IMMEDIATE AUTO REDIRECT (NO POPUP)
import { useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import keycloak from '../keycloak';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || '/';
  const loginAttempted = useRef(false);

  useEffect(() => {
    // Check if already authenticated
    const isAuthenticated = keycloak.authenticated || sessionStorage.getItem('keycloak_authenticated') === 'true';
    
    if (isAuthenticated) {
      navigate(from, { replace: true });
      return;
    }

    // Auto-trigger Keycloak login IMMEDIATELY (only once)
    if (!loginAttempted.current) {
      loginAttempted.current = true;
      keycloak.login({
        redirectUri: window.location.origin + from,
      });
    }
  }, [keycloak.authenticated, navigate, from]);

  // Just show a simple loading state while redirecting (user won't see this)
  return null;
}
