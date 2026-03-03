import React from "react";
import ReactDOM from "react-dom/client";
import "./styles/theme.css";
import { App } from "./app/App";
import { AuthProvider } from "./contexts/AuthContext";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <AuthProvider>
      <App />
    </AuthProvider>
  </React.StrictMode>
);