<?php

namespace Tests\Unit;

use App\Domain\Autorizimet\AutorizimetService;
use App\Domain\HistorikuKlinik\HistorikuKlinikService;
use App\Infrastructure\HistorikuKlinik\Alergjia;
use App\Infrastructure\HistorikuKlinik\Diagnoza;
use App\Infrastructure\HistorikuKlinik\Dosja;
use App\Infrastructure\HistorikuKlinik\DosjaRepository;
use App\Infrastructure\HistorikuKlinik\Vizita;
use App\Infrastructure\HistorikuKlinik\VizitaRepository;
use App\Infrastructure\Shared\Pacienti;
use App\Infrastructure\Shared\PacientiRepository;
use Illuminate\Auth\Access\AuthorizationException;
use InvalidArgumentException;
use Mockery;
use Tests\TestCase;

class HistorikuKlinikServiceTest extends TestCase
{
    private $pacientet;
    private $dosjet;
    private $vizitat;
    private $autorizimet;
    private HistorikuKlinikService $sherbimi;

    protected function setUp(): void
    {
        parent::setUp();

        $this->pacientet = Mockery::mock(PacientiRepository::class);
        $this->dosjet = Mockery::mock(DosjaRepository::class);
        $this->vizitat = Mockery::mock(VizitaRepository::class);
        $this->autorizimet = Mockery::mock(AutorizimetService::class);

        $this->sherbimi = new HistorikuKlinikService(
            $this->pacientet,
            $this->dosjet,
            $this->vizitat,
            $this->autorizimet,
        );
    }

    private function pacientiMeDosje(): Dosja
    {
        $pacienti = (new Pacienti())->forceFill(['id' => 5, 'numri_personal' => '1234567890']);
        $dosja = (new Dosja())->forceFill(['id' => 3, 'pacient_id' => 5]);

        $this->pacientet->shouldReceive('gjejMeNumrinPersonal')->with('1234567890')->andReturn($pacienti);
        $this->dosjet->shouldReceive('perPacientin')->with(5)->andReturn($dosja);

        return $dosja;
    }

    public function test_hapDosjen_me_qasje_e_regjistron_qasjen_dhe_e_kthen_dosjen(): void
    {
        $dosja = $this->pacientiMeDosje();
        $this->autorizimet->shouldReceive('kaQasje')->with(2, 5, false)->andReturn(true);
        $this->autorizimet->shouldReceive('regjistroQasjen')->once()->with(2, 3, 'Kontroll', false);
        $this->dosjet->shouldReceive('meHistorikun')->with(3)->andReturn($dosja);

        $rezultati = $this->sherbimi->hapDosjen(2, '1234567890', 'Kontroll');

        $this->assertSame(3, $rezultati['id']);
    }

    public function test_hapDosjen_pa_qasje_hedh_gabim_dhe_nuk_e_regjistron_qasjen(): void
    {
        $this->pacientiMeDosje();
        $this->autorizimet->shouldReceive('kaQasje')->with(2, 5, false)->andReturn(false);
        $this->autorizimet->shouldNotReceive('regjistroQasjen');

        $this->expectException(AuthorizationException::class);

        $this->sherbimi->hapDosjen(2, '1234567890', 'Kontroll');
    }

    public function test_hapDosjen_ne_emergjence_e_regjistron_qasjen_si_emergjente(): void
    {
        $dosja = $this->pacientiMeDosje();
        $this->autorizimet->shouldReceive('kaQasje')->with(2, 5, true)->andReturn(true);
        $this->autorizimet->shouldReceive('regjistroQasjen')->once()->with(2, 3, 'Aksident', true);
        $this->dosjet->shouldReceive('meHistorikun')->with(3)->andReturn($dosja);

        $this->sherbimi->hapDosjen(2, '1234567890', 'Aksident', true);
    }

    public function test_hapDosjen_pa_arsye_hedh_gabim(): void
    {
        $this->autorizimet->shouldNotReceive('kaQasje');

        $this->expectException(InvalidArgumentException::class);

        $this->sherbimi->hapDosjen(2, '1234567890', '   ');
    }

    
    public function test_krijoDosjen_e_krijon_dosjen_per_pacientin_pa_dosje(): void
    {
        $pacienti = (new Pacienti())->forceFill(['id' => 7, 'numri_personal' => '1111222233']);
        $this->pacientet->shouldReceive('gjejMeNumrinPersonal')->with('1111222233')->andReturn($pacienti);
        $this->dosjet->shouldReceive('perPacientin')->with(7)->andReturn(null);
        $this->dosjet->shouldReceive('krijo')->once()->with(7)
            ->andReturn((new Dosja())->forceFill(['id' => 9, 'pacient_id' => 7]));

        $dosja = $this->sherbimi->krijoDosjen('1111222233');

        $this->assertSame(7, $dosja['pacient_id']);
    }

    public function test_krijoDosjen_refuzon_dosjen_e_dyte(): void
    {
        $this->pacientiMeDosje();
        $this->dosjet->shouldNotReceive('krijo');

        $this->expectException(InvalidArgumentException::class);
        $this->expectExceptionMessage('Pacienti e ka tashmë një dosje.');

        $this->sherbimi->krijoDosjen('1234567890');
    }

    
    public function test_shtoVizite_refuzon_llojin_e_gabuar(): void
    {
        $this->dosjet->shouldReceive('gjej')->with(3)->andReturn(new Dosja());
        $this->vizitat->shouldNotReceive('krijo');

        $this->expectException(InvalidArgumentException::class);

        $this->sherbimi->shtoVizite(3, 2, 1, 'operacion', 'Dhimbje', 'Pershkrim');
    }

    public function test_shtoDiagnoze_e_krijon_diagnozen_si_aktive(): void
    {
        $vizita = new Vizita();
        $this->vizitat->shouldReceive('gjej')->with(4)->andReturn($vizita);
        $this->vizitat->shouldReceive('shtoDiagnoze')->once()
            ->with($vizita, Mockery::on(fn ($teDhenat) => $teDhenat['statusi'] === 'aktive' && $teDhenat['kodi'] === 'I10'))
            ->andReturnUsing(fn ($vizita, $teDhenat) => (new Diagnoza())->forceFill($teDhenat));

        $diagnoza = $this->sherbimi->shtoDiagnoze(4, 'I10', 'Hipertension');

        $this->assertSame('aktive', $diagnoza['statusi']);
    }

    public function test_mbyllDiagnozen_refuzon_diagnozen_e_mbyllur(): void
    {
        $diagnoza = (new Diagnoza())->forceFill(['id' => 6, 'statusi' => 'jo_aktive']);
        $this->vizitat->shouldReceive('gjejDiagnozen')->with(6)->andReturn($diagnoza);
        $this->vizitat->shouldNotReceive('ndryshoStatusinEDiagnozes');

        $this->expectException(InvalidArgumentException::class);
        $this->expectExceptionMessage('Diagnoza është mbyllur më parë.');

        $this->sherbimi->mbyllDiagnozen(6);
    }

    public function test_shtoTerapi_refuzon_daten_e_perfundimit_para_fillimit(): void
    {
        $this->vizitat->shouldReceive('gjej')->with(4)->andReturn(new Vizita());
        $this->vizitat->shouldNotReceive('shtoTerapi');

        $this->expectException(InvalidArgumentException::class);

        $this->sherbimi->shtoTerapi(4, 'Amlodipine', '5 mg', '2026-12-10', '2026-12-01');
    }

    public function test_shtoAlergji_e_ruan_dhe_e_perditeson_dosjen(): void
    {
        $dosja = (new Dosja())->forceFill(['id' => 3]);
        $this->dosjet->shouldReceive('gjej')->with(3)->andReturn($dosja);
        $this->dosjet->shouldReceive('shtoAlergji')->once()
            ->with($dosja, ['substanca' => 'Ibuprofen', 'ashpersia' => 'e_rende'])
            ->andReturn((new Alergjia())->forceFill(['substanca' => 'Ibuprofen', 'ashpersia' => 'e_rende']));
        $this->dosjet->shouldReceive('shenoPerditesimin')->once()->with($dosja);

        $alergjia = $this->sherbimi->shtoAlergji(3, 'Ibuprofen', 'e_rende');

        $this->assertSame('Ibuprofen', $alergjia['substanca']);
    }
}