import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

// Self-hosted fonts: no third-party requests, no render-blocking CDN, and the
// CSP in vercel.json can stay tight because nothing external is fetched.
import "@fontsource/allura/400.css";
import "@fontsource-variable/manrope";
import "@fontsource/cormorant-garamond/400.css";
import "@fontsource/cormorant-garamond/500.css";

import "./index.css";
import { Experience } from "./app/Experience";

const container = document.getElementById("root");
if (!container) throw new Error("Root element missing from index.html");

createRoot(container).render(
  <StrictMode>
    <Experience />
  </StrictMode>,
);
