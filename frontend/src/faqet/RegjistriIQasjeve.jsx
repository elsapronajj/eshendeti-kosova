import { useEffect, useState } from 'react';
import { get } from '../api/ApiKlienti';
import { useAuth } from '../konteksti/auth';
import { dataShqip } from '../ndihmes/datat';

function TabelaEQasjeve({ qasjet }) {
  if (qasjet.length === 0) {
    return <p>Dosja nuk është hapur ende nga asnjë mjek.</p>;
  }

  return (
    <div className="tabela-kuti">
      <table>
        <thead>
          <tr>
            <th>Data dhe ora</th>
            <th>Mjeku</th>
            <th>Arsyeja</th>
            <th>Emergjencë</th>
          </tr>
        </thead>
        <tbody>
          {qasjet.map((q) => (
            <tr key={q.id}>
              <td>{dataShqip(q.data_ora) + ', ' + q.data_ora.slice(11, 16)}</td>
              <td>
                {q.mjeku
                  ? q.mjeku.titulli + ' ' + q.mjeku.emri + ' ' + q.mjeku.mbiemri
                  : 'Mjeku ' + q.mjek_id}
              </td>
              <td>{q.arsyeja}</td>
              <td>{q.eshte_emergjente ? 'Po' : 'Jo'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function QasjetEMia() {
  const [qasjet, setQasjet] = useState(null);
  const [gabimi, setGabimi] = useState('');

  useEffect(() => {
    get('/qasjet')
      .then((te) => setQasjet(te))
      .catch(() => setGabimi('Regjistri nuk u ngarkua.'));
  }, []);

  return (
    <div className="karta">
      <h2>Kush e ka hapur dosjen tuaj</h2>
      {gabimi && (
        <p className="gabim" role="alert">
          {gabimi}
        </p>
      )}
      {qasjet && <TabelaEQasjeve qasjet={qasjet} />}
    </div>
  );
}

function QasjetSipasDosjes() {
  const [dosjeId, setDosjeId] = useState('');
  const [qasjet, setQasjet] = useState(null);
  const [gabimi, setGabimi] = useState('');

  async function shfaq(e) {
    e.preventDefault();
    setGabimi('');

    try {
      setQasjet(await get(`/dosjet/${dosjeId}/qasjet`));
    } catch {
      setGabimi('Regjistri nuk u ngarkua.');
    }
  }

  return (
    <div className="karta">
      <h2>Kush e ka hapur dosjen</h2>
      <form className="formulari" onSubmit={shfaq}>
        <label>
          ID e dosjes
          <input
            type="number"
            min="1"
            value={dosjeId}
            onChange={(e) => setDosjeId(e.target.value)}
            required
          />
        </label>
        <button type="submit">Shfaq regjistrin</button>
      </form>

      {gabimi && (
        <p className="gabim" role="alert">
          {gabimi}
        </p>
      )}

      {qasjet && <TabelaEQasjeve qasjet={qasjet} />}
    </div>
  );
}

export default function RegjistriIQasjeve() {
  const { perdoruesi } = useAuth();

  return (
    <>
      <h1>Regjistri i qasjeve</h1>
      <p className="nentitulli">
        Çdo hapje e dosjes regjistrohet me mjekun, kohën dhe arsyen.
      </p>
      {perdoruesi.roli === 'pacient' ? (
        <QasjetEMia />
      ) : (
        <QasjetSipasDosjes />
      )}
    </>
  );
}
