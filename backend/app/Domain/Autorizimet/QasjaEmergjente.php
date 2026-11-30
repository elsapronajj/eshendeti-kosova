<?php

namespace App\Domain\Autorizimet;

use App\Infrastructure\Shared\Mjeku;

class QasjaEmergjente implements StrategjiaEQasjes
{
    public function lejohet(Mjeku $mjeku, int $pacientId): bool
    {
        return true;
    }
}