import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import "./index.css";

// main.jsx is the application's entry point.
//
// React's createRoot() attaches the React app to the <div id="root"> element
// in index.html. From here, React renders <App /> and manages everything
// that is shown on screen.
ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
