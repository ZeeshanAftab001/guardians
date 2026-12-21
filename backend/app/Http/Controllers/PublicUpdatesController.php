<?php

namespace App\Http\Controllers;

use App\Models\Event;
use App\Models\Post;

class PublicUpdatesController extends Controller
{
    private const POST_CARD = ['id', 'slug', 'title', 'excerpt', 'cover_image', 'cover_thumb', 'published_on'];
    private const EVENT_CARD = [
        'id', 'slug', 'title', 'location', 'event_date', 'end_date', 'event_time', 'cover_image', 'cover_thumb',
    ];

    /** GET /api/posts?page=1 (9 per page) */
    public function posts()
    {
        return Post::where('is_published', true)
            ->orderByDesc('published_on')->orderByDesc('id')
            ->paginate(9, self::POST_CARD);
    }

    /** GET /api/posts/latest: the three newest, for the home page */
    public function latestPosts()
    {
        return Post::where('is_published', true)
            ->orderByDesc('published_on')->orderByDesc('id')
            ->limit(3)
            ->get(self::POST_CARD);
    }

    public function post(string $slug)
    {
        return Post::where('is_published', true)->where('slug', $slug)->firstOrFail();
    }

    /** GET /api/events → { upcoming: [...], past: [...] } */
    public function events()
    {
        $today = now()->toDateString();
        $published = fn () => Event::where('is_published', true);

        return [
            'upcoming' => $published()
                ->whereRaw('COALESCE(end_date, event_date) >= ?', [$today])
                ->orderBy('event_date')->orderBy('event_time')
                ->get(self::EVENT_CARD),
            'past' => $published()
                ->whereRaw('COALESCE(end_date, event_date) < ?', [$today])
                ->orderByDesc('event_date')
                ->limit(12)
                ->get(self::EVENT_CARD),
        ];
    }

    public function event(string $slug)
    {
        return Event::where('is_published', true)->where('slug', $slug)->firstOrFail();
    }
}
