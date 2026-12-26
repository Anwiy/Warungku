import "@fontsource/barlow-condensed/latin-500.css";
import "@fontsource/barlow-condensed/latin-600.css";
import "@fontsource/figtree/latin-500.css";
import "@fontsource/figtree/latin-600.css";
import "./index.css";
import "./bagian/ketukGanda";
import "./data/setelan";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Gerbang } from "./layar/Gerbang";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Gerbang />
  </StrictMode>,
);
