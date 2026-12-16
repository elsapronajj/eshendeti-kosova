<?php

namespace App\Application\HistorikuKlinik;

use App\Domain\HistorikuKlinik\HistorikuKlinikService;
use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class HistorikuKlinikController extends Controller
{
    public function __construct(private HistorikuKlinikService $sherbimi)
    {
    }

    public function kerkoPacientin(string $numriPersonal): JsonResponse
    {
        $pacienti = $this->sherbimi->kerkoPacientin($numriPersonal);

        if ($pacienti === null) {
            return response()->json(['mesazhi' => 'Pacienti nuk u gjet.'], 404);
        }

        return response()->json($pacienti);
    }

    public function krijoDosjen(string $numriPersonal): JsonResponse
    {
        return response()->json($this->sherbimi->krijoDosjen($numriPersonal), 201);
    }

    public function hapDosjen(Request $request, string $numriPersonal): JsonResponse
    {
        $teDhenat = $request->validate([
            'arsyeja' => 'required|string',
            'emergjence' => 'boolean',
        ]);

        $dosja = $this->sherbimi->hapDosjen(
            auth('api')->user()->mjek_id,
            $numriPersonal,
            $teDhenat['arsyeja'],
            $request->boolean('emergjence'),
        );

        return response()->json($dosja);
    }

    public function shtoViziten(Request $request, int $dosjeId): JsonResponse
    {
        $teDhenat = $request->validate([
            'institucion_id' => 'required|integer|exists:institucionet,id',
            'lloji' => 'required|in:urgjence,kontroll,shtrim',
            'arsyeja' => 'required|string',
            'pershkrimi' => 'required|string',
        ]);

        $vizita = $this->sherbimi->shtoVizite(
            $dosjeId,
            auth('api')->user()->mjek_id,
            $teDhenat['institucion_id'],
            $teDhenat['lloji'],
            $teDhenat['arsyeja'],
            $teDhenat['pershkrimi'],
        );

        return response()->json($vizita, 201);
    }

    public function shtoDiagnozen(Request $request, int $vizitaId): JsonResponse
    {
        $teDhenat = $request->validate([
            'kodi' => 'required|string',
            'pershkrimi' => 'required|string',
        ]);

        $diagnoza = $this->sherbimi->shtoDiagnoze(
            $vizitaId,
            $teDhenat['kodi'],
            $teDhenat['pershkrimi']
        );

        return response()->json($diagnoza, 201);
    }

    public function mbyllDiagnozen(int $diagnozaId): JsonResponse
    {
        return response()->json($this->sherbimi->mbyllDiagnozen($diagnozaId));
    }

    public function shtoTerapine(Request $request, int $vizitaId): JsonResponse
    {
        $teDhenat = $request->validate([
            'medikamenti' => 'required|string',
            'dozimi' => 'required|string',
            'data_e_fillimit' => 'required|date',
            'data_e_perfundimit' => 'nullable|date|after_or_equal:data_e_fillimit',
        ]);

        $terapia = $this->sherbimi->shtoTerapi(
            $vizitaId,
            $teDhenat['medikamenti'],
            $teDhenat['dozimi'],
            $teDhenat['data_e_fillimit'],
            $teDhenat['data_e_perfundimit'] ?? null,
        );

        return response()->json($terapia, 201);
    }

    public function shtoAlergjine(Request $request, int $dosjeId): JsonResponse
    {
        $teDhenat = $request->validate([
            'substanca' => 'required|string',
            'ashpersia' => 'required|in:e_lehte,mesatare,e_rende',
        ]);
    
        $alergjia = $this->sherbimi->shtoAlergji($dosjeId, $teDhenat['substanca'], $teDhenat['ashpersia']);

        return response()->json($alergjia, 201);
    }
}