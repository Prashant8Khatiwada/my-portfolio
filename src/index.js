import React from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "./index.css";
import Root from "./Root";

const container = document.getElementById("root");
const app = (
  <React.StrictMode>
    <Root Router={BrowserRouter} content={window.__CONTENT__} />
  </React.StrictMode>
);
// The home page arrives as finished HTML from the build; admin and the dev server start empty.
if (container.hasChildNodes()) hydrateRoot(container, app);
else createRoot(container).render(app);
