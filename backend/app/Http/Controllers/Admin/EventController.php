<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Concerns\GeneratesSlugs;
use App\Http\Controllers\Controller;
use App\Models\Event;
use App\Services\ImageService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class EventController extends Controller
{
    use GeneratesSlugs;

    public function __construct(private ImageService $images) {}

    public function index()
    {
        return Event::orderByDesc('event_date')->orderByDesc('id')->get([
            'id', 'slug', 'title', 'location', 'event_date', 'end_date', 'event_time',
            'cover_image', 'cover_thumb', 'is_published',
        ]);
    }

    public function show(Event $event)
    {
        return $event;
    }

    public function store(Request $request): JsonResponse
    {
        $data = $this->validated($request);
        $data['slug'] = $this->uniqueSlug(Event::class, $data['slug'] ?? $data['title']);

        return response()->json(Event::create($data), 201);
    }

    public function update(Request $request, Event $event)
    {
        $data = $this->validated($request);
        $data['slug'] = $this->uniqueSlug(Event::class, $data['slug'] ?? $event->slug, $event->id);

        $oldCover = $event->cover_image;
        $oldThumb = $event->cover_thumb;

        $event->update($data);

        $this->images->delete(
            $oldCover !== $event->cover_image ? $oldCover : null,
            $oldThumb !== $event->cover_thumb ? $oldThumb : null,
        );

        return $event;
    }

    public function destroy(Event $event): JsonResponse
    {
        $event->delete();
        $this->images->delete($event->cover_image, $event->cover_thumb);

        return response()->json(['ok' => true]);
    }

    private function validated(Request $request): array
    {
        return $request->validate([
            'title' => ['required', 'string', 'max:200'],
            'slug' => ['nullable', 'string', 'max:150', 'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/'],
            'description' => ['nullable', 'string', 'max:20000'],
            'location' => ['nullable', 'string', 'max:150'],
            'event_date' => ['required', 'date'],
            'end_date' => ['nullable', 'date', 'after_or_equal:event_date'],
            'event_time' => ['nullable', 'date_format:H:i'],
            'cover_image' => ImageService::pathRules(),
            'cover_thumb' => ImageService::pathRules(),
            'is_published' => ['boolean'],
        ]);
    }
}
