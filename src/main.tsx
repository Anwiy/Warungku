import "@fontsource/figtree/400.css";
import "@fontsource/figtree/600.css";
import "@fontsource/figtree/700.css";
import "./index.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Gerbang } from "./layar/Gerbang";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Gerbang />
  </StrictMode>,
);
