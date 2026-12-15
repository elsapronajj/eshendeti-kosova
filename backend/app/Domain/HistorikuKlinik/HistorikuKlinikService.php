<?php

namespace App\Domain\HistorikuKlinik;

use App\Domain\Autorizimet\AutorizimetService;
use App\Infrastructure\HistorikuKlinik\DosjaRepository;
use App\Infrastructure\HistorikuKlinik\Vizita;
use App\Infrastructure\HistorikuKlinik\VizitaRepository;
use App\Infrastructure\Shared\PacientiRepository;
use Illuminate\Auth\Access\AuthorizationException;
use InvalidArgumentException;

class HistorikuKlinikService
{
    public const LLOJET_E_VIZITES = ['urgjence', 'kontroll', 'shtrim'];

    public const NIVELET_E_ASHPERSISE = ['e_lehte', 'mesatare', 'e_rende'];

    public function __construct(
        private PacientiRepository $pacientet,
        private DosjaRepository $dosjet,
        private VizitaRepository $vizitat,
        private AutorizimetService $autorizimet,
    ){

    }

    public function kerkoPacientin(string $numriPersonal): ?array 
    {
        return $this->pacientet->gjejMeNumrinPersonal($numriPersonal)?->toArray();
    }

    public function krijoDosjen(string $numriPersonal): array
    {
        $pacienti=$this->pacientet->gjejMeNumrinPersonal($numriPersonal);

        if($pacienti === null){
            throw new InvalidArgumentException('Pacienti me këtë numër personal nuk ekziston.');
        }

        if($this->dosjet->perPacientin($pacienti->id) !== null){
            throw new InvalidArgumentException('Pacienti e ka tashmë një dosje.');
        }

        return $this->dosjet->krijo($pacienti->id)->toArray();
    }

    public function hapDosjen(int $mjekId, string $numriPersonal, string $arsyeja, bool $emergjence = false): array
    {
        if (trim($arsyeja) === ''){
            throw new InvalidArgumentException('Arsyeja e hapjes së dosjes është e detyrueshme.');
        }

        $pacienti= $this->pacientet->gjejMeNumrinPersonal($numriPersonal);

        if($pacienti === null){
            throw new InvalidArgumentException('Pacienti me këtë numër personal nuk ekziston.');
        }

        $dosja = $this->dosjet->perPacientin($pacienti->id);

        if($dosja === null){
            throw new InvalidArgumentException('Pacienti nuk ka dosje.');
        }

        if(! $this->autorizimet->kaQasje($mjekId, $pacienti->id, $emergjence)){
            throw new AuthorizationException('Mjeku nuk ka qasje në dosjen e këtij pacienti.');
        }

        $this->autorizimet->regjistroQasjen($mjekId, $dosja->id, $arsyeja, $emergjence);

        return $this->dosjet->meHistorikun($dosja->id)->toArray();
    }

    public function shtoVizite(int $dosjeId, int $mjekId, int $institucionId, string $lloji, string $arsyeja, string $pershkrimi): array
    {
        $dosja = $this->dosjet->gjej($dosjeId);

        if($dosja === null){
            throw new InvalidArgumentException('Dosja nuk ekziston.');
        }

        if(! in_array($lloji, self::LLOJET_E_VIZITES, true)){
            throw new InvalidArgumentException('Lloji i vizitës duhet të jetë urgjence, kontroll ose shtrim.');
        }

        $vizita = $this->vizitat->krijo([
            'dosje_id' => $dosjeId,
            'mjek_id' => $mjekId,
            'institucion_id' => $institucionId,
            'data' => now()->toDateString(),
            'lloji' => $lloji,
            'arsyeja' => $arsyeja,
            'pershkrimi' => $pershkrimi,
        ]);

        $this->dosjet->shenoPerditesimin($dosja);

        return $vizita->load(['mjeku', 'institucioni'])->toArray();
    }

    public function shtoDiagnoze(int $vizitaId, string $kodi, string $pershkrimi): array
    {
        $vizita = $this->vizitaOseGabim($vizitaId);

        if(trim($kodi) === ''){
            throw new InvalidArgumentException('Kodi i diagnozës është i detyrueshëm.');
        }

        return $this->vizitat->shtoDiagnoze($vizita, [
            'kodi' => $kodi,
            'pershkrimi' => $pershkrimi,
            'data' => now()->toDateString(),
            'statusi' => 'aktive',
        ])->toArray();
    }

    public function mbyllDiagnozen(int $diagnozaId): array
    {
        $diagnoza = $this->vizitat->gjejDiagnozen($diagnozaId);

        if($diagnoza === null){
            throw new InvalidArgumentException('Diagnoza nuk u gjet.');
        }

        if($diagnoza->statusi === 'jo_aktive'){
            throw new InvalidArgumentException('Diagnoza është mbyllur më parë.');
        }

        return $this->vizitat->ndryshoStatusinEDiagnozes($diagnoza, 'jo_aktive')->toArray();
    }

    public function shtoTerapi(int $vizitaId, string $medikamenti, string $dozimi, string $dataEFillimit, ?string $dataEPerfundimit = null): array
    {
        $vizita = $this->vizitaOseGabim($vizitaId);

        if($dataEPerfundimit !== null && $dataEPerfundimit < $dataEFillimit){
            throw new InvalidArgumentException('Data e përfundimit nuk mund të jetë para datës së fillimit.');
        }

        return $this->vizitat->shtoTerapi($vizita, [
         'medikamenti' => $medikamenti,
         'dozimi' => $dozimi,
         'data_e_fillimit' => $dataEFillimit,
         'data_e_perfundimit' => $dataEPerfundimit,
        ])->toArray();
    }
    

    public function shtoAlergji(int $dosjeId, string $substanca, string $ashpersia): array
    {
        $dosja = $this->dosjet->gjej($dosjeId);

        if($dosja === null){
           throw new InvalidArgumentException('Dosja nuk ekziston.');
        }

        if(! in_array($ashpersia, self::NIVELET_E_ASHPERSISE, true)){
            throw new InvalidArgumentException('Ashpërsia duhet të jetë e_lehte, mesatare ose e_rende.');
        }

        $alergjia = $this->dosjet->shtoAlergji($dosja, [
            'substanca' => $substanca,
            'ashpersia' => $ashpersia,
        ]);

        $this->dosjet->shenoPerditesimin($dosja);

        return $alergjia->toArray();
    }

    public function merrViziten(int $vizitaId): ?array
    {
        $vizita = $this->vizitat->gjej($vizitaId);

        if($vizita === null) {
           return null;
        }

        return array_merge($vizita->toArray(), ['pacient_id' => $vizita->dosja->pacient_id]);
    }

    private function vizitaOseGabim(int $vizitaId): Vizita
    {
        $vizita = $this->vizitat->gjej($vizitaId);

        if($vizita === null) {
           throw new InvalidArgumentException('Vizita nuk ekziston.');
        }

        return $vizita;
    }
}
    