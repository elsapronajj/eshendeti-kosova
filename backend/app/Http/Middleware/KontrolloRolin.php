<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class KontrolloRolin {
    public function handle(Request $request, Closure $next, string ...$rolet): Response
    {
        $perdoruesi = auth('api')->user();

        if ($perdoruesi === null || ! in_array($perdoruesi->roli, $rolet, true)){
            return response()->json(['mesazhi' => 'Nuk keni leje për këtë veprim.'], 403);
        }
        return $next($request);
    }
}