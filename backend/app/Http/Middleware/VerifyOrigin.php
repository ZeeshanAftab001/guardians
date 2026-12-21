<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class VerifyOrigin
{
    public function handle(Request $request, Closure $next): Response
    {
        $safe = in_array($request->method(), ['GET', 'HEAD', 'OPTIONS'], true);

        // A Bearer token can't be attached by a cross-site form, so only cookie requests need this.
        if ($safe || $request->bearerToken()) {
            return $next($request);
        }

        $origin = $request->headers->get('Origin');

        if ($origin === null && ($referer = $request->headers->get('Referer'))) {
            $p = parse_url($referer);
            $origin = ($p['scheme'] ?? '') . '://' . ($p['host'] ?? '') . (isset($p['port']) ? ':' . $p['port'] : '');
        }

        if ($origin === null || ! in_array($origin, config('jwt.allowed_origins'), true)) {
            return response()->json(['error' => 'Request origin not allowed.'], 403);
        }

        return $next($request);
    }
}
