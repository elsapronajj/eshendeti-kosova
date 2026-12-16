<?php

namespace Database\Seeders;

use App\Infrastructure\Shared\Pacienti;
use Illuminate\Database\Seeder;

class PacientiPaDosjeSeeder extends Seeder
{
    public function run(): void
    {
        Pacienti::firstOrCreate(
            ['numri_personal' => '1111222233'],
            [
                'emri' => 'Lavdim',
                'mbiemri' => 'Menxhiqi',
                'data_e_lindjes' => '1988-09-12',
                'gjinia' => 'M',
                'grupi_gjakut' => 'AB+',
                'telefoni' => '044777888',
            ]
        );
    }
}