import { NavLink, Outlet } from 'react-router-dom';
import { FlaskConical, History, House, KeyRound, LogOut, TriangleAlert, UserSearch } from 'lucide-react';
import { useAuth } from '../konteksti/auth';

function Lidhja({ to, ikona: Ikona, children, end }) {
  return (
    <NavLink to={to} end={end}>
      <Ikona size={18} strokeWidth={1.75} aria-hidden="true" />
      <span>{children}</span>
    </NavLink>
  );
}

export default function Layout() {
  const { perdoruesi, dil } = useAuth();

  return (
    <div className="kuadri">
      <aside className="anesore">
        <div className="marka">
          <span className="marka-shenja" aria-hidden="true" />
          <span className="marka-emri">eShëndeti</span>
          <span className="marka-vendi">Kosova</span>
        </div>
        <nav className="menyja" aria-label="Menyja kryesore">
          <Lidhja to="/" ikona={House} end>
            Ballina
          </Lidhja>
            {perdoruesi.roli === 'mjek' && (
            <>
            <Lidhja to="/pacientet" ikona={UserSearch}>
               Pacientët
          </Lidhja>
          <Lidhja to="/analizat" ikona={FlaskConical} end>
           Analizat
          </Lidhja>
          <Lidhja to="/analizat/jashte-kufijve" ikona={TriangleAlert}>
            Jashtë kufijve
          </Lidhja>
          </>
          )}
                    {perdoruesi.roli === 'pacient' && (
            <Lidhja to="/autorizimet" ikona={KeyRound}>
              Autorizimet
            </Lidhja>
          )}
          {(perdoruesi.roli === 'pacient' || perdoruesi.roli === 'administrator') && (
            <Lidhja to="/qasjet" ikona={History}>
              Regjistri i qasjeve
            </Lidhja>
          )}
        </nav>
        <button type="button" className="butoni-dil" onClick={dil}>
          <LogOut size={18} strokeWidth={1.75} aria-hidden="true" />
          <span>Dil</span>
        </button>
      </aside>
      <main className="permbajtja">
        <Outlet />
      </main>
    </div>
  );
}