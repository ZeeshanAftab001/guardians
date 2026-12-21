<?php

namespace App\Http\Controllers\Concerns;

use Illuminate\Support\Str;

trait GeneratesSlugs
{
    /** @param class-string<\Illuminate\Database\Eloquent\Model> $model */
    protected function uniqueSlug(string $model, string $base, ?int $ignoreId = null): string
    {
        $slug = Str::slug(Str::limit($base, 120, '')) ?: 'item'; // Urdu-only titles slug to ''
        $candidate = $slug;
        $i = 2;

        while (
            $model::where('slug', $candidate)
                ->when($ignoreId, fn ($q) => $q->whereKeyNot($ignoreId))
                ->exists()
        ) {
            $candidate = "$slug-$i";
            $i++;
        }

        return $candidate;
    }
}
