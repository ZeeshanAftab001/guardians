<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Admin;
use App\Services\JwtService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    public function __construct(private JwtService $jwt) {}

    public function login(Request $request): JsonResponse
    {
        $data = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        $admin = Admin::where('email', $data['email'])->first();

        if (! $admin) {
            Hash::make($data['password']); // keep response time similar for unknown emails
        }

        if (! $admin || ! Hash::check($data['password'], $admin->password)) {
            return response()->json(['error' => 'Invalid email or password.'], 401);
        }

        return $this->respondWithTokens($admin, $this->jwt->issueRefresh($admin, $request));
    }

    public function refresh(Request $request): JsonResponse
    {
        $plain = $request->cookie(config('jwt.refresh_cookie'));
        $result = $plain ? $this->jwt->rotate($plain, $request) : null;

        if (! $result) {
            return $this->clearedUnauthenticated();
        }

        [$admin, $newRefresh] = $result;

        return $this->respondWithTokens($admin, $newRefresh);
    }

    public function logout(Request $request): JsonResponse
    {
        if ($plain = $request->cookie(config('jwt.refresh_cookie'))) {
            $this->jwt->revoke($plain);
        }

        return $this->withClearedCookies(response()->json(['ok' => true]));
    }

    /** Sign out of every device. */
    public function logoutAll(Request $request): JsonResponse
    {
        $admin = $request->user();
        $admin->increment('token_version');
        $this->jwt->revokeAllFor($admin);

        return $this->withClearedCookies(response()->json(['ok' => true]));
    }

    public function me(Request $request): JsonResponse
    {
        return response()->json(['admin' => $request->user()->only('id', 'name', 'email')]);
    }

    private function respondWithTokens(Admin $admin, string $refreshToken): JsonResponse
    {
        return response()->json(['admin' => $admin->only('id', 'name', 'email')])
            ->withCookie($this->jwt->accessCookie($this->jwt->accessToken($admin)))
            ->withCookie($this->jwt->refreshCookie($refreshToken));
    }

    private function clearedUnauthenticated(): JsonResponse
    {
        return $this->withClearedCookies(response()->json(['error' => 'Session expired.'], 401));
    }

    private function withClearedCookies(JsonResponse $response): JsonResponse
    {
        foreach ($this->jwt->forgetCookies() as $cookie) {
            $response->withCookie($cookie);
        }

        return $response;
    }
}
