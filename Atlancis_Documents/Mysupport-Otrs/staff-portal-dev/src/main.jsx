import { App as AntdApp, ConfigProvider } from "antd";
import "antd/dist/reset.css";
import enUS from "antd/locale/en_US";
import React from "react";
import ReactDOM from "react-dom/client";
import "react-quill/dist/quill.snow.css";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import "./index.css";
import keycloak from "./keycloak.js";

// Loading Component
const LoadingScreen = () => (
  <div className="flex items-center justify-center h-screen">
    <div className="text-center">
      <div className="w-12 h-12 border-4 border-gray-200 border-t-[#3249A7] rounded-full animate-spin mx-auto mb-4" />
      <p className="text-gray-600">Initializing application...</p>
    </div>
  </div>
);

// App Theme Configuration
const themeConfig = {
  token: {
    fontFamily: "Inter, sans-serif",
    colorPrimary: "#3249A7",
    colorLink: "#4671B2",
    colorTextBase: "#0A1C36",
    colorBgContainer: "#ffffff",
    colorBgLayout: "#f5f5f5",
  },
};

// Keycloak Initialization Options
const keycloakOptions = {
  onLoad: 'check-sso',
  silentCheckSsoRedirectUri: `${window.location.origin}/silent-check-sso.html`,
  pkceMethod: 'S256',
  checkLoginIframe: false,
  redirectUri: window.location.origin,
  promiseType: 'native',
  enableLogging: false,
};

// Initialize Keycloak and render app
const initializeApp = async () => {
  const root = ReactDOM.createRoot(document.getElementById("root"));
  
  // Show loading screen
  root.render(
    <React.StrictMode>
      <LoadingScreen />
    </React.StrictMode>
  );

  try {
    // Check for auth parameters in URL hash
    const hasAuthParams = window.location.hash && (
      window.location.hash.includes('access_token') || 
      window.location.hash.includes('code=') || 
      window.location.hash.includes('error=')
    );
    
    // Initialize Keycloak
    const authenticated = await keycloak.init(keycloakOptions);
  
    // Store authentication state
    if (authenticated || keycloak.authenticated) {
      sessionStorage.setItem('keycloak_token', keycloak.token);
      sessionStorage.setItem('keycloak_authenticated', 'true');
      
      // Clean URL hash after authentication
      if (hasAuthParams && window.history.pushState) {
        window.history.pushState(
          {}, 
          document.title, 
          window.location.pathname + window.location.search
        );
      }
    } else {
      sessionStorage.removeItem('keycloak_token');
      sessionStorage.removeItem('keycloak_authenticated');
    }
  } catch (error) {
    console.error('Keycloak initialization error:', error);
  } finally {
    // Render main app
    root.render(
      <React.StrictMode>
        <BrowserRouter>
          <ConfigProvider locale={enUS} theme={themeConfig}>
            <AntdApp>
              <App />
            </AntdApp>
          </ConfigProvider>
        </BrowserRouter>
      </React.StrictMode>
    );
  }
};

// Start application
initializeApp();
