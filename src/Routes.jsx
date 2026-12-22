import {Languages} from "./explore/Language";
import {Localized} from "./explore/Arabic";
import Explore from "./explore/Explore";
import Access from "./access/Access";
import React from "react";
import { BrowserRouter, Routes as RouterRoutes, Route } from "react-router-dom";
import ScrollToTop from "./components/ScrollToTop";
import ErrorBoundary from "./components/ErrorBoundary";
const Overview = React.lazy(() => import("./desk/Overview"));
const PublicEvents = React.lazy(() => import("./desk/PublicEvents"));
const Treasury = React.lazy(() => import("./treasury/Treasury"));
const Agenda = React.lazy(() => import("./events/Agenda"));
const CardStudio = React.lazy(() => import("./cards/Cards"));
import NotFound from "./pages/NotFound";
import Board from './maroc/Board';
import {LocalPage} from './maroc/Morocco';
import CommunityStories from './pages/community-stories';

import Homepage from './pages/homepage';
const Members = React.lazy(() => import('./members/Members'));

const Routes = () => {
  return (
    <BrowserRouter><Languages>
      <ErrorBoundary>
      <ScrollToTop /><Access><Localized>
      <RouterRoutes>
        <Route path="/membres" element={<React.Suspense fallback={<p>Chargement…</p>}><Members /></React.Suspense>} />
        {/* Define your route here */}
        <Route path="/explorer" element={<Explore />} />
        <Route path="/" element={<Homepage />} />
        <Route path="/projects-gallery" element={<Board key="gallery" gallery />} />
        <Route path="/about-mission-universe" element={<LocalPage />} />
        <Route path="/contact-connect" element={<LocalPage contact />} />
        <Route path="/community-stories" element={<CommunityStories />} />
        <Route path="/impact-dashboard" element={<Board key="dashboard" />} />
        <Route path="/homepage" element={<Homepage />} />
        <Route path="/gestion" element={<React.Suspense fallback={<p>Chargement…</p>}><Overview /></React.Suspense>} />
        <Route path="/evenements" element={<React.Suspense fallback={<p>Chargement…</p>}><PublicEvents /></React.Suspense>} />
        <Route path="/tresorerie" element={<React.Suspense fallback={<p>Chargement…</p>}><Treasury /></React.Suspense>} />
        <Route path="/agenda" element={<React.Suspense fallback={<p>Chargement…</p>}><Agenda /></React.Suspense>} />
        <Route path="/cartes" element={<React.Suspense fallback={<p>Chargement…</p>}><CardStudio /></React.Suspense>} />
        <Route path="*" element={<NotFound />} />
      </RouterRoutes></Localized></Access>
      </ErrorBoundary>
    </Languages></BrowserRouter>
  );
};

export default Routes;
