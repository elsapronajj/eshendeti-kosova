<?php

namespace App\Infrastructure\HistorikuKlinik;

class VizitaRepository
{
    public function gjej(int $id): ?Vizita
    {
        return Vizita::find($id);
    }

    public function krijo(array $teDhenat): Vizita
    {
        return Vizita::create($teDhenat);
    }

    public function shtoDiagnoze(Vizita $vizita, array $teDhenat): Diagnoza
    {
        return $vizita->diagnozat()->create($teDhenat);
    }

    public function gjejDiagnozen(int $id): ?Diagnoza
    {
        return Diagnoza::find($id);
    }

    public function ndryshoStatusinEDiagnozes(Diagnoza $diagnoza, string $statusi): Diagnoza
    {
        $diagnoza->statusi = $statusi;
        $diagnoza->save();

        return $diagnoza;
    }

    public function shtoTerapi(Vizita $vizita, array $teDhenat): Terapia
    {
        return $vizita->terapite()->create($teDhenat);
    }
}
