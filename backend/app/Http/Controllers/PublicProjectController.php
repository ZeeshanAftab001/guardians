<?php

namespace App\Http\Controllers;

use App\Models\Project;
use Illuminate\Http\Request;

class PublicProjectController extends Controller
{
    /** GET /api/projects  (optional ?featured=1) */
    public function index(Request $request)
    {
        $query = Project::where('is_published', true);

        if ($request->boolean('featured')) {
            $query->where('is_featured', true);
        }

        return $query->orderBy('sort_order')->orderByDesc('id')->get([
            'id', 'slug', 'title', 'summary', 'location', 'status',
            'project_date', 'cover_image', 'cover_thumb',
        ]);
    }

    /** GET /api/projects/{slug} */
    public function show(string $slug)
    {
        return Project::where('is_published', true)
            ->where('slug', $slug)
            ->firstOrFail()
            ->load('images');
    }
}
