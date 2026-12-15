import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthOfruesi } from './konteksti/AuthOfruesi';
import Layout from './komponentet/Layout';
import RrugaEMbrojtur from './komponentet/RrugaEMbrojtur';
import Ballina from './faqet/Ballina';
import Analizat from './faqet/Analizat';
import Pacientet from './faqet/Pacientet';
import AnalizatJashteKufijve from './faqet/AnalizatJashteKufijve';
import Autorizimet from './faqet/Autorizimet';
import RegjistriIQasjeve from './faqet/RegjistriIQasjeve';
import Login from './faqet/Login';
import Regjistrimi from './faqet/Regjistrimi';
import NukUGjet from './faqet/NukUGjet';

export default function App() {
  return (
    <AuthOfruesi>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/regjistrohu" element={<Regjistrimi />} />
          <Route element={<RrugaEMbrojtur />}>
            <Route element={<Layout />}>
              <Route path="/" element={<Ballina />} />
              <Route element={<RrugaEMbrojtur rolet={['mjek']} />}>
              <Route path="/pacientet" element={<Pacientet />} />
              <Route path="/analizat" element={<Analizat />} />
              <Route path="/analizat/jashte-kufijve" element={<AnalizatJashteKufijve />} />
              </Route>
                            <Route element={<RrugaEMbrojtur rolet={['pacient']} />}>
                <Route path="/autorizimet" element={<Autorizimet />} />
              </Route>
              <Route element={<RrugaEMbrojtur rolet={['pacient', 'administrator']} />}>
                <Route path="/qasjet" element={<RegjistriIQasjeve />} />
              </Route>
              <Route path="*" element={<NukUGjet />} />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthOfruesi>
  );
}