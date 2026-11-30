<?php

namespace App\Infrastructure\Analizat;

use Illuminate\Database\Eloquent\Collection;

class AnalizaRepository
{
    public function krijo(array $teDhenat): Analiza
    {
        return Analiza::create($teDhenat);
    }
    
    public function perViziten(int $vizitaId): Collection
    {
        return Analiza::where('vizite_id', $vizitaId)
            ->orderByDesc('data')
            ->get();
    }

    public function jashteKufijve(): Collection
    {
        return Analiza::where('statusi', 'jashte_kufijve')
            ->orderByDesc('data')
            ->get();
    }
}