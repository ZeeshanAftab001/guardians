<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Prunable;

class RefreshToken extends Model
{
    use Prunable;

    protected $guarded = [];

    protected function casts(): array
    {
        return [
            'expires_at' => 'datetime',
            'revoked_at' => 'datetime',
        ];
    }

    // Removes rows a day after they expire (run by the scheduler, see section 9).
    public function prunable()
    {
        return static::where('expires_at', '<', now()->subDay());
    }
}
