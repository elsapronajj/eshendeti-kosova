import {useEffect, useState} from 'react';
import {useSearchParams} from 'react-router-dom';
import {get, post} from '../api/ApiKlienti';
import {useAuth} from '../konteksti/auth';

const fushatBosh={
    lloji: '',
    rezultati: '',
    njesia: '',
    kufiri_i_poshtem: '',
    kufiri_i_siperm: '',
};

export default function Analizat(){
    const {perdoruesi} = useAuth();
    const [parametrat] = useSearchParams();
    const vizitaNgaDosja = parametrat.get('vizita');
    const [vizitaId, setVizitaId] = useState(vizitaNgaDosja ?? '');
    const [fushat, setFushat] = useState(fushatBosh);
    const [analizat, setAnalizat] = useState([]);
    const [mesazhi, setMesazhi] = useState('');
    const [gabimi, setGabimi] = useState('');
    
    function ndrysho(e) {
        setFushat({...fushat, [e.target.name]: e.target.value});
    }
        useEffect(() => {
        if (vizitaNgaDosja) {
            get(`/vizitat/${vizitaNgaDosja}/analizat`)
                .then(setAnalizat)
                .catch(() => setGabimi('Analizat nuk u ngarkuan.'));
        }
    }, [vizitaNgaDosja]);

    async function ngarkoAnalizat(id) {
        setAnalizat(await get(`/vizitat/${id}/analizat`));
    }

    async function shfaq(e) {
        e.preventDefault();
        setGabimi('');
        try {
            await ngarkoAnalizat(vizitaId);
        } catch {
            setGabimi('Analizat nuk u ngarkuan.');
        }
    }

    async function regjistro(e) {
        e.preventDefault();
        setMesazhi('');
        setGabimi('');

        try{
            const analiza = await post(`/vizitat/${vizitaId}/analizat`, {
                ...fushat,
                mjek_id: perdoruesi.mjek_id,
            });
            setMesazhi(
                analiza.statusi === 'jashte_kufijve' ? 'Rezultati u regjistrua dhe është jashtë kufijve normal.' : 'Rezultati u regjistrua dhe është normal.'
            );
            setFushat(fushatBosh);
            await ngarkoAnalizat(vizitaId);
        } catch (g) {
            setGabimi(g.response?.data?.mesazhi ?? g.response?.data?.message ?? 'Regjistrimi dështoi.');
        }
    }
    return (
        <>
        <h1>Analizat Laboratorike</h1>
        <p className="nentitulli">Rezultati krahasohet automatikisht me kufijtë.</p>
        <div className="karta">
            <h2>Analizat e vizitës</h2>
            <form className="formulari" onSubmit={shfaq}>
                <label>
                    ID e vizitës
                    <input
                    type="number"
                    min="1"
                    value={vizitaId}
                    onChange={(e) => setVizitaId(e.target.value)} required/>
                </label>
                <button type="submit">Shfaq analizat</button>
            </form>
        </div>

        <div className="karta">
            <h2>Regjistro rezultatin</h2>
            <form className="formulari" onSubmit={regjistro}>
                <label>
                    Lloji i analizës
                    <input name="lloji" value={fushat.lloji} onChange={ndrysho} required />
                </label>
                <label>
                    Rezultati
                    <input 
                    name="rezultati"
                    type="number"
                    step="0.01"
                    value={fushat.rezultati}
                    onChange={ndrysho} required
                    />
                </label>
                <label>
                    Njësia
                    <input name="njesia" value={fushat.njesia} onChange={ndrysho} required/>
                </label>
                <label>
                    Kufiri i poshtëm
                    <input 
                    name="kufiri_i_poshtem"
                    type="number"
                    step="0.01"
                    value={fushat.kufiri_i_poshtem}
                    onChange={ndrysho} required
                    />
                </label>
                <label>
                    Kufiri i sipërm
                    <input
                    name="kufiri_i_siperm"
                    type="number"
                    step="0.01"
                    value={fushat.kufiri_i_siperm}
                    onChange={ndrysho} required
                    />
                </label>
                <button type="submit" disabled={!vizitaId}>
                    Regjistro
                </button>
            </form>
            {mesazhi && (
                <p className="sukses" role="status">
                    {mesazhi}
                </p>
            )}
            {gabimi && (
                <p className="gabim" role="alert">
                    {gabimi}
                </p>
            )}
        </div>
        {analizat.length > 0 && (
            <div className="karta">
                <TabelaEAnalizave analizat={analizat} />
            </div>
        )}
        </>
    );
}

export function TabelaEAnalizave({ analizat }) {
  return (
    <div className="tabela-kuti">
      <table>
        <thead>
          <tr>
            <th>Data</th>
            <th>Lloji</th>
            <th>Rezultati</th>
            <th>Kufijtë</th>
            <th>Statusi</th>
          </tr>
        </thead>
        <tbody>
          {analizat.map((a) => (
            <tr key={a.id}>
              <td>{a.data}</td>
              <td>{a.lloji}</td>
              <td>
                {a.rezultati} {a.njesia}
                <ShkallaERezultatit analiza={a} />
              </td>
              <td>
                {a.kufiri_i_poshtem} - {a.kufiri_i_siperm}
              </td>
              <td>
                <span
                  className={
                    a.statusi === 'jashte_kufijve' ? 'etiketa etiketa-jashte' : 'etiketa etiketa-normal'
                  }
                >
                  {a.statusi === 'jashte_kufijve' ? 'Jashtë kufijve' : 'Normal'}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
 
function ShkallaERezultatit({ analiza }) {
  const poshte = Number(analiza.kufiri_i_poshtem);
  const siper = Number(analiza.kufiri_i_siperm);
  const vlera = Number(analiza.rezultati);
  const pozita = Math.min(98, Math.max(2, 25 + (50 * (vlera - poshte)) / (siper - poshte)));
  const jashte = analiza.statusi === 'jashte_kufijve';
 
  return (
    <div className="shkalla" aria-hidden="true">
      <div className="shkalla-normale" />
      <div className={jashte ? 'shkalla-pika jashte-pika' : 'shkalla-pika'} style={{ left: `${pozita}%` }} />
    </div>
  );
}