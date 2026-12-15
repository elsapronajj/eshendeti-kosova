<?php

namespace App\Infrastructure\Autorizimet;

use Illuminate\Database\Eloquent\Collection;

class AutorizimiRepository
{
    public function gjej(int $id): ?Autorizimi
    {
        return Autorizimi::find($id);
    }

    public function aktivePerPacientin(int $pacientId): Collection
    {
        return Autorizimi::where('pacient_id', $pacientId)
            ->where('statusi', 'aktiv')
            ->get();
    }

    public function perPacientin(int $pacientId): Collection
    {
        return Autorizimi::where('pacient_id', $pacientId)
            ->with('institucioni')
            ->orderByDesc('data_e_fillimit')
            ->get();
    }

    public function krijo(array $teDhenat): Autorizimi
    {
        return Autorizimi::create($teDhenat);
    }

    public function ruaj(Autorizimi $autorizimi): void
    {
        $autorizimi->save();
    }
}
