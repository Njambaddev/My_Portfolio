// src/pages/LoggedOut.jsx
export default function LoggedOut() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-neutral-light/50">
      <div className="max-w-md p-8 bg-white rounded-lg shadow-lg text-center">
        <h2 className="text-2xl font-bold mb-4 text-primary">You are logged out</h2>
        <p className="text-neutral-dark">
          Close this tab or go back to the{' '}
          <a href="/" className="text-accent font-semibold hover:text-accent/80 transition-colors">
            home page
          </a>{' '}
          to sign in again.
        </p>
      </div>
    </div>
  );
}
