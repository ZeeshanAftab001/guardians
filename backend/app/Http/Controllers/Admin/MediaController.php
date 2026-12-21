<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Services\ImageService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class MediaController extends Controller
{
    public function store(Request $request, ImageService $images): JsonResponse
    {
        $data = $request->validate([
            'image' => [
                'required', 'file', 'mimes:jpg,jpeg,png,webp', 'max:8192',
                'dimensions:max_width=6000,max_height=6000',
            ],
            'kind' => ['required', Rule::in(ImageService::kinds())],
        ]);

        return response()->json($images->store($request->file('image'), $data['kind']), 201);
    }
}
