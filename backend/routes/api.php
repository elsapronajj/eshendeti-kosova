<?php

use App\Application\HistorikuKlinik\HistorikuKlinikController;
use App\Application\Analizat\AnalizatController;
use App\Application\Autorizimet\AutorizimetController;
use App\Application\Auth\AuthController;
use Illuminate\Support\Facades\Route;

// Moduli: Historiku klinik
Route::middleware(['auth:api', 'roli:mjek'])->group(function () {
Route::get('/pacientet/{numriPersonal}', [HistorikuKlinikController::class, 'kerkoPacientin'])->where('numriPersonal', '[0-9]{10}');
Route::get('/pacientet/{numriPersonal}/dosja', [HistorikuKlinikController::class, 'hapDosjen'])->where('numriPersonal', '[0-9]{10}');
Route::post('/pacientet/{numriPersonal}/dosja', [HistorikuKlinikController::class, 'krijoDosjen'])->where('numriPersonal', '[0-9]{10}');
Route::post('/dosjet/{dosjeId}/vizitat', [HistorikuKlinikController::class, 'shtoViziten']);
Route::post('/vizitat/{vizitaId}/diagnozat', [HistorikuKlinikController::class, 'shtoDiagnozen']);
Route::patch('/diagnozat/{diagnozaId}/mbyll', [HistorikuKlinikController::class, 'mbyllDiagnozen']);
Route::post('/vizitat/{vizitaId}/terapite', [HistorikuKlinikController::class, 'shtoTerapine']);
Route::post('/dosjet/{dosjeId}/alergjite', [HistorikuKlinikController::class, 'shtoAlergjine']);
});

// Moduli: Analizat Laboratorike (vetem mjeku)
Route::middleware(['auth:api', 'roli:mjek'])->group(function (){
Route::post('/vizitat/{vizitaId}/analizat', [AnalizatController::class, 'regjistroRezultatin']);
Route::get('/vizitat/{vizitaId}/analizat', [AnalizatController::class,'analizatEVizites']);
Route::get('/analizat/jashte-kufijve', [AnalizatController::class, 'jashteKufijve']);
});

// Moduli: Autorizimet dhe qasja
Route::middleware('auth:api')->group(function () {
    Route::get('/qasja/kontrollo', [AutorizimetController::class, 'kontrolloQasjen'])->middleware('roli:mjek');
    Route::get('/autorizimet', [AutorizimetController::class, 'autorizimetEMia'])->middleware('roli:pacient');
    Route::get('/qasjet', [AutorizimetController::class, 'qasjetEMia'])->middleware('roli:pacient');
    Route::post('/autorizimet', [AutorizimetController::class, 'jepAutorizim'])->middleware('roli:pacient');
    Route::delete('/autorizimet/{id}', [AutorizimetController::class, 'revokoAutorizim'])->middleware('roli:pacient');
    Route::get('/dosjet/{dosjeId}/qasjet', [AutorizimetController::class, 'regjistriIQasjeve'])->middleware('roli:administrator');
    });

// Autentifikimi (puna e perbashket)
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login'])->name('login');
Route::post('/refresh-token', [AuthController::class, 'refreshToken']);

Route::middleware('auth:api')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);
});