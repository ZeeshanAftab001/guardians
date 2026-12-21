<?php

namespace App\Http\Controllers\Concerns;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

trait Reorders
{
    /** Body: { "ids": [3, 1, 2] } in the new display order. */
    protected function applyOrder(Request $request, string $model): JsonResponse
    {
        $ids = $request->validate([
            'ids' => ['required', 'array'],
            'ids.*' => ['integer'],
        ])['ids'];

        foreach ($ids as $position => $id) {
            $model::whereKey($id)->update(['sort_order' => $position]);
        }

        return response()->json(['ok' => true]);
    }
}
