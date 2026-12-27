import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { AppStateProvider } from './lib/appState';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { PlaygroundPage } from './pages/PlaygroundPage';
import { AboutPage } from './pages/AboutPage';
import { NotFoundPage } from './pages/NotFoundPage';

export const App: React.FC = () => {
  return (
    <MotionConfig reducedMotion="user">
      <AppStateProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<HomePage />} />
              <Route path="home" element={<HomePage />} />
              <Route path="playground" element={<PlaygroundPage />} />
              <Route path="projects" element={<Navigate to="/playground" replace />} />
              <Route path="about" element={<AboutPage />} />
              <Route path="work" element={<NotFoundPage />} />
              <Route path="work/*" element={<NotFoundPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AppStateProvider>
    </MotionConfig>
  );
};

export default App;
