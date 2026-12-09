<?php 

namespace Database\Seeders;

use App\Infrastructure\Shared\Mjeku;
use App\Infrastructure\Shared\Pacienti;
use App\Models\User;
use Illuminate\Database\Seeder;

class UserSeeder extends Seeder
{
    public function run(): void
    {
    User::create([
        'name' => 'Administratori',
        'email' => 'admin@eshendeti.test',
        'password' => 'Fjalekalimi123',
        'roli' => 'administrator',
    ]);

    $mjeku = Mjeku::where('numri_i_licences', 'LIC-1001')->first();

    User::create([
        'name' => $mjeku->emri.' '.$mjeku->mbiemri,
        'email' => 'mjeku@eshendeti.test',
        'password' => 'Fjalekalimi123',
        'roli' => 'mjek',
        'mjek_id' => $mjeku->id,
    ]);

    $pacienti = Pacienti::where('numri_personal', '1234567890')->first();

    User::create([
        'name' => $pacienti->emri.' '.$pacienti->mbiemri,
        'email' => 'pacienti@eshendeti.test',
        'password' => 'Fjalekalimi123',
        'roli' => 'pacient',
        'pacient_id' => $pacienti->id,
    ]);

    }

}