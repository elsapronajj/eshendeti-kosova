import { Link } from 'react-router-dom';
import { CalendarClock, KeyRound, Siren } from 'lucide-react';
import { useAuth } from '../konteksti/auth';

const rregullat = [
  {
    ikona: KeyRound,
    titulli: 'Me autorizim të përhershëm',
    teksti: 'Mjekët e institucionit që e autorizoni, derisa ta revokoni autorizimin.',
  },
  {
    ikona: CalendarClock,
    titulli: 'Me autorizim të përkohshëm',
    teksti: 'Njësoj, por vetëm deri në datën e skadimit që e caktoni ju.',
  },
  {
    ikona: Siren,
    titulli: 'Në emergjencë',
    teksti: 'Mjeku mund ta hapë dosjen pa autorizim, por hapja shënohet si emergjencë.',
  },
];

function BallinaEPacientit({ perdoruesi }) {
  return (
    <div className="ballina-pacienti">
      <section className="karta">
        <h2>Kush mund ta hapë dosjen tuaj</h2>
        <ul className="rregullat">
          {rregullat.map(({ ikona: Ikona, titulli, teksti }) => (
            <li key={titulli}>
              <Ikona size={20} strokeWidth={1.75} aria-hidden="true" />
              <div>
                <strong>{titulli}</strong>
                <span>{teksti}</span>
              </div>
            </li>
          ))}
        </ul>
        <p className="shenim">
          Vlen vetëm për mjekët me licencë aktive. Çdo hapje regjistrohet me mjekun, kohën dhe arsyen.
        </p>
        <div className="veprimet-rresht">
          <Link to="/autorizimet" className="butoni-lidhje">
            Jep autorizim
          </Link>
          <Link to="/qasjet">Shiko regjistrin e qasjeve</Link>
        </div>
      </section>
      <section className="karta">
        <h2>Llogaria juaj</h2>
        <dl className="te-dhenat">
          <dt>Emri</dt>
          <dd>{perdoruesi.name}</dd>
          <dt>Email</dt>
          <dd>{perdoruesi.email}</dd>
          <dt>Roli</dt>
          <dd>Pacient</dd>
        </dl>
      </section>
    </div>
  );
}

export default function Ballina() {
  const { perdoruesi } = useAuth();

  return (
    <>
      <h1>Ballina</h1>
      <p className="nentitulli">
        Historiku klinik, analizat laboratorike dhe autorizimet e qasjes në dosjen e pacientit.
      </p>
      {perdoruesi.roli === 'pacient' && <BallinaEPacientit perdoruesi={perdoruesi} />}
      {perdoruesi.roli === 'administrator' && (
        <div className="karta">
          <p>
            Hapjet e dosjeve të pacientëve i kontrolloni te <Link to="/qasjet">Regjistri i qasjeve</Link>.
          </p>
        </div>
      )}
    </>
  );
}