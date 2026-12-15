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
}
