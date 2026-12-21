<?php

namespace App\Models;

use App\Models\Concerns\BustsSiteCache;
use Illuminate\Database\Eloquent\Model;

class Banner extends Model
{
    use BustsSiteCache;

    protected $fillable = [
        'image', 'image_mobile', 'headline', 'subtext',
        'cta_label', 'cta_link', 'alt', 'sort_order', 'is_active',
    ];

    protected function casts(): array
    {
        return ['is_active' => 'boolean'];
    }
}
