import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";
import "./night-shift.css";
import "./reading/desktop.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <div className="desktop-stage">
      <App />
    </div>
  </React.StrictMode>,
);
