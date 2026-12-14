import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthOfruesi } from './konteksti/AuthOfruesi';
import Layout from './komponentet/Layout';
import RrugaEMbrojtur from './komponentet/RrugaEMbrojtur';
import Ballina from './faqet/Ballina';
import Analizat from './faqet/Analizat';
import AnalizatJashteKufijve from './faqet/AnalizatJashteKufijve';
import Login from './faqet/Login';
import NukUGjet from './faqet/NukUGjet';

export default function App() {
  return (
    <AuthOfruesi>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route element={<RrugaEMbrojtur />}>
            <Route element={<Layout />}>
              <Route path="/" element={<Ballina />} />
              <Route element={<RrugaEMbrojtur rolet={['mjek']} />}>
              <Route path="/analizat" element={<Analizat />} />
              <Route path="/analizat/jashte-kufijve" element={<AnalizatJashteKufijve />} />
              </Route>
              <Route path="*" element={<NukUGjet />} />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthOfruesi>
  );
}