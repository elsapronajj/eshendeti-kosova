<?php

namespace App\Domain\Shared;

use App\Infrastructure\Shared\RefreshTokenRepository;
use App\Models\User;
use Illuminate\Auth\AuthenticationException;

class TokenService{
    public const DITET_E_REFRESH_TOKENIT = 7;

    public function __construct(private RefreshTokenRepository $tokenat)
    {
    }

    public function kyqu(string $email, string $fjalekalimi): array
    {
        $accessToken = auth('api')->attempt(['email' => $email, 'password' => $fjalekalimi]);

        if (! $accessToken){
            throw new AuthenticationException('Email-i ose fjalëkalimi është i gabuar.');
        }
        $perdoruesi = auth('api')->user();

        return [
            'access_token' => $accessToken,
            'refresh_token' => $this->krijoRefreshToken($perdoruesi),
            'perdoruesi' => $perdoruesi->toArray(),
        ];
    }

    public function dil(?string $refreshToken): void
    {
        if ($refreshToken !== null){
            $this->revoko($refreshToken);
        }

        if (auth('api')->check()){
            auth('api')->logout();
        }
    }

    public function krijoAccessToken(User $perdoruesi): string
    {
        return auth('api')->login($perdoruesi);
    }

    public function krijoRefreshToken(User $perdoruesi): string
    {
        $tokeni = bin2hex(random_bytes(32));

        $this->tokenat->krijo([
            'user_id' => $perdoruesi->id,
            'token_hash' => hash('sha256', $tokeni),
            'skadon_me' => now()->addDays(self::DITET_E_REFRESH_TOKENIT),
        ]);

        return $tokeni;
    }

    public function rifresko(string $refreshToken): array
    {
        $ruajtur = $this->tokenat->gjejAktivMeHash(hash('sha256', $refreshToken));

        if ($ruajtur === null){
            throw new AuthenticationException('Sesioni ka skaduar. Kyçuni përsëri.');
        }

        $this->tokenat->revoko($ruajtur);

        $perdoruesi = $ruajtur->user;

        return [
            'access_token' => $this->krijoAccessToken($perdoruesi),
            'refresh_token' => $this->krijoRefreshToken($perdoruesi),
            'perdoruesi' => $perdoruesi->toArray(),
        ];
    }

    public function revoko(string $refreshToken): void
    {
        $ruajtur = $this->tokenat->gjejAktivMeHash(hash('sha256', $refreshToken));

        if ($ruajtur !== null){
            $this->tokenat->revoko($ruajtur);
        }
    }

    public function sekondatEAccessTokenit(): int
    {
        return (int) config('jwt.ttl') * 60;
    }

    public function minutatERefreshTokenit(): int
    {
        return self::DITET_E_REFRESH_TOKENIT * 24 * 60;
    }
}