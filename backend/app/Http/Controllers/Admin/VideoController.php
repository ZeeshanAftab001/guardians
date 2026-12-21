<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Concerns\Reorders;
use App\Http\Controllers\Controller;
use App\Models\Video;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class VideoController extends Controller
{
    use Reorders;

    public function index()
    {
        return Video::orderBy('sort_order')->orderBy('id')->get();
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'title' => ['required', 'string', 'max:200'],
            'video' => ['required', 'string', 'max:300'], // a YouTube link or the 11-character ID
            'is_published' => ['sometimes', 'boolean'],
        ]);

        $video = Video::create([
            'title' => $data['title'],
            'youtube_id' => $this->youtubeId($data['video']),
            'is_published' => $data['is_published'] ?? true,
            'sort_order' => (Video::max('sort_order') ?? -1) + 1,
        ]);

        return response()->json($video, 201);
    }

    public function update(Request $request, Video $video)
    {
        $data = $request->validate([
            'title' => ['sometimes', 'required', 'string', 'max:200'],
            'video' => ['sometimes', 'required', 'string', 'max:300'],
            'is_published' => ['sometimes', 'boolean'],
        ]);

        if (isset($data['video'])) {
            $data['youtube_id'] = $this->youtubeId($data['video']);
            unset($data['video']);
        }

        $video->update($data);

        return $video;
    }

    public function destroy(Video $video): JsonResponse
    {
        $video->delete();

        return response()->json(['ok' => true]);
    }

    public function reorder(Request $request): JsonResponse
    {
        return $this->applyOrder($request, Video::class);
    }

    /** Accepts youtu.be/ID, watch?v=ID, /shorts/ID, /embed/ID, /live/ID, or a bare 11-character ID. */
    private function youtubeId(string $input): string
    {
        $input = trim($input);

        if (preg_match('/^[A-Za-z0-9_-]{11}$/', $input)) {
            return $input;
        }

        $pattern = '~(?:youtu\.be/|youtube(?:-nocookie)?\.com/(?:watch\?(?:.*&)?v=|shorts/|embed/|live/))([A-Za-z0-9_-]{11})~';
        if (preg_match($pattern, $input, $m)) {
            return $m[1];
        }

        throw ValidationException::withMessages([
            'video' => 'Enter a valid YouTube link or video ID.',
        ]);
    }
}
