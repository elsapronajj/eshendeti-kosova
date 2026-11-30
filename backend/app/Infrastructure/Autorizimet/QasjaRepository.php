<?php

namespace App\Infrastructure\Autorizimet;

use Illuminate\Database\Eloquent\Collection;

class QasjaRepository
{
    public function krijo(array $teDhenat): Qasja
    {
        return Qasja::create ($teDhenat);
    }
    public function perDosjen(int $dosjeId): Collection
    {
        return Qasja::where('dosje_id', $dosjeId)
            ->orderByDesc('data_ora')
            ->get();
    }
}