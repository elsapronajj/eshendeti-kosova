<?php

namespace Tests\Unit;

use App\Domain\Autorizimet\AutorizimetService;
use App\Infrastructure\Autorizimet\Autorizimi;
use App\Infrastructure\Autorizimet\AutorizimiRepository;
use App\Infrastructure\Autorizimet\QasjaRepository;
use App\Infrastructure\Shared\Institucioni;
use App\Infrastructure\Shared\Mjeku;
use App\Infrastructure\Shared\MjekuRepository;
use Illuminate\Database\Eloquent\Collection;
use Mockery;
use Tests\TestCase;

class AutorizimetServiceTest extends TestCase
{
    private $autorizimet;
    private $qasjet;
    private $mjeket;
    private AutorizimetService $sherbimi;

    protected function setUp(): void
    {
        parent::setUp();

        $this->autorizimet = Mockery::mock(AutorizimiRepository::class);
        $this->qasjet = Mockery::mock(QasjaRepository::class);
        $this->mjeket = Mockery::mock(MjekuRepository::class);

        $this->sherbimi = new AutorizimetService(
            $this->autorizimet,
            $this->qasjet,
            $this->mjeket,
        );
    }

    private function mjekuMeLicence(string $statusi, array $institucionet): void
    {
        $mjeku = (new Mjeku())->forceFill([
            'id' => 2,
            'statusi_i_licences' => $statusi
        ]);

        $mjeku->setRelation(
            'institucionet',
            new Collection(array_map(
                fn ($id) => (new Institucioni())->forceFill(['id' => $id]),
                $institucionet
            ))
        );

        $this->mjeket->shouldReceive('gjej')->with(2)->andReturn($mjeku);
    }

    private function autorizim(
        int $institucionId,
        string $statusi,
        ?string $dataESkadimit
    ): Autorizimi {
        return (new Autorizimi())->forceFill([
            'pacient_id' => 5,
            'institucion_id' => $institucionId,
            'statusi' => $statusi,
            'data_e_skadimit' => $dataESkadimit,
        ]);
    }

    public function test_mjeku_me_autorizim_aktiv_ka_qasje(): void
    {
        $this->mjekuMeLicence('aktive', [1]);

        $this->autorizimet->shouldReceive('aktivePerPacientin')->with(5)
            ->andReturn(new Collection([
                $this->autorizim(1, 'aktiv', null)
            ]));

        $this->assertTrue($this->sherbimi->kaQasje(2, 5));
    }

    public function test_mjeku_pa_autorizim_nuk_ka_qasje(): void
    {
        $this->mjekuMeLicence('aktive', [1]);

        $this->autorizimet->shouldReceive('aktivePerPacientin')->with(5)
            ->andReturn(new Collection([
                $this->autorizim(3, 'aktiv', null)
            ]));

        $this->assertFalse($this->sherbimi->kaQasje(2, 5));
    }

    public function test_autorizimi_i_skaduar_nuk_jep_qasje(): void
    {
        $this->mjekuMeLicence('aktive', [1]);

        $this->autorizimet->shouldReceive('aktivePerPacientin')->with(5)
            ->andReturn(new Collection([
                $this->autorizim(1, 'aktiv', now()->subDay()->toDateString())
            ]));

        $this->assertFalse($this->sherbimi->kaQasje(2, 5));
    }

    public function test_ne_emergjence_mjeku_ka_qasje_pa_autorizim(): void
    {
        $this->mjekuMeLicence('aktive', [1]);
        $this->autorizimet->shouldNotReceive('aktivePerPacientin');

        $this->assertTrue($this->sherbimi->kaQasje(2, 5, true));
    }

    public function test_mjeku_pa_licence_aktive_nuk_ka_qasje_as_ne_emergjence(): void
    {
        $this->mjekuMeLicence('pezulluar', [1]);

        $this->assertFalse($this->sherbimi->kaQasje(2, 5, true));
    }

    public function test_mjeku_qe_nuk_ekziston_nuk_ka_qasje(): void
    {
        $this->mjeket->shouldReceive('gjej')->with(99)->andReturn(null);

        $this->assertFalse($this->sherbimi->kaQasje(99, 5));
    }
    public function test_jepAutorizim_e_krijon_autorizimin_aktiv(): void
    {
        $this->autorizimet->shouldReceive('krijo')->once()
            ->with(Mockery::on(fn ($teDhenat) => $teDhenat['statusi'] === 'aktiv'))
            ->andReturnUsing(fn ($teDhenat) => (new Autorizimi())->forceFill($teDhenat));

        $autorizimi = $this->sherbimi->jepAutorizim(5, 1, 'i_perhershem', '2026-12-01');

        $this->assertSame('aktiv', $autorizimi['statusi']);
        $this->assertNull($autorizimi['data_e_skadimit']);
    }

    public function test_revokoAutorizim_e_ndryshon_statusin(): void
    {
        $autorizimi = $this->autorizim(1, 'aktiv', null);

        $this->autorizimet->shouldReceive('gjej')->with(7)->andReturn($autorizimi);
        $this->autorizimet->shouldReceive('ruaj')->once()->with($autorizimi);

        $this->assertTrue($this->sherbimi->revokoAutorizim(7));
        $this->assertSame('revokuar', $autorizimi->statusi);
    }

    public function test_revokoAutorizim_kthen_false_kur_autorizimi_nuk_ekziston(): void
    {
        $this->autorizimet->shouldReceive('gjej')->with(99)->andReturn(null);
        $this->autorizimet->shouldNotReceive('ruaj');

        $this->assertFalse($this->sherbimi->revokoAutorizim(99));
    }

    public function test_regjistroQasjen_e_ruan_qasjen_emergjente(): void
    {
        $this->qasjet->shouldReceive('krijo')->once()->with(Mockery::on(function ($teDhenat) {
            return $teDhenat['mjek_id'] === 2
                && $teDhenat['dosje_id'] === 3
                && $teDhenat['arsyeja'] === 'Aksident'
                && $teDhenat['eshte_emergjente'] === true;
        }));

        $this->sherbimi->regjistroQasjen(2, 3, 'Aksident', true);
    }
    public function test_regjistriIQasjeve_kthen_qasjet_per_dosjen(): void
{
    $qasjet = new Collection([
        (new \App\Infrastructure\Autorizimet\Qasja())->forceFill([
            'id' => 1,
            'dosje_id' => 3,
            'mjek_id' => 2,
            'arsyeja' => 'Kontroll rutinor',
            'eshte_emergjente' => false,
        ]),
    ]);

    $this->qasjet->shouldReceive('perDosjen')
        ->once()
        ->with(3)
        ->andReturn($qasjet);

    $rezultati = $this->sherbimi->regjistriIQasjeve(3);

    $this->assertCount(1, $rezultati);
    $this->assertSame('Kontroll rutinor', $rezultati[0]['arsyeja']);
}

public function test_qasjetEPacientit_kthen_qasjet_per_pacientin(): void
{
    $qasjet = new Collection([
        (new \App\Infrastructure\Autorizimet\Qasja())->forceFill([
            'id' => 2,
            'dosje_id' => 4,
            'mjek_id' => 2,
            'arsyeja' => 'Kontroll',
            'eshte_emergjente' => false,
        ]),
    ]);

    $this->qasjet->shouldReceive('perPacientin')
        ->once()
        ->with(5)
        ->andReturn($qasjet);

    $rezultati = $this->sherbimi->qasjetEPacientit(5);

    $this->assertCount(1, $rezultati);
    $this->assertSame('Kontroll', $rezultati[0]['arsyeja']);
}
}