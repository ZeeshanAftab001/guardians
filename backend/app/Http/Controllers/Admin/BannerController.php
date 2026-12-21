<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Banner;
use App\Services\ImageService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;

class BannerController extends Controller
{
    public function __construct(private ImageService $images) {}

    public function index()
    {
        return Banner::orderBy('sort_order')->orderBy('id')->get();
    }

    public function store(Request $request): JsonResponse
    {
        $data = $this->validated($request, creating: true);
        $data['sort_order'] ??= (Banner::max('sort_order') ?? -1) + 1;

        return response()->json(Banner::create($data), 201);
    }

    public function update(Request $request, Banner $banner)
    {
        $data = $this->validated($request);
        $oldImage = $banner->image;
        $oldMobile = $banner->image_mobile;

        $banner->update($data);

        // remove files that were replaced or cleared
        $this->images->delete(
            $oldImage !== $banner->image ? $oldImage : null,
            $oldMobile !== $banner->image_mobile ? $oldMobile : null,
        );

        return $banner;
    }

    public function destroy(Banner $banner): JsonResponse
    {
        $banner->delete();
        $this->images->delete($banner->image, $banner->image_mobile);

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
            Banner::whereKey($id)->update(['sort_order' => $position]);
        }
        Cache::forget(Banner::SITE_CACHE_KEY); // query-builder updates skip model events

        return response()->json(['ok' => true]);
    }

    private function validated(Request $request, bool $creating = false): array
    {
        return $request->validate([
            'image' => [$creating ? 'required' : 'sometimes', ...($creating ? [] : ['required']), ...ImageService::pathRules(false)],
            'image_mobile' => ['sometimes', ...ImageService::pathRules()],
            'headline' => ['sometimes', 'nullable', 'string', 'max:200'],
            'subtext' => ['sometimes', 'nullable', 'string', 'max:300'],
            'cta_label' => ['sometimes', 'nullable', 'string', 'max:60'],
            'cta_link' => ['sometimes', 'nullable', 'string', 'max:255', 'regex:#^(/|https?://)#'],
            'alt' => ['sometimes', 'nullable', 'string', 'max:255'],
            'sort_order' => ['sometimes', 'integer', 'min:0'],
            'is_active' => ['sometimes', 'boolean'],
        ]);
    }
}
