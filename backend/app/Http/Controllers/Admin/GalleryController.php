<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Concerns\Reorders;
use App\Http\Controllers\Controller;
use App\Models\GalleryItem;
use App\Services\ImageService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class GalleryController extends Controller
{
    use Reorders;

    public function __construct(private ImageService $images) {}

    public function index()
    {
        return GalleryItem::orderBy('sort_order')->orderBy('id')->get();
    }

    /** Attach an already-uploaded image (POST /admin/media with kind=gallery). */
    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'path' => ['required', ...ImageService::pathRules(false)],
            'thumb_path' => ImageService::pathRules(),
            'caption' => ['nullable', 'string', 'max:255'],
        ]);
        $data['sort_order'] = (GalleryItem::max('sort_order') ?? -1) + 1;

        return response()->json(GalleryItem::create($data), 201);
    }

    public function update(Request $request, GalleryItem $galleryItem)
    {
        $galleryItem->update($request->validate([
            'caption' => ['nullable', 'string', 'max:255'],
        ]));

        return $galleryItem;
    }

    public function destroy(GalleryItem $galleryItem): JsonResponse
    {
        $galleryItem->delete();
        $this->images->delete($galleryItem->path, $galleryItem->thumb_path);

        return response()->json(['ok' => true]);
    }

    public function reorder(Request $request): JsonResponse
    {
        return $this->applyOrder($request, GalleryItem::class);
    }
}
