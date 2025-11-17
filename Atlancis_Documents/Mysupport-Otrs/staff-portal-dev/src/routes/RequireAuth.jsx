// // src/routes/RequireAuth.jsx
// import { Navigate, Outlet, useLocation } from 'react-router-dom';
// import { useAuth } from '../auth/AuthContext.jsx';
// import Loading from '../components/Loading.jsx';

// function hasOAuthParamsInUrl(locationSearch) {
//   const p = new URLSearchParams(locationSearch);
//   return (
//     p.has('code') ||
//     p.has('state') ||
//     p.has('session_state') ||
//     p.has('error')
//   );
// }

// export default function RequireAuth() {
//   const { initialized, authenticated } = useAuth();
//   const location = useLocation();

//   // 1) While Keycloak is initializing, don't decide yet.
//   if (!initialized) return <Loading />;

//   // 2) If we're on the OIDC callback (URL has ?code/state/etc), let KC finish.
//   if (hasOAuthParamsInUrl(location.search)) return <Loading />;

//   // 3) If not authenticated after init + no callback params, go to /login once.
//   if (!authenticated) {
//     return <Navigate to="/login" replace state={{ from: location }} />;
//   }

//   // 4) Authenticated → show protected routes
//   return <Outlet />;
// }
