import { useState } from 'react';
import { get } from '../api/ApiKlienti';

export default function RegjistriIQasjeve() {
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
    <>
      <h1>Regjistri i qasjeve</h1>
      <p className="nentitulli">Çdo hapje e dosjes regjistrohet me mjekun, kohën dhe arsyen.</p>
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

        {qasjet && qasjet.length === 0 && <p>Dosja nuk është hapur ende nga asnjë mjek.</p>}
        {qasjet && qasjet.length > 0 && (
          <div className="tabela-kuti">
            <table>
              <thead>
                <tr>
                  <th>Data dhe ora</th>
                  <th>Mjeku (ID)</th>
                  <th>Arsyeja</th>
                  <th>Emergjencë</th>
                </tr>
              </thead>
              <tbody>
                {qasjet.map((q) => (
                  <tr key={q.id}>
                    <td>{q.data_ora}</td>
                    <td>{q.mjek_id}</td>
                    <td>{q.arsyeja}</td>
                    <td>{q.eshte_emergjente ? 'Po' : 'Jo'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}