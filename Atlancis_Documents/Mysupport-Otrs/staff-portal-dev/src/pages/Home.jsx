// src/pages/Home.jsx
import keycloak from "../keycloak";

export default function Home() {
  const username = keycloak.tokenParsed?.preferred_username || keycloak.tokenParsed?.name || "User";

  return (
    <div className="h-full flex items-center justify-center">
      <div className="max-w-4xl mx-auto p-8">
        {/* Hero */}
        <div className="text-center bg-white rounded-lg shadow-lg p-12">
          <h1 className="text-5xl font-extrabold text-primary mb-4">
            Welcome to the Staff Portal
          </h1>
          <p className="text-2xl text-accent font-semibold mb-6">
            {keycloak.authenticated ? `Hello, ${username}!` : "Hello!"}
          </p>
        
        </div>
      </div>
    </div>
  );
}
