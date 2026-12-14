import { BrowserRouter, Routes, Route } from "react-router-dom";
import Layout from './komponentet/Layout';
import Ballina from './faqet/Ballina';
import NukUGjet from './faqet/NukUGjet';

export default function App() {
  return(
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Ballina/>} />
          <Route path="*" element={<NukUGjet />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}