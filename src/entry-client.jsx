import React from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import { InitialData } from "./context/InitialData.jsx";
import { ConfirmProvider } from "./components/ConfirmDialog.jsx";
import { ToastProvider } from "./components/Toast.jsx";
import "./styles/global.css";
import "./styles/admin.css";
import "./styles/public.css";
import "./styles/site.css";

const root = document.getElementById("root");
const app = (
  <React.StrictMode>
    <InitialData.Provider value={window.__INITIAL_DATA__ || {}}>
      <BrowserRouter>
        <AuthProvider>
          <ToastProvider>
            <ConfirmProvider>
              <App />
            </ConfirmProvider>
          </ToastProvider>
        </AuthProvider>
      </BrowserRouter>
    </InitialData.Provider>
  </React.StrictMode>
);

// Pages rendered by the server are "hydrated"; admin pages (not server-rendered) start fresh.
if (root.children.length) hydrateRoot(root, app);
else createRoot(root).render(app);
