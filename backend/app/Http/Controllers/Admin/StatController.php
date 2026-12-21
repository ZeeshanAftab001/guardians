<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Stat;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;

class StatController extends Controller
{
    public function index()
    {
        return Stat::orderBy('sort_order')->orderBy('id')->get();
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'label' => ['required', 'string', 'max:100'],
            'value' => ['required', 'string', 'max:30'],
        ]);
        $data['sort_order'] = (Stat::max('sort_order') ?? -1) + 1;

        return response()->json(Stat::create($data), 201);
    }

    public function update(Request $request, Stat $stat)
    {
        $stat->update($request->validate([
            'label' => ['sometimes', 'required', 'string', 'max:100'],
            'value' => ['sometimes', 'required', 'string', 'max:30'],
        ]));

        return $stat;
    }

    public function destroy(Stat $stat): JsonResponse
    {
        $stat->delete();

        return response()->json(['ok' => true]);
    }

    public function reorder(Request $request): JsonResponse
    {
        $ids = $request->validate([
            'ids' => ['required', 'array'],
            'ids.*' => ['integer'],
        ])['ids'];

        foreach ($ids as $position => $id) {
            Stat::whereKey($id)->update(['sort_order' => $position]);
        }
        Cache::forget(Stat::SITE_CACHE_KEY);

        return response()->json(['ok' => true]);
    }
}
