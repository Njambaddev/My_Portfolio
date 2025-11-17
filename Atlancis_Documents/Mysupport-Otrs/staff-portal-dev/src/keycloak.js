import Keycloak from "keycloak-js";

// Create a singleton instance of Keycloak - EXACT COPY from console-development
let keycloakInstance = null;

export const keycloakConfig = {
  url: "https://keycloaksso.atlancis.com",
  realm: "servernah",
  clientId: "staff_portal", // Using same client as console-development (known working)
  onload: "login-required",
  responseMode: "query",
  checkLoginIframe: false,
};

// Get or create the Keycloak instance (singleton pattern)
const getKeycloakInstance = () => {
  if (!keycloakInstance) {
    keycloakInstance = new Keycloak(keycloakConfig);
  }
  return keycloakInstance;
};

const keycloak = getKeycloakInstance();
  
export const parseToken = (token) => {
  try {
    return token ? JSON.parse(atob(token.split(".")[1])) : null;
  } catch (e) {
    return null;
  }
};

export default keycloak;
