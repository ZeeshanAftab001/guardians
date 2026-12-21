<?php

namespace App\Models;

use App\Models\Concerns\BustsSiteCache;
use Illuminate\Database\Eloquent\Model;

class Stat extends Model
{
    use BustsSiteCache;

    protected $fillable = ['label', 'value', 'sort_order'];
}
