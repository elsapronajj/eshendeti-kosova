<?php

namespace App\Infrastructure\Shared;

use App\Models\User;
use Illuminate\Database\Eloquent\Model;

class RefreshToken extends Model
{
    protected $table = 'refresh_tokens';

    protected $fillable = ['user_id', 'token_hash', 'skadon_me', 'revokuar_me',];

    protected $casts = ['skadon_me' => 'datetime', 'revokuar_me' => 'datetime',];

    public function user()
    {
        return $this->belongsTo(User::class, 'user_id');
    }
}