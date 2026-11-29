<?php 

namespace App\Infrastructure\Shared;

class PacientiRepository
{
    public function gjej(int $id): ?Pacienti
    {
        return Pacienti::find($id);
    }

    public function gjejMeNumrinPersonal(string $numriPersonal): ?Pacienti
    {
        return Pacienti::where('numri_personal' , $numriPersonal)->first();
    }

    public function krijo(array $teDhenat): Pacienti
    {
        return Pacienti::create($teDhenat);
    }
}
