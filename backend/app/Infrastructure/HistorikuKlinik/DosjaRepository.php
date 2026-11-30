<?php
namespace App\Infrastructure\HistorikuKlinik;

class DosjaRepository
{ 
    public function gjej(int $id): ?Dosja
    {
        return Dosja::find($id);
    }

    public function perPacientin(int $pacientId): ?Dosja
    {
        return Dosja::where('pacient_id', $pacientId)->first();
    }

    public function krijo(int $pacientId): Dosja
    {
        $sot = now()->toDateString();

        return Dosja::create([
            'pacient_id' => $pacientId,
            'data_e_krijimit' => $sot,
            'data_e_perditesimit' => $sot,
        ]);
    }

    public function shenoPerditesimin(Dosja $dosja): void
    {
        $dosja->data_e_perditesimit = now()->toDateString();
        $dosja->save();
    }

    public function shtoAlergji(Dosja $dosja, array $teDhenat): Alergjia
    {
        return $dosja->alergjite()->create($teDhenat);
    }

    public function meHistorikun(int $dosjeId): ?Dosja
    {
        return Dosja::with([
            'pacienti',
            'alergjite',
            'vizitat' => fn ($q) => $q->orderByDesc('data'),
            'vizitat.mjeku',
            'vizitat.institucioni',
            'vizitat.diagnozat',
            'vizitat.terapite',
        ])->find($dosjeId);
    }
}