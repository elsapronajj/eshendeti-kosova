import {useEffect, useState} from 'react';
import {get} from '../api/ApiKlienti';
import {TabelaEAnalizave} from './Analizat';

export default function AnalizatJashteKufijve(){
    const [analizat, setAnalizat] = useState([]);
    const [gabimi, setGabimi] = useState('');

    useEffect(() => {
        get('/analizat/jashte-kufijve') 
        .then(setAnalizat)
        .catch(() => setGabimi('Analizat nuk u ngarkuan.'));
    }, []);

    return(
        <>
        <h1>Analizat jashtë kufijve</h1>
        <p className="nentitulli">Të gjitha rezultatet që kanë dalë jashtë kufijve normal.</p>
        <div className="karta">
            {gabimi && (
                <p className="gabim" role="alert">
                    {gabimi}
                </p>
            )}
            {analizat.length === 0 && !gabimi ? (
                <p>Nuk ka analiza jashtë kufijve.</p>
            ): (
                <TabelaEAnalizave analizat={analizat} />
            )}
        </div>
        </>
    );
}