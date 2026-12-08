<?php 
namespace Database\Seeders;

use App\Infrastructure\HistorikuKlinik\Dosja;
use App\Infrastructure\Shared\Pacienti;
use Illuminate\Database\Seeder;

class PacientiSeeder extends Seeder
{
    public function run(): void
    {
        $pacientet = [
            [ 
                'numri_personal' => '1234567890',
                'emri' => 'Bora',
                'mbiemri' => 'Sheremti',
                'data_e_lindjes' => '2006-04-01',
                'gjinia' => 'F',
                'grupi_gjakut' => 'A+',
                'telefoni' => '044111222'
            ],
            [
                'numri_personal' => '1234123412',
                'emri' => 'Anda',
                'mbiemri' => 'Haxhimehmeti',
                'data_e_lindjes' => '2000-01-15',
                'gjinia' => 'F',
                'grupi_gjakut' => 'B-',
                'telefoni' => '044333444'
            ],
            [
                'numri_personal' => '9876543210',
                'emri' => 'Blerim',
                'mbiemri' => 'Zylfiu',
                'data_e_lindjes' => '1995-07-20',
                'gjinia' => 'M',
                'grupi_gjakut' => 'O+',
                'telefoni' => '044555666'
            ]
        ];

        $sot = now()->toDateString();

        foreach ($pacientet as $teDhenat){
            $pacienti = Pacienti::create($teDhenat);

            Dosja::create([
                'pacient_id' => $pacienti->id,
                'data_e_krijimit' => $sot,
                'data_e_perditesimit' => $sot,
            ]);
         }
      }

    }
