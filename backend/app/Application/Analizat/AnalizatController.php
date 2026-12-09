<?php

namespace App\Application\Analizat;

use App\Domain\Analizat\AnalizatService;
use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AnalizatController extends Controller
{
    public function __construct(private AnalizatService $sherbimi)
    {

    }

    public function regjistroRezultatin(Request $request, int $vizitaId): JsonResponse
    {
        $teDhenat = $request->validate([
            'mjek_id' => 'required|integer|exists:mjeket,id',
            'lloji' => 'required|string',
            'rezultati' => 'required|numeric',
            'njesia' => 'required|string',
            'kufiri_i_poshtem' => 'required|numeric',
            'kufiri_i_siperm' => 'required|numeric|gt:kufiri_i_poshtem',
        ]);

        $analiza = $this->sherbimi->regjistroRezultatin(
            $vizitaId,
            $teDhenat['mjek_id'],
            $teDhenat['lloji'],
            (float) $teDhenat['rezultati'],
            $teDhenat['njesia'],
            (float) $teDhenat['kufiri_i_poshtem'],
            (float) $teDhenat['kufiri_i_siperm'],
        );
        return response()->json($analiza, 201);
    }

    public function analizatEVizites(int $vizitaId): JsonResponse
    {
        return response()->json($this->sherbimi->merrAnalizatEVizites($vizitaId));
    }

    public function jashteKufijve(): JsonResponse
    {
        return response()->json($this->sherbimi->analizatJashteKufijve());
    }
}