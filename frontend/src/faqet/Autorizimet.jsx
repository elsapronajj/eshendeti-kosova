import { useEffect, useState } from 'react';
import { del, get, post } from '../api/ApiKlienti';
import { useAuth } from '../konteksti/auth';
import { dataShqip } from '../ndihmes/datat';
import { institucionet } from '../ndihmes/institucionet';

function statusiIAutorizimit(a) {
    if (a.statusi === 'revokuar') return 'Revokuar';

    const sot = new Date().toISOString().slice(0, 10);

    if (a.data_e_skadimit && a.data_e_skadimit < sot) return 'Skaduar';

    return 'Aktiv';
}

const fushatBosh = {
    institucion_id: '',
    lloji: 'i_perhershem',
    data_e_fillimit: '',
    data_e_skadimit: '',
};

export default function Autorizimet() {
    const { perdoruesi } = useAuth();
    const [fushat, setFushat] = useState(fushatBosh);
    const [autorizimet, setAutorizimet] = useState([]);
    const [mesazhi, setMesazhi] = useState('');
    const [gabimi, setGabimi] = useState('');

    async function ngarko() {
        try {
            setAutorizimet(await get('/autorizimet'));
        } catch {
            setGabimi('Autorizimet nuk u ngarkuan.');
        }
    }

    useEffect(() => {
        get('/autorizimet')
            .then((te) => setAutorizimet(te))
            .catch(() => setGabimi('Autorizimet nuk u ngarkuan.'));
    }, []);

    function ndrysho(e) {
        setFushat({ ...fushat, [e.target.name]: e.target.value });
    }

    async function jep(e) {
        e.preventDefault();
        setMesazhi('');
        setGabimi('');

        try {
            await post('/autorizimet', {
                pacient_id: perdoruesi.pacient_id,
                institucion_id: fushat.institucion_id,
                lloji: fushat.lloji,
                data_e_fillimit: fushat.data_e_fillimit,
                data_e_skadimit: fushat.lloji === 'i_perkohshem' ? fushat.data_e_skadimit : null,
            });

            await ngarko();
            setFushat(fushatBosh);
            setMesazhi('Autorizimi u dha me sukses.');
        } catch (g) {
            setGabimi(g.response?.data?.message ?? 'Autorizimi nuk u dha.');
        }
    }

    async function revoko(id) {
        setMesazhi('');
        setGabimi('');

        try {
            await del(`/autorizimet/${id}`);
            setAutorizimet(autorizimet.map((a) =>
                (a.id === id ? { ...a, statusi: 'revokuar' } : a)
            ));
            setMesazhi('Autorizimi u revokua.');
        } catch (g) {
            setGabimi(g.response?.data?.mesazhi ?? 'Revokimi dështoi.');
        }
    }

    return (
        <>
            <h1>Autorizimet e qasjes</h1>
            <p className="nentitulli">
                Mjekët e institucionit që e autorizoni mund ta hapin dosjen tuaj derisa ta revokoni ose të skadojë.
            </p>

            <div className="karta">
                <h2>Jep autorizim për qasje në dosje</h2>

                <form className="formulari" onSubmit={jep}>
                    <label>
    Institucioni
    <select
        name="institucion_id"
        value={fushat.institucion_id}
        onChange={ndrysho}
        required
    >
        <option value="">Zgjidhni institucionin</option>
        {institucionet.map((institucioni) => (
            <option key={institucioni.id} value={institucioni.id}>
                {institucioni.emri}
            </option>
        ))}
    </select>
</label>

                    <label>
                        Lloji
                        <select name="lloji" value={fushat.lloji} onChange={ndrysho}>
                            <option value="i_perhershem">I përhershëm</option>
                            <option value="i_perkohshem">I përkohshëm</option>
                        </select>
                    </label>

                    <label>
                        Data e fillimit
                        <input
                            name="data_e_fillimit"
                            type="date"
                            value={fushat.data_e_fillimit}
                            onChange={ndrysho}
                            required
                        />
                    </label>

                    {fushat.lloji === 'i_perkohshem' && (
                        <label>
                            Data e skadimit
                            <input
                                name="data_e_skadimit"
                                type="date"
                                value={fushat.data_e_skadimit}
                                onChange={ndrysho}
                                required
                            />
                        </label>
                    )}

                    <button type="submit">Jep autorizimin</button>
                </form>

                {mesazhi && (
                    <p className="sukses" role="status">{mesazhi}</p>
                )}

                {gabimi && (
                    <p className="gabim" role="alert">{gabimi}</p>
                )}
            </div>

            <div className="karta">
                <h2>Autorizimet e dhëna</h2>

                {autorizimet.length === 0 && (
                    <p>Nuk keni dhënë asnjë autorizim.</p>
                )}

                {autorizimet.length > 0 && (
                    <div className="tabela-kuti">
                        <table>
                            <thead>
                                <tr>
                                    <th>Institucioni</th>
                                    <th>Lloji</th>
                                    <th>Nga</th>
                                    <th>Deri</th>
                                    <th>Statusi</th>
                                    <th>
                                        <span className="vetem-lexues">Veprimi</span>
                                    </th>
                                </tr>
                            </thead>

                            <tbody>
                                {autorizimet.map((a) => (
                                    <tr key={a.id}>
                                        <td>
                                            {a.institucioni
                                                ? a.institucioni.emri
                                                : 'Institucioni ' + a.institucion_id}
                                        </td>
                                        <td>
                                            {a.lloji === 'i_perhershem'
                                                ? 'I përhershëm'
                                                : 'I përkohshëm'}
                                        </td>
                                        <td>{dataShqip(a.data_e_fillimit)}</td>
                                        <td>
                                            {a.data_e_skadimit
                                                ? dataShqip(a.data_e_skadimit)
                                                : '—'}
                                        </td>
                                        <td>
                                            <span className={
                                                statusiIAutorizimit(a) === 'Aktiv'
                                                    ? 'etiketa etiketa-normal'
                                                    : 'etiketa'
                                            }>
                                                {statusiIAutorizimit(a)}
                                            </span>
                                        </td>
                                        <td>
                                            {statusiIAutorizimit(a) === 'Aktiv' && (
                                                <button
                                                    type="button"
                                                    onClick={() => revoko(a.id)}
                                                    aria-label={`Revoko autorizimin për institucionin ${a.institucion_id}, nga ${a.data_e_fillimit}`}
                                                >
                                                    Revoko
                                                </button>
                                            )}
                                        </td>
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