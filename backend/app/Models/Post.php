<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Post extends Model
{
    protected $fillable = [
        'slug', 'title', 'excerpt', 'body', 'cover_image', 'cover_thumb', 'published_on', 'is_published',
    ];

    protected $hidden = ['created_at', 'updated_at'];

    protected function casts(): array
    {
        return [
            'published_on' => 'date:Y-m-d',
            'is_published' => 'boolean',
        ];
    }
}
