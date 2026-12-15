<?php

namespace App\Application\Autorizimet;

use App\Domain\Autorizimet\AutorizimetService;
use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AutorizimetController extends Controller
{
    public function __construct(private AutorizimetService $sherbimi)
    {
    }

    public function kontrolloQasjen(Request $request): JsonResponse
    {
        $teDhenat = $request->validate([
            'mjek_id' => 'required|integer',
            'pacient_id' => 'required|integer',
            'emergjence' => 'boolean',
        ]);

        $kaQasje = $this->sherbimi->kaQasje(
            $teDhenat['mjek_id'],
            $teDhenat['pacient_id'],
            $request->boolean('emergjence'),
        );

        return response()->json(['ka_qasje' => $kaQasje]);
    }

    public function jepAutorizim(Request $request): JsonResponse
    {
        $teDhenat = $request->validate([
            'pacient_id' => 'required|integer|exists:pacientet,id',
            'institucion_id' => 'required|integer|exists:institucionet,id',
            'lloji' => 'required|in:i_perhershem,i_perkohshem',
            'data_e_fillimit' => 'required|date',
            'data_e_skadimit' => 'nullable|date|after:data_e_fillimit',
        ]);

        $autorizimi = $this->sherbimi->jepAutorizim(
            $teDhenat['pacient_id'],
            $teDhenat['institucion_id'],
            $teDhenat['lloji'],
            $teDhenat['data_e_fillimit'],
            $teDhenat['data_e_skadimit'] ?? null,
        );

        return response()->json($autorizimi, 201);
    }

    public function autorizimetEMia(): JsonResponse
    {
        $pacientId = auth('api')->user()->pacient_id;

        return response()->json(
            $this->sherbimi->autorizimetEPacientit($pacientId)
        );
    }

    public function revokoAutorizim(int $id): JsonResponse
    {
        if (! $this->sherbimi->revokoAutorizim($id)) {
            return response()->json(['mesazhi' => 'Autorizimi nuk u gjet.'], 404);
        }

        return response()->json(['mesazhi' => 'Autorizimi u revokua.']);
    }

    public function regjistriIQasjeve(int $dosjeId): JsonResponse
    {
        return response()->json(
            $this->sherbimi->regjistriIQasjeve($dosjeId)
        );
    }

    public function qasjetEMia(): JsonResponse
    {
        $pacientId = auth('api')->user()->pacient_id;

        return response()->json(
            $this->sherbimi->qasjetEPacientit($pacientId)
        );
    }
}