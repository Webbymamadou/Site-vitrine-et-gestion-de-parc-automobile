import { useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { getParametres } from './api/client';
import type { ParametresSite } from './types';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import CatalogPage from './pages/CatalogPage';
import VehicleDetailPage from './pages/VehicleDetailPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import LegalPage from './pages/LegalPage';
import AdminPage from './pages/admin/AdminPage';

const DEFAULT_PARAMETRES: ParametresSite = {
  nom_entreprise: 'Am business Automobile',
  slogan: 'La route sénégalaise en toute sérénité, de Dakar aux régions.',
  telephone: '+221 77 060 60 13',
  whatsapp: '+221770606013',
  adresse: 'Patte d’Oie, Keur Yoff, Cité Ataya — Dakar, Sénégal',
  horaires: 'Du lundi au dimanche : 08h00 – 22h00',
  email: 'contact@ambusiness-auto.sn',
  conditions_generales: '',
};

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function AppShell() {
  const [parametres, setParametres] = useState<ParametresSite>(DEFAULT_PARAMETRES);
  const { pathname } = useLocation();
  const isAdminRoute = pathname.startsWith('/admin');

  useEffect(() => {
    getParametres()
      .then(setParametres)
      .catch(() => {});
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-[var(--color-bg)] text-[var(--color-ink)]">
      <ScrollToTop />
      {!isAdminRoute && <Navbar brandName={parametres.nom_entreprise} />}
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage parametres={parametres} />} />
          <Route path="/catalogue" element={<CatalogPage parametres={parametres} />} />
          <Route path="/vehicules/:id" element={<VehicleDetailPage parametres={parametres} />} />
          <Route path="/a-propos" element={<AboutPage parametres={parametres} />} />
          <Route path="/contact" element={<ContactPage parametres={parametres} />} />
          <Route path="/mentions-legales" element={<LegalPage parametres={parametres} />} />
          <Route
            path="/admin"
            element={
              <AdminPage
                parametres={parametres}
                onParametresUpdated={(next) => setParametres(next)}
              />
            }
          />
          <Route path="*" element={<HomePage parametres={parametres} />} />
        </Routes>
      </main>
      {!isAdminRoute && <Footer parametres={parametres} />}
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}
