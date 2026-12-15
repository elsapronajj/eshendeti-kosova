import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:8000/api',
    withCredentials: true,
    headers: {Accept: 'application/json'},
});

let accessToken = null;
let rifreskimi = null;

export function vendosToken(tokeni) {
    accessToken = tokeni;
}

export function fshiToken(){
    accessToken = null;
}

api.interceptors.request.use((konfigurimi) => {
    if (accessToken) {
        konfigurimi.headers.Authorization = `Bearer ${accessToken}`;
    }
    return konfigurimi;
});

api.interceptors.response.use(
    (pergjigjja) => pergjigjja,
    async (gabimi) => {
        const kerkesa = gabimi.config;
        const eshteAuth = kerkesa.url.includes('/login') || kerkesa.url.includes('/refresh-token');

        if (gabimi.response?.status === 401 && !kerkesa._eProvuar && !eshteAuth)
        {
            kerkesa._eProvuar = true;

            try{
                rifreskimi = rifreskimi ?? api.post('/refresh-token').finally(() => {
                    rifreskimi = null;
                });
                const pergjigjja = await rifreskimi;
                vendosToken(pergjigjja.data.access_token);
                return api(kerkesa);
            } catch (gabimiRifreskimit) {
                fshiToken();
                window.location.href = '/login';
                return Promise.reject(gabimiRifreskimit);
            }
        }
        return Promise.reject(gabimi);
    },
);

export const get = (url, parametrat) => api.get(url, { params: parametrat}).then((p) => p.data);
export const post = (url, teDhenat) => api.post(url, teDhenat).then((p) => p.data);
export const del = (url) => api.delete(url).then((p) => p.data);
export const patch = (url, teDhenat) => api.patch(url, teDhenat).then((p) => p.data);