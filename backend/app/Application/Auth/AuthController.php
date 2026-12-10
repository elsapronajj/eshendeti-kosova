<?php

namespace App\Application\Auth;

use App\Domain\Shared\PerdoruesitService;
use App\Domain\Shared\TokenService;
use App\Http\Controllers\Controller;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AuthController extends Controller
{
    private const COOKIE = 'refresh_token';

    public function __construct(
        private TokenService $tokenet,
        private PerdoruesitService $perdoruesit,
    ){
    }

    public function register(Request $request): JsonResponse
    {
        $teDhenat = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|string|min:8|confirmed',
            'numri_personal' => 'required|digits:10',
        ]);

        $this->perdoruesit->regjistroPacientin(
            $teDhenat['name'],
            $teDhenat['email'],
            $teDhenat['password'],
            $teDhenat['numri_personal'],
        );

        $rezultati = $this->tokenet->kyqu($teDhenat['email'], $teDhenat['password']);

        return $this->pergjigjjaMeToken($rezultati, 201);
    }

    public function login(Request $request): JsonResponse
    {
        $teDhenat = $request->validate([
            'email' => 'required|email',
            'password' => 'required|string',
        ]);

        $rezultati = $this->tokenet->kyqu($teDhenat['email'], $teDhenat['password']);

        return $this->pergjigjjaMeToken($rezultati);
    }

    public function refreshToken(Request $request): JsonResponse
    {
        $refreshToken = $request->cookie(self::COOKIE);

        if (! $refreshToken) {
            throw new AuthenticationException('Sesioni ka skaduar. Kyçuni përsëri.');
        }

        return $this->pergjigjjaMeToken($this->tokenet->rifresko($refreshToken));
    }

    public function logout(Request $request): JsonResponse
    {
        $this->tokenet->dil($request->cookie(self::COOKIE));

        return response()
            ->json(['mesazhi' => 'U çkyçët me sukses.'])
            ->withCookie(cookie()->forget(self::COOKIE, '/api'));
    }

    public function me(): JsonResponse
    {
        return response()->json(auth('api')->user());
    }

    private function pergjigjjaMeToken(array $rezultati, int $statusi = 200): JsonResponse
    {
        $cookie = cookie(
            self::COOKIE,
            $rezultati['refresh_token'],
            $this->tokenet->minutatERefreshTokenit(),
            '/api',
            null,
            false,
            true,
            false,
            'lax',
        );

        return response()
            ->json([
                'access_token' => $rezultati['access_token'],
                'token_type' => 'bearer',
                'expires_in' => $this->tokenet->sekondatEAccessTokenit(),
                'perdoruesi' => $rezultati['perdoruesi'],
            ], $statusi)
            ->withCookie($cookie);
    }
}