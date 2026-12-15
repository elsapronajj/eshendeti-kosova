<?php

namespace App\Domain\Autorizimet;

use App\Infrastructure\Autorizimet\AutorizimiRepository;
use App\Infrastructure\Autorizimet\QasjaRepository;
use App\Infrastructure\Shared\MjekuRepository;

class AutorizimetService
{
    public function __construct(
        private AutorizimiRepository $autorizimet,
        private QasjaRepository $qasjet,
        private MjekuRepository $mjeket,
    ) {
    }

    public function kaQasje(int $mjekId, int $pacientId, bool $emergjence = false): bool
    {
        $mjeku = $this->mjeket->gjej($mjekId);

        if ($mjeku === null || ! $mjeku->kaLicenceAktive()) {
            return false;
        }

        $strategjia = $emergjence
            ? new QasjaEmergjente()
            : new QasjaNormale($this->autorizimet);

        return $strategjia->lejohet($mjeku, $pacientId);
    }

    public function regjistroQasjen(int $mjekId, int $dosjeId, string $arsyeja, bool $emergjence = false): void
    {
        $this->qasjet->krijo([
            'mjek_id' => $mjekId,
            'dosje_id' => $dosjeId,
            'data_ora' => now(),
            'arsyeja' => $arsyeja,
            'eshte_emergjente' => $emergjence,
        ]);
    }

    public function jepAutorizim(
        int $pacientId,
        int $institucionId,
        string $lloji,
        string $dataEFillimit,
        ?string $dataESkadimit = null
    ): array {
        $autorizimi = $this->autorizimet->krijo([
            'pacient_id' => $pacientId,
            'institucion_id' => $institucionId,
            'lloji' => $lloji,
            'data_e_fillimit' => $dataEFillimit,
            'data_e_skadimit' => $dataESkadimit,
            'statusi' => 'aktiv',
        ]);

        return $autorizimi->toArray();
    }

    public function revokoAutorizim(int $autorizimId): bool
    {
        $autorizimi = $this->autorizimet->gjej($autorizimId);

        if ($autorizimi === null) {
            return false;
        }

        $autorizimi->statusi = 'revokuar';
        $this->autorizimet->ruaj($autorizimi);

        return true;
    }

    public function autorizimetEPacientit(int $pacientId): array
    {
        return $this->autorizimet->perPacientin($pacientId)->toArray();
    }

    public function regjistriIQasjeve(int $dosjeId): array
    {
        return $this->qasjet->perDosjen($dosjeId)->toArray();
    }

    public function qasjetEPacientit(int $pacientId): array
    {
        return $this->qasjet->perPacientin($pacientId)->toArray();
    }
}
