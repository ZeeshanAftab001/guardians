<?php

namespace App\Http\Controllers;

use App\Models\Banner;
use App\Models\Concerns\BustsSiteCache;
use App\Models\Setting;
use App\Models\Stat;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Cache;

class SiteController extends Controller
{
    public function __invoke(): JsonResponse
    {
        $payload = Cache::rememberForever(Banner::SITE_CACHE_KEY, fn () => [
            'settings' => Setting::pluck('value', 'key')->all(),
            'banners' => Banner::where('is_active', true)
                ->orderBy('sort_order')->orderBy('id')
                ->get(['id', 'image', 'image_mobile', 'headline', 'subtext', 'cta_label', 'cta_link', 'alt'])
                ->toArray(),
            'stats' => Stat::orderBy('sort_order')->orderBy('id')
                ->get(['id', 'label', 'value'])
                ->toArray(),
        ]);

        return response()->json($payload)->header('Cache-Control', 'public, max-age=60');
    }
}
