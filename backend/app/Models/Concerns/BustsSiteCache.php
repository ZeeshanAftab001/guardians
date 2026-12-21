<?php

namespace App\Models\Concerns;

use Illuminate\Support\Facades\Cache;

trait BustsSiteCache
{
    public const SITE_CACHE_KEY = 'site.payload';

    public static function bootBustsSiteCache(): void
    {
        static::saved(fn () => Cache::forget(self::SITE_CACHE_KEY));
        static::deleted(fn () => Cache::forget(self::SITE_CACHE_KEY));
    }
}
