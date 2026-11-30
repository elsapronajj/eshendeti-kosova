<?php

namespace App\Domain\Autorizimet;

use App\Infrastructure\Autorizimet\AutorizimiRepository;
use App\Infrastructure\Shared\Mjeku;

class QasjaNormale implements StrategjiaEQasjes
{
    public function __construct(private AutorizimiRepository $autorizimet)
    {
    }

    public function lejohet(Mjeku $mjeku, int $pacientId): bool
    {
        $institucionetEMjekut = $mjeku->institucionet->pluck('id');

        foreach ($this->autorizimet->aktivePerPacientin($pacientId) as $autorizimi) {
            if ($autorizimi->eshteAktiv() && $institucionetEMjekut->contains($autorizimi->institucion_id)) {
                return true;
            }
        }

        return false;
    }
}   