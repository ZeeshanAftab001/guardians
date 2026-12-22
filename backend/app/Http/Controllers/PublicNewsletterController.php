<?php

namespace App\Http\Controllers;

use App\Models\Subscriber;
use Illuminate\Http\JsonResponse;

class PublicNewsletterController extends Controller
{
    /** Used by the unsubscribe page and by the one-click header in mail apps. */
    public function unsubscribe(string $token): JsonResponse
    {
        $subscriber = Subscriber::where('unsubscribe_token', $token)->first();

        if (! $subscriber) {
            return response()->json(['error' => 'This unsubscribe link is not valid.'], 404);
        }

        if (! $subscriber->unsubscribed_at) {
            $subscriber->unsubscribed_at = now();
            $subscriber->save();
        }

        return response()->json(['ok' => true]);
    }
}
