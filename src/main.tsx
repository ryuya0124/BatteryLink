import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { Auth0Provider } from "@auth0/auth0-react";
import { HelmetProvider } from "react-helmet-async";
import AppRouter from "./AppRouter";
import "./index.css";
import { AuthLoadingProvider } from "@/hooks/AuthLoadingContext";
import { useThemeMode } from "@/hooks/useThemeMode";

function ThemeModeEffect() {
  useThemeMode();
  return null;
}

const domain = import.meta.env.VITE_AUTH0_DOMAIN || "auth0.ryuya-dev.net";
const clientId = import.meta.env.VITE_AUTH0_CLIENT_ID || "flFVecIEsCGbfbzV7uUAqQsYBbkAcDEg";
const audience = import.meta.env.VITE_AUTH0_AUDIENCE || "https://batt.ryuya-dev.net/";

// Helmet 3 uses React 19's native head tags. Release the static HTML fallbacks
// before mounting so route metadata does not coexist with stale duplicates.
document.head.querySelectorAll(
  'title, meta[name="title"], meta[name="description"], meta[name="keywords"], ' +
  'meta[name="robots"], link[rel="canonical"], meta[property="og:title"], ' +
  'meta[property="og:description"], meta[property="og:url"], meta[property="og:image"], ' +
  'meta[property="twitter:title"], meta[property="twitter:description"], ' +
  'meta[property="twitter:url"], meta[property="twitter:image"]'
).forEach(element => element.remove());

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <HelmetProvider>
      <ThemeModeEffect />
      <AuthLoadingProvider>
        <Auth0Provider
          domain={domain}
          clientId={clientId}
          authorizationParams={{
            redirect_uri: window.location.origin,
            audience,
          }}
          onRedirectCallback={(appState) => {
            const requested = new URL(appState?.returnTo || "/", window.location.origin);
            const target = requested.origin === window.location.origin
              ? requested.pathname + requested.search + requested.hash
              : "/";
            window.history.replaceState({}, document.title, target);
            window.dispatchEvent(new PopStateEvent("popstate"));
          }}
        >
          <BrowserRouter>
            <AppRouter />
          </BrowserRouter>
        </Auth0Provider>
      </AuthLoadingProvider>
    </HelmetProvider>
  </React.StrictMode>
);
