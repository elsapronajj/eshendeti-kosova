<?php

namespace App\Domain\Analizat;

interface VezhguesIAnalizave
{
    public function rezultatiJashteKufijve(array $analiza): void;
}