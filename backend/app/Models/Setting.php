<?php

namespace App\Models;

use App\Models\Concerns\BustsSiteCache;
use Illuminate\Database\Eloquent\Model;

class Setting extends Model
{
    use BustsSiteCache;

    const CREATED_AT = null;

    protected $primaryKey = 'key';
    protected $keyType = 'string';
    public $incrementing = false;

    protected $fillable = ['key', 'value', 'group', 'type', 'label', 'sort_order'];
}
