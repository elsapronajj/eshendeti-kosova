<?php

namespace App\Infrastructure\Shared;

class MjekuRepository
{
    public function gjej(int $id): ?Mjeku
    {
        return Mjeku::find($id);
    }
}