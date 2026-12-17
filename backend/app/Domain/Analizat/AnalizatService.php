<?php

namespace App\Domain\Analizat; 

use App\Domain\Autorizimet\AutorizimetService;
use App\Domain\HistorikuKlinik\HistorikuKlinikService;
use App\Infrastructure\Analizat\AnalizaRepository;
use Illuminate\Auth\Access\AuthorizationException;
use InvalidArgumentException;

class AnalizatService
{
    private array $vezhguesit = [];

    public function __construct(
        private AnalizaRepository $analizat,
        private HistorikuKlinikService $historiku,
        private AutorizimetService $autorizimet,
        NjoftimiIMjekut $njoftimi,
    ){
        $this->shtoVezhgues($njoftimi);
    }

    public function shtoVezhgues(VezhguesIAnalizave $vezhguesi): void
    {
        $this->vezhguesit[] = $vezhguesi;
    }

    public function regjistroRezultatin(int $vizitaId, int $mjekId, string $lloji, 
    float $rezultati, string $njesia, float $kufiriIPoshtem, float $kufiriISiperm): array
    {
        $vizita = $this->historiku->merrViziten($vizitaId);

        if ($vizita === null){
            throw new InvalidArgumentException('Vizita nuk u gjet.');
        }

        if (! $this->autorizimet->kaQasje($mjekId, $vizita['pacient_id'])){
            throw new AuthorizationException('Mjeku nuk ka qasje në dosjen e këtij pacienti.');
        }

        $jashteKufijve = $rezultati < $kufiriIPoshtem || $rezultati > $kufiriISiperm;

        $analiza = $this->analizat->krijo([
            'vizite_id' => $vizitaId,
            'lloji' => $lloji,
            'rezultati' => $rezultati,
            'njesia' => $njesia,
            'kufiri_i_poshtem' => $kufiriIPoshtem,
            'kufiri_i_siperm' => $kufiriISiperm,
            'data' => now()->toDateString(),
            'statusi' => $jashteKufijve ? 'jashte_kufijve' : 'normal',
        ])->toArray();

        if ($jashteKufijve) {
            $this->njofto($analiza);
        }
        return $analiza;
    }

    public function merrAnalizatEVizites(int $vizitaId): array
    {
        return $this->analizat->perViziten($vizitaId)->toArray();
    }

    public function analizatJashteKufijve(): array
    {
        return $this->analizat->jashteKufijve()->toArray();
    }
    private function njofto(array $analiza): void
    {
        foreach ($this->vezhguesit as $vezhguesi) {
            $vezhguesi->rezultatiJashteKufijve($analiza);
        }
    }
}