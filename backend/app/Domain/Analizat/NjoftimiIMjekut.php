<?php

namespace App\Domain\Analizat;

use Illuminate\Support\Facades\Log;

class NjoftimiIMjekut implements VezhguesIAnalizave
{
    public function rezultatiJashteKufijve(array $analiza): void
    {
        Log::warning('Rezultat jashtë kufijve - njoftohet mjeku', [
            'vizite_id' => $analiza['vizite_id'],
            'lloji' => $analiza['lloji'],
            'rezultati' => $analiza['rezultati'],
            'kufijte' => $analiza['kufiri_i_poshtem'].' - '.$analiza['kufiri_i_siperm'],
            ]);
    }
}