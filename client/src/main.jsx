import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { AuthProvider } from "./context/AuthContext";
import ToastHost from "./components/ToastHost";

import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";
import "./index.css";
import "./assets/style.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  
    <AuthProvider>
      <App />
      <ToastHost />
    </AuthProvider>

);
