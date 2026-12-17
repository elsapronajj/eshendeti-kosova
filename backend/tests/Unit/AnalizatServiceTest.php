<?php

namespace Tests\Unit;

use App\Domain\Analizat\AnalizatService;
use App\Domain\Analizat\NjoftimiIMjekut;
use App\Domain\Analizat\VezhguesIAnalizave;
use App\Domain\Autorizimet\AutorizimetService;
use App\Domain\HistorikuKlinik\HistorikuKlinikService;
use App\Infrastructure\Analizat\Analiza;
use App\Infrastructure\Analizat\AnalizaRepository;
use Illuminate\Auth\Access\AuthorizationException;
use InvalidArgumentException;
use Mockery;
use Tests\TestCase;

class AnalizatServiceTest extends TestCase{
    private $analizat;
    private $historiku;
    private $autorizimet;
    private $njoftimi;
    private AnalizatService $sherbimi;

    protected function setUp(): void{
        parent::setUp();

        $this->analizat = Mockery::mock(AnalizaRepository::class);
        $this->historiku = Mockery::mock(HistorikuKlinikService::class);
        $this->autorizimet = Mockery::mock(AutorizimetService::class);
        $this->njoftimi = Mockery::spy(NjoftimiIMjekut::class);

        $this->sherbimi = new AnalizatService(
            $this->analizat,
            $this->historiku,
            $this->autorizimet,
            $this->njoftimi,
        );
    }

    private function vizitaEkziston(): void{
        $this->historiku->shouldReceive('merrViziten')->with(1)->andReturn(['id' => 1, 'pacient_id' => 5]);
    }

    private function repositoryKrijonAnalizen(): void{
        $this->analizat->shouldReceive('krijo')->andReturnUsing(function ($teDhenat) {
            return (new Analiza())->forceFill($teDhenat);
        });
    }

    public function test_rezultati_brenda_kufijve_ka_statusin_normal(): void{
        $this->vizitaEkziston();
        $this->autorizimet->shouldReceive('kaQasje')->with(2, 5)->andReturn(true);
        $this->repositoryKrijonAnalizen();

        $analiza = $this->sherbimi->regjistroRezultatin(1, 2, 'Glukoza', 5.4, 'mmol/L', 3.9, 6.1);

        $this->assertSame('normal', $analiza['statusi']);
        $this->njoftimi->shouldNotHaveReceived('rezultatiJashteKufijve');
    }

    public function test_rezultati_jashte_kufijve_njofton_mjekun(): void{
        $this->vizitaEkziston();
        $this->autorizimet->shouldReceive('kaQasje')->with(2, 5)->andReturn(true);
        $this->repositoryKrijonAnalizen();
 
        $analiza = $this->sherbimi->regjistroRezultatin(1, 2, 'Hemoglobina', 98, 'g/L', 120, 160);
 
        $this->assertSame('jashte_kufijve', $analiza['statusi']);
        $this->njoftimi->shouldHaveReceived('rezultatiJashteKufijve')->once();
    }
 
    public function test_vezhguesi_i_shtuar_njoftohet_per_rezultatin_jashte_kufijve(): void{
        $this->vizitaEkziston();
        $this->autorizimet->shouldReceive('kaQasje')->andReturn(true);
        $this->repositoryKrijonAnalizen();
 
        $vezhguesi = Mockery::spy(VezhguesIAnalizave::class);
        $this->sherbimi->shtoVezhgues($vezhguesi);
 
        $this->sherbimi->regjistroRezultatin(1, 2, 'Kaliumi', 6.2, 'mmol/L', 3.5, 5.1);
 
        $vezhguesi->shouldHaveReceived('rezultatiJashteKufijve')->once();
    }

    public function test_vizita_qe_nuk_ekziston_jep_gabim(): void{
        $this->historiku->shouldReceive('merrViziten')->with(99)->andReturn(null);
 
        $this->expectException(InvalidArgumentException::class);
        $this->expectExceptionMessage('Vizita nuk u gjet.');
 
        $this->sherbimi->regjistroRezultatin(99, 2, 'Glukoza', 5.4, 'mmol/L', 3.9, 6.1);
    }
 
    public function test_mjeku_pa_qasje_nuk_mund_ta_regjistroje_rezultatin(): void{
        $this->vizitaEkziston();
        $this->autorizimet->shouldReceive('kaQasje')->with(2, 5)->andReturn(false);
        $this->analizat->shouldNotReceive('krijo');
 
        $this->expectException(AuthorizationException::class);
        $this->expectExceptionMessage('Mjeku nuk ka qasje në dosjen e këtij pacienti.');
 
        $this->sherbimi->regjistroRezultatin(1, 2, 'Glukoza', 5.4, 'mmol/L', 3.9, 6.1);
    }
}