<?php

namespace App\Domain\Autorizimet;

use App\Infrastructure\Shared\Mjeku;

interface StrategjiaEQasjes
{
    public function lejohet(Mjeku $mjeku, int $pacientId): bool;
}