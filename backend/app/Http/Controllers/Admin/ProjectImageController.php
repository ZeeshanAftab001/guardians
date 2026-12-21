<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Project;
use App\Models\ProjectImage;
use App\Services\ImageService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProjectImageController extends Controller
{
    public function __construct(private ImageService $images) {}

    /** Attach an already-uploaded image (from POST /admin/media) to a project. */
    public function store(Request $request, Project $project): JsonResponse
    {
        $data = $request->validate([
            'path' => ['required', ...ImageService::pathRules(false)],
            'thumb_path' => ImageService::pathRules(),
            'caption' => ['nullable', 'string', 'max:255'],
        ]);

        $data['sort_order'] = ($project->images()->max('sort_order') ?? -1) + 1;

        return response()->json($project->images()->create($data), 201);
    }

    public function update(Request $request, ProjectImage $projectImage)
    {
        $projectImage->update($request->validate([
            'caption' => ['nullable', 'string', 'max:255'],
        ]));

        return $projectImage;
    }

    public function destroy(ProjectImage $projectImage): JsonResponse
    {
        $projectImage->delete();
        $this->images->delete($projectImage->path, $projectImage->thumb_path);

        return response()->json(['ok' => true]);
    }

    public function reorder(Request $request, Project $project): JsonResponse
    {
        $ids = $request->validate([
            'ids' => ['required', 'array'],
            'ids.*' => ['integer'],
        ])['ids'];

        foreach ($ids as $position => $id) {
            ProjectImage::where('project_id', $project->id)->whereKey($id)->update(['sort_order' => $position]);
        }

        return response()->json(['ok' => true]);
    }
}
