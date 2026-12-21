<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class GalleryItem extends Model
{
    protected $fillable = ['path', 'thumb_path', 'caption', 'sort_order'];
}
