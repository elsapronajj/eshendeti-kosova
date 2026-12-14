import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthOfruesi } from './konteksti/AuthOfruesi';
import Layout from './komponentet/Layout';
import RrugaEMbrojtur from './komponentet/RrugaEMbrojtur';
import Ballina from './faqet/Ballina';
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
              <Route path="*" element={<NukUGjet />} />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthOfruesi>
  );
}