<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Concerns\GeneratesSlugs;
use App\Http\Controllers\Controller;
use App\Models\Post;
use App\Services\ImageService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PostController extends Controller
{
    use GeneratesSlugs;

    public function __construct(private ImageService $images) {}

    public function index()
    {
        return Post::orderByDesc('published_on')->orderByDesc('id')
            ->get(['id', 'slug', 'title', 'cover_image', 'cover_thumb', 'published_on', 'is_published']);
    }

    public function show(Post $post)
    {
        return $post;
    }

    public function store(Request $request): JsonResponse
    {
        $data = $this->validated($request);
        $data['slug'] = $this->uniqueSlug(Post::class, $data['slug'] ?? $data['title']);

        return response()->json(Post::create($data), 201);
    }

    public function update(Request $request, Post $post)
    {
        $data = $this->validated($request);
        $data['slug'] = $this->uniqueSlug(Post::class, $data['slug'] ?? $post->slug, $post->id);

        $oldCover = $post->cover_image;
        $oldThumb = $post->cover_thumb;

        $post->update($data);

        $this->images->delete(
            $oldCover !== $post->cover_image ? $oldCover : null,
            $oldThumb !== $post->cover_thumb ? $oldThumb : null,
        );

        return $post;
    }

    public function destroy(Post $post): JsonResponse
    {
        $post->delete();
        $this->images->delete($post->cover_image, $post->cover_thumb);

        return response()->json(['ok' => true]);
    }

    private function validated(Request $request): array
    {
        return $request->validate([
            'title' => ['required', 'string', 'max:200'],
            'slug' => ['nullable', 'string', 'max:150', 'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/'],
            'excerpt' => ['nullable', 'string', 'max:300'],
            'body' => ['nullable', 'string', 'max:50000'],
            'published_on' => ['required', 'date'],
            'cover_image' => ImageService::pathRules(),
            'cover_thumb' => ImageService::pathRules(),
            'is_published' => ['boolean'],
        ]);
    }
}
