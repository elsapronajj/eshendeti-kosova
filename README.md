# eShëndeti Kosova

Sistem kombëtar për shkëmbimin e të dhënave shëndetësore të pacientëve ndërmjet institucioneve shëndetësore në Kosovë.

Projekt në lëndën **Dizajni i Sistemit të Softuerit**, Kolegji UBT, 2026.

## Përshkrimi i projektit

eShëndeti Kosova është një projekt full-stack studentor, i ndërtuar me Laravel REST API në backend dhe React në frontend.

Sistemi implementohet në të gjitha spitalet dhe QKMF-të e Kosovës. Çdo pacient regjistrohet një herë me numrin personal dhe ka një dosje shëndetësore të vetme kombëtare. Në cilindo institucion që paraqitet, mjeku i autorizuar mund të shohë:

- në cilat spitale dhe QKMF ka qenë pacienti;
- çfarë kontrollesh ka kryer;
- cilat diagnoza i janë vendosur dhe cila është gjendja e tij;
- çfarë terapie merr;
- si i kanë dalë analizat laboratorike.

Pacienti vendos cilat institucione kanë qasje në dosjen e tij, dhe çdo hapje e dosjes regjistrohet. Ideja mbështetet në dosjen elektronike të pacientit që përdoret në Zvicër.

## Problemi

Institucionet shëndetësore në Kosovë nuk kanë një sistem të përbashkët për të dhënat e pacientëve. Kur pacienti shkon në një institucion tjetër, mjeku nuk e di historikun e tij, ndaj kontrollet dhe analizat shpesh përsëriten, kurse informacione kritike, si alergjitë ose terapia aktuale, mund të mungojnë në urgjencë.

## Ekipi dhe përgjegjësitë

| Anëtari | Moduli | Paketat / klasat |
|---|---|---|
| Elsa Pronaj | Historiku klinik | `frontend/src/faqet`: Pacientet, DosjaEPacientit, FormularetEDosjes<br>`App\Application\HistorikuKlinik`: HistorikuKlinikController<br>`App\Domain\HistorikuKlinik`: HistorikuKlinikService<br>`App\Infrastructure\HistorikuKlinik`: Dosja, Alergjia, Vizita, Diagnoza, Terapia, DosjaRepository, VizitaRepository<br>`tests/Unit`: HistorikuKlinikServiceTest |
| Olta Mucolli | Analizat laboratorike | `frontend/src/faqet`: Analizat, AnalizatJashteKufijve<br>`App\Application\Analizat`: AnalizatController<br>`App\Domain\Analizat`: AnalizatService, VezhguesIAnalizave, NjoftimiIMjekut<br>`App\Infrastructure\Analizat`: Analiza, AnalizaRepository<br>`tests/Unit`: AnalizatServiceTest |
| Julindë Rexhepi | Autorizimet dhe qasja | `frontend/src/faqet`: Autorizimet, RegjistriIQasjeve<br>`App\Application\Autorizimet`: AutorizimetController<br>`App\Domain\Autorizimet`: AutorizimetService, StrategjiaEQasjes, QasjaNormale, QasjaEmergjente<br>`App\Infrastructure\Autorizimet`: Autorizimi, Qasja, AutorizimiRepository, QasjaRepository<br>`tests/Unit`: AutorizimetServiceTest |
| I gjithë grupi | Puna e përbashkët | `frontend/src`: App, faqet Ballina, Login, Regjistrimi, NukUGjet, `komponentet`, `konteksti`, `api`, `ndihmes`<br>`App\Application\Auth`: AuthController; `App\Http\Middleware`: KontrolloRolin<br>`App\Domain\Shared`: TokenService, PerdoruesitService<br>`App\Infrastructure\Shared`: Pacienti, Mjeku, Institucioni, RefreshToken dhe repository-t e tyre; `App\Models`: User<br>Migrimet, seeder-at, modeli konceptual |

## Arkitektura

Sistemi përdor **stilin shtresor strikt** me katër shtresa; secila shtresë thërret vetëm shtresën poshtë saj:

| Shtresa | Ku | Përmbajtja |
|---|---|---|
| Presentation | `frontend/src` | Faqet React, që komunikojnë me API-në përmes `ApiKlienti` (HTTP/JSON) |
| Application | `backend/app/Application`, `routes/api.php` | Kontrollerët: validojnë kërkesën, kontrollojnë rolin, kthejnë JSON |
| Domain | `backend/app/Domain` | Shërbimet e moduleve (Facade) dhe rregullat e biznesit |
| Data Access | `backend/app/Infrastructure`, `app/Models` | Modelet Eloquent dhe repository-t (MySQL) |

Çdo modul ka paketën e vet në çdo shtresë. Modulet komunikojnë vetëm në shtresën Domain, përmes fasadës së modulit tjetër:

| Moduli | Përdor |
|---|---|
| Autorizimet dhe qasja | – (moduli bazë) |
| Historiku klinik | `AutorizimetService.kaQasje()`, `regjistroQasjen()` |
| Analizat laboratorike | `HistorikuKlinikService.merrViziten()`, `AutorizimetService.kaQasje()` |

### Modelet e projektimit

| Modeli | Ku | Pse |
|---|---|---|
| Facade | `HistorikuKlinikService`, `AnalizatService`, `AutorizimetService` | Modulet e tjera përdorin vetëm këtë klasë |
| Observer | `VezhguesIAnalizave`, `NjoftimiIMjekut` | Mjeku njoftohet kur rezultati del jashtë kufijve, pa e lidhur shërbimin me kanalin e njoftimit |
| Strategy | `StrategjiaEQasjes`, `QasjaNormale`, `QasjaEmergjente` | Rregulli i qasjes ndërrohet pa ndryshuar `AutorizimetService` |

![Shtresat e arkitekturës](diagramet/ShtresatArkitekturore.drawio.png)

## Teknologjitë

Laravel 13 (PHP), Eloquent, MySQL, JWT (access token 15 minuta, refresh token 7 ditë në cookie HttpOnly) · React, Vite, React Router, Axios.

## Ekzekutimi

### Backend

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
php artisan jwt:secret
```

Në `backend/.env` vendos të dhënat e MySQL (`DB_DATABASE=eshendeti`, `DB_USERNAME`, `DB_PASSWORD`), pastaj:

```bash
php artisan migrate:fresh --seed
php artisan serve
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Aplikacioni hapet në `http://localhost:5173`.

### Llogaritë për testim

| Roli | Email | Fjalëkalimi |
|---|---|---|
| Mjek | `mjeku@eshendeti.test` | `Fjalekalimi123` |
| Pacient | `pacienti@eshendeti.test` | `Fjalekalimi123` |
| Administrator | `admin@eshendeti.test` | `Fjalekalimi123` |

Pacientja **Drita Krasniqi** (`1111222233`) nuk ka dosje dhe as llogari; me të provohet regjistrimi i pacientit dhe krijimi i dosjes.

## Testimi

```bash
cd backend
php artisan test
```

## Dokumentet

| Dokumenti | Skedari |
|---|---|
| Modeli konceptual | `diagramet/ModeliKonceptual-eShendeti.drawio.png` |
| Modeli i transformuar (diagrami i klasave) | `diagramet/modeli konceptual i transformuar.png` |
| Dokumenti i arkitekturës (SAD) | `diagramet/Dokumenti i arkitekturës së softuerit (SAD).docx` |
| Dokumenti i dizajnit të detajuar (DDD) | `diagramet/Dokumenti i dizajnit të detajuar (DDD).docx` |

> Skedari `.env` nuk ngarkohet në GitHub; në repozitor ruhet vetëm `.env.example`. Të gjitha të dhënat janë fiktive.
