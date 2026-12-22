<?php

namespace App\Http\Controllers;

use App\Models\Document;
use App\Models\Testimonial;

class PublicTrustController extends Controller
{
    public function documents()
    {
        return Document::where('is_published', true)
            ->orderByRaw('year IS NULL, year DESC')->orderByDesc('id')
            ->get(['id', 'title', 'description', 'type', 'year', 'file_path', 'file_size']);
    }

    public function testimonials()
    {
        return Testimonial::where('is_published', true)
            ->orderBy('sort_order')->orderBy('id')
            ->get(['id', 'quote', 'name', 'role', 'photo']);
    }
}
