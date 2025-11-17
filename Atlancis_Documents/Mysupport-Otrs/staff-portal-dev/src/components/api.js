// API with automatic token - SAME PATTERN AS console-development
import axios from "axios";
import keycloak from "../keycloak";

// Helper function to add auth interceptors
const addAuthInterceptors = (instance, name) => {
  // Add token to every request
  instance.interceptors.request.use(async (config) => {
    let token = null;
    
    // Try to get token from Keycloak first
    try {
      if (keycloak.authenticated && keycloak.token) {
        // Check if token needs refresh
        if (keycloak.tokenParsed?.exp) {
          const timeRemaining = (keycloak.tokenParsed.exp * 1000) - Date.now();
          
          if (timeRemaining < 120000) { // Less than 2 minutes
            await keycloak.updateToken(60);
          }
        }
        token = keycloak.token;
      }
    } catch (error) {
      // Silent error handling
    }
    
    // Fallback to sessionStorage if no token from Keycloak
    if (!token) {
      token = sessionStorage.getItem("keycloak_token");
    }
    
    // Add token to headers
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    return config;
  });

  instance.interceptors.response.use(
    (response) => {
      return response;
    },
    (error) => {
      return Promise.reject(error);
    }
  );

  return instance;
};

// Default API instance (for payment/journals)
const api = addAuthInterceptors(
  axios.create({
    baseURL: import.meta.env.VITE_API_URL || "https://payment.servernah.com:9443/api",
    timeout: 30000, // Increased to 30 seconds for slow responses
    headers: { "Content-Type": "application/json" },
  }),
  "Payment API"
);

// Rating API instance (for billing history)
export const ratingApi = addAuthInterceptors(
  axios.create({
    baseURL: import.meta.env.VITE_RATING_API_URL || "https://rating.servernah.com:9443",
    timeout: 30000, // Increased to 30 seconds for slow responses
    headers: { "Content-Type": "application/json" },
  }),
  "Rating API"
);

export default api;
