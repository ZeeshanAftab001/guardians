<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Document;
use App\Services\ImageService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class DocumentController extends Controller
{
    public function __construct(private ImageService $files) {}

    public function index()
    {
        return Document::orderByRaw('year IS NULL, year DESC')->orderByDesc('id')->get();
    }

    public function show(Document $document)
    {
        return $document;
    }

    public function store(Request $request): JsonResponse
    {
        $data = $this->validated($request);

        return response()->json(Document::create($data), 201);
    }

    public function update(Request $request, Document $document)
    {
        $data = $this->validated($request);
        $oldPath = $document->file_path;

        $document->update($data);

        if ($oldPath !== $document->file_path) {
            $this->files->delete($oldPath); // the PDF was replaced
        }

        return $document;
    }

    public function destroy(Document $document): JsonResponse
    {
        $document->delete();
        $this->files->delete($document->file_path); // delete() accepts any valid /uploads path

        return response()->json(['ok' => true]);
    }

    private function validated(Request $request): array
    {
        $data = $request->validate([
            'title' => ['required', 'string', 'max:200'],
            'description' => ['nullable', 'string', 'max:500'],
            'type' => ['required', Rule::in(['certificate', 'report', 'other'])],
            'year' => ['nullable', 'integer', 'between:1990,' . (date('Y') + 1)],
            // only PDFs that went through POST /admin/files can be attached
            'file_path' => ['required', 'string', 'max:255', 'regex:#^/uploads/document/[A-Za-z0-9/_\-]+\.pdf$#'],
            'is_published' => ['boolean'],
        ]);

        $disk = Storage::disk('uploads');
        $relative = Str::after($data['file_path'], '/uploads/');

        if (! $disk->exists($relative)) {
            throw ValidationException::withMessages([
                'file_path' => 'The uploaded file was not found. Please upload it again.',
            ]);
        }

        $data['file_size'] = $disk->size($relative); // measured on the server, never trusted from the browser

        return $data;
    }
}
