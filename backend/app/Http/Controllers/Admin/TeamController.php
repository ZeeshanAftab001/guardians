<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Concerns\Reorders;
use App\Http\Controllers\Controller;
use App\Models\TeamMember;
use App\Services\ImageService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class TeamController extends Controller
{
    use Reorders;

    public function __construct(private ImageService $images) {}

    public function index()
    {
        return TeamMember::orderBy('sort_order')->orderBy('id')->get();
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'role' => ['nullable', 'string', 'max:150'],
            'photo' => ImageService::pathRules(),
        ]);
        $data['sort_order'] = (TeamMember::max('sort_order') ?? -1) + 1;

        return response()->json(TeamMember::create($data), 201);
    }

    public function update(Request $request, TeamMember $member)
    {
        $data = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:150'],
            'role' => ['sometimes', 'nullable', 'string', 'max:150'],
            'photo' => ['sometimes', ...ImageService::pathRules()],
        ]);

        $oldPhoto = $member->photo;
        $member->update($data);

        if ($oldPhoto !== $member->photo) {
            $this->images->delete($oldPhoto); // remove the replaced or cleared photo
        }

        return $member;
    }

    public function destroy(TeamMember $member): JsonResponse
    {
        $member->delete();
        $this->images->delete($member->photo);

        return response()->json(['ok' => true]);
    }

    public function reorder(Request $request): JsonResponse
    {
        return $this->applyOrder($request, TeamMember::class);
    }
}
