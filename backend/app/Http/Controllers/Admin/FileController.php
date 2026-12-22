<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Services\FileService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class FileController extends Controller
{
    public function store(Request $request, FileService $files): JsonResponse
    {
        $request->validate([
            // 10 MB, to match the PHP upload limits suggested for the server
            'file' => ['required', 'file', 'mimes:pdf', 'max:10240'],
        ]);

        return response()->json($files->storePdf($request->file('file')), 201);
    }
}
