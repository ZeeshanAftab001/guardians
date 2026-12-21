<?php

namespace App\Http\Middleware;

use App\Models\Admin;
use App\Services\JwtService;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class AuthenticateJwt
{
    public function __construct(private JwtService $jwt) {}

    public function handle(Request $request, Closure $next): Response
    {
        // Cookie for the browser app; Bearer header is handy for Postman/curl.
        $token = $request->cookie(config('jwt.access_cookie')) ?? $request->bearerToken();
        $payload = $token ? $this->jwt->decodeAccess($token) : null;
        $admin = $payload ? Admin::find($payload->sub) : null;

        if (! $admin || $admin->token_version !== (int) $payload->ver) {
            return response()->json(['error' => 'Unauthenticated.'], 401);
        }

        $request->setUserResolver(fn () => $admin);

        return $next($request);
    }
}
