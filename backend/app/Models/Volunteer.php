<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Volunteer extends Model
{
    protected $fillable = ['name', 'phone', 'city', 'skills', 'availability', 'is_contacted'];

    protected function casts(): array
    {
        return ['is_contacted' => 'boolean'];
    }
}
