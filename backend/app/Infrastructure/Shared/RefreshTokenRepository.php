<?php

namespace App\Infrastructure\Shared;

class RefreshTokenRepository
{
    public function krijo(array $teDhenat): RefreshToken
    {
        return RefreshToken::create($teDhenat);
    }
    
    public function gjejAktivMeHash(string $tokenHash): ?RefreshToken
    {
        return RefreshToken::where('token_hash', $tokenHash)
            ->whereNull('revokuar_me')
            ->where('skadon_me', '>', now())
            ->first();
    }

    public function revoko(RefreshToken $token): void
    {
        $token->revokuar_me = now();
        $token->save();
    }

    public function revokoTeGjithaPerPerdoruesin(int $userId): void
    {
        RefreshToken::where('user_id', $userId)
            ->whereNull('revokuar_me')
            ->update(['revokuar_me' => now()]);
    }
}