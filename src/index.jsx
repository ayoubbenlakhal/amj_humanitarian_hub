import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./styles/tailwind.css";
import "./styles/index.css";

const container = document.getElementById("root");
const root = createRoot(container);

root.render(<App />);

import '@fontsource-variable/manrope';
import '@fontsource/instrument-serif/latin-400-italic.css';
import './styles/atelier.css';

import './styles/ambition.css';
document.querySelector('link[rel="icon"]')?.setAttribute('href','/amj.webp');
document.querySelector('meta[name="theme-color"]')?.setAttribute('content','#661917');
document.title='AMJ Maroc | Association Ambition Jeunes';

import './desk/desk.css';
import './explore/public.css';
