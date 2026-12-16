<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $this->call(InstitucioniSeeder::class);
        $this->call(MjekuSeeder::class);
        $this->call(PacientiSeeder::class);
        $this->call(PacientiPaDosjeSeeder::class);
        $this->call(UserSeeder::class);
    }
}
