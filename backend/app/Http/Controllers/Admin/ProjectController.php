<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Project;
use App\Services\ImageService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class ProjectController extends Controller
{
    public function __construct(private ImageService $images) {}

    public function index()
    {
        return Project::withCount('images')->orderBy('sort_order')->orderByDesc('id')->get();
    }

    public function show(Project $project)
    {
        return $project->load('images');
    }

    public function store(Request $request): JsonResponse
    {
        $data = $this->validated($request);
        $data['slug'] = $this->uniqueSlug($data['slug'] ?? $data['title']);

        return response()->json(Project::create($data)->load('images'), 201);
    }

    public function update(Request $request, Project $project)
    {
        $data = $this->validated($request);
        // keep the existing slug unless the admin typed a new one (changing it breaks old links)
        $data['slug'] = $this->uniqueSlug($data['slug'] ?? $project->slug, $project->id);

        $oldCover = $project->cover_image;
        $oldThumb = $project->cover_thumb;

        $project->update($data);

        $this->images->delete(
            $oldCover !== $project->cover_image ? $oldCover : null,
            $oldThumb !== $project->cover_thumb ? $oldThumb : null,
        );

        return $project->load('images');
    }

    public function destroy(Project $project): JsonResponse
    {
        $project->load('images');

        $paths = [$project->cover_image, $project->cover_thumb];
        foreach ($project->images as $image) {
            $paths[] = $image->path;
            $paths[] = $image->thumb_path;
        }

        $project->delete(); // image rows go with it (cascade)
        $this->images->delete(...$paths);

        return response()->json(['ok' => true]);
    }

    /** Body: { "ids": [3, 1, 2] } in the new display order. */
    public function reorder(Request $request): JsonResponse
    {
        $ids = $request->validate([
            'ids' => ['required', 'array'],
            'ids.*' => ['integer'],
        ])['ids'];

        foreach ($ids as $position => $id) {
            Project::whereKey($id)->update(['sort_order' => $position]);
        }

        return response()->json(['ok' => true]);
    }

    private function validated(Request $request): array
    {
        return $request->validate([
            'title' => ['required', 'string', 'max:200'],
            'slug' => ['nullable', 'string', 'max:150', 'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/'],
            'summary' => ['nullable', 'string', 'max:300'],
            'description' => ['nullable', 'string', 'max:20000'],
            'location' => ['nullable', 'string', 'max:150'],
            'status' => ['required', Rule::in(['ongoing', 'completed'])],
            'project_date' => ['nullable', 'date'],
            'cover_image' => ImageService::pathRules(),
            'cover_thumb' => ImageService::pathRules(),
            'is_featured' => ['boolean'],
            'is_published' => ['boolean'],
        ]);
    }

    private function uniqueSlug(string $base, ?int $ignoreId = null): string
    {
        $slug = Str::slug(Str::limit($base, 120, '')) ?: 'project'; // e.g. Urdu-only titles slug to ''
        $candidate = $slug;
        $i = 2;

        while (
            Project::where('slug', $candidate)
                ->when($ignoreId, fn ($q) => $q->whereKeyNot($ignoreId))
                ->exists()
        ) {
            $candidate = "$slug-$i";
            $i++;
        }

        return $candidate;
    }
}
