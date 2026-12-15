<?php

namespace App\Infrastructure\Autorizimet;

use Illuminate\Database\Eloquent\Collection;

class QasjaRepository
{
    public function krijo(array $teDhenat): Qasja
    {
        return Qasja::create($teDhenat);
    }

    public function perDosjen(int $dosjeId): Collection
    {
        return Qasja::where('dosje_id', $dosjeId)
            ->with('mjeku')
            ->orderByDesc('data_ora')
            ->get();
    }

   public function perPacientin(int $pacientId): Collection
{
    return Qasja::whereHas('dosja', function ($query) use ($pacientId) {
        $query->where('pacient_id', $pacientId);
    })
        ->with('mjeku')
        ->orderByDesc('data_ora')
        ->get();
}
}
