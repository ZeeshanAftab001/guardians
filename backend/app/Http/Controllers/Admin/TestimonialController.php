<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Concerns\Reorders;
use App\Http\Controllers\Controller;
use App\Models\Testimonial;
use App\Services\ImageService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class TestimonialController extends Controller
{
    use Reorders;

    public function __construct(private ImageService $images) {}

    public function index()
    {
        return Testimonial::orderBy('sort_order')->orderBy('id')->get();
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'quote' => ['required', 'string', 'max:600'],
            'name' => ['required', 'string', 'max:150'],
            'role' => ['nullable', 'string', 'max:150'],
            'photo' => ImageService::pathRules(),
            'is_published' => ['sometimes', 'boolean'],
        ]);
        $data['sort_order'] = (Testimonial::max('sort_order') ?? -1) + 1;

        return response()->json(Testimonial::create($data), 201);
    }

    public function update(Request $request, Testimonial $testimonial)
    {
        $data = $request->validate([
            'quote' => ['sometimes', 'required', 'string', 'max:600'],
            'name' => ['sometimes', 'required', 'string', 'max:150'],
            'role' => ['sometimes', 'nullable', 'string', 'max:150'],
            'photo' => ['sometimes', ...ImageService::pathRules()],
            'is_published' => ['sometimes', 'boolean'],
        ]);

        $oldPhoto = $testimonial->photo;
        $testimonial->update($data);

        if ($oldPhoto !== $testimonial->photo) {
            $this->images->delete($oldPhoto);
        }

        return $testimonial;
    }

    public function destroy(Testimonial $testimonial): JsonResponse
    {
        $testimonial->delete();
        $this->images->delete($testimonial->photo);

        return response()->json(['ok' => true]);
    }

    public function reorder(Request $request): JsonResponse
    {
        return $this->applyOrder($request, Testimonial::class);
    }
}
