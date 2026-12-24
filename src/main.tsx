import "@fontsource/figtree/400.css";
import "@fontsource/figtree/600.css";
import "@fontsource/figtree/700.css";
import "./index.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import { App } from "./App";
import { PenyediaToko } from "./data/Toko";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <PenyediaToko>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </PenyediaToko>
  </StrictMode>,
);
