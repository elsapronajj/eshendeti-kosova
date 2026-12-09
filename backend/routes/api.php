<?php

use App\Application\HistorikuKlinik\HistorikuKlinikController;
use Illuminate\Support\Facades\Route;

// Moduli: Historiku klinik
Route::get('/pacientet/{numriPersonal}', [HistorikuKlinikController::class, 'kerkoPacientin'])->where('numriPersonal', '[0-9]{10}');
Route::get('/pacientet/{numriPersonal}/dosja', [HistorikuKlinikController::class, 'hapDosjen'])->where('numriPersonal', '[0-9]{10}');
Route::post('/dosjet/{dosjeId}/vizitat', [HistorikuKlinikController::class, 'shtoViziten']);
Route::post('/vizitat/{vizitaId}/diagnozat', [HistorikuKlinikController::class, 'shtoDiagnozen']);
Route::post('/vizitat/{vizitaId}/terapite', [HistorikuKlinikController::class, 'shtoTerapine']);
Route::post('/dosjet/{dosjeId}/alergjite', [HistorikuKlinikController::class, 'shtoAlergjine']);