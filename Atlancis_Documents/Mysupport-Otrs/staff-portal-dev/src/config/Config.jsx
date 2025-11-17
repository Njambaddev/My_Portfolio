// src/config/config.jsx

export const Config = {
  // 🌍 API endpoints
  apiBase: import.meta.env.VITE_API_BASE,
  apiUrl: import.meta.env.VITE_API_URL,

  // 🔐 Keycloak configuration
  keycloak: {
    url: import.meta.env.VITE_KEYCLOAK_URL,
    realm: import.meta.env.VITE_KEYCLOAK_REALM,
    clientId: import.meta.env.VITE_KEYCLOAK_CLIENT_ID,
    onLoad: import.meta.env.VITE_KEYCLOAK_ONLOAD || 'login-required',
    responseMode: import.meta.env.VITE_KEYCLOAK_RESPONSE_MODE || 'query',
    checkLoginIframe:
      import.meta.env.VITE_KEYCLOAK_CHECK_LOGIN_IFRAME === 'true' ? true : false,
  },

  // 🧾 JWT & Token info
  jwksUrl: import.meta.env.VITE_KEYCLOAK_JWKS_URL,
  issuer: import.meta.env.VITE_KC_ISSUER,
  audience: import.meta.env.VITE_KC_AUDIENCE,
  timeout: Number(import.meta.env.VITE_KEYCLOAK_TIMEOUT) || 5,

  // 👥 Roles
  roles: {
    agent: import.meta.env.VITE_KC_AGENT_ROLES?.split(',') || [],
    supervisor: import.meta.env.VITE_KC_SUPERVISOR_ROLES?.split(',') || [],
    admin: import.meta.env.VITE_KC_ADMIN_ROLES?.split(',') || [],
  },
};
export function parseJwt(token) {
  try {
    return JSON.parse(atob(token.split(".")[1]));
  } catch (_) {
    return {};
  }
}