<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Donation extends Model
{
    protected $fillable = ['name', 'contact', 'amount', 'method', 'transaction_id', 'message', 'status'];

    protected function casts(): array
    {
        return ['amount' => 'integer'];
    }
}
