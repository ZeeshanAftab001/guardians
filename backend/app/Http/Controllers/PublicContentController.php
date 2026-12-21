<?php

namespace App\Http\Controllers;

use App\Models\GalleryItem;
use App\Models\TeamMember;
use App\Models\Video;

class PublicContentController extends Controller
{
    public function videos()
    {
        return Video::where('is_published', true)
            ->orderBy('sort_order')->orderBy('id')
            ->get(['id', 'title', 'youtube_id']);
    }

    public function team()
    {
        return TeamMember::orderBy('sort_order')->orderBy('id')
            ->get(['id', 'name', 'role', 'photo']);
    }

    public function gallery()
    {
        return GalleryItem::orderBy('sort_order')->orderBy('id')
            ->get(['id', 'path', 'thumb_path', 'caption']);
    }
}
