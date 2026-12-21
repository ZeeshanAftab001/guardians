<?php

namespace App\Services;

use App\Models\Admin;
use App\Models\RefreshToken;
use Firebase\JWT\JWT;
use Firebase\JWT\Key;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use RuntimeException;
use Symfony\Component\HttpFoundation\Cookie;

class JwtService
{
    private const ALG = 'HS256';

    private function secret(): string
    {
        $secret = (string) config('jwt.secret');
        if (strlen($secret) < 32) {
            throw new RuntimeException('JWT_SECRET must be set to a random string of at least 32 characters.');
        }
        return $secret;
    }

    /* ---------- access token (JWT) ---------- */

    public function accessToken(Admin $admin): string
    {
        $now = time();

        return JWT::encode([
            'iss' => config('jwt.issuer'),
            'sub' => (string) $admin->id,
            'iat' => $now,
            'nbf' => $now,
            'exp' => $now + config('jwt.access_ttl') * 60,
            'ver' => $admin->token_version,
            'typ' => 'access',
        ], $this->secret(), self::ALG);
    }

    /** Returns the payload, or null if the token is invalid, expired or not an access token. */
    public function decodeAccess(string $jwt): ?object
    {
        try {
            $payload = JWT::decode($jwt, new Key($this->secret(), self::ALG));
        } catch (\Throwable) {
            return null;
        }

        $valid = ($payload->typ ?? null) === 'access'
            && ($payload->iss ?? null) === config('jwt.issuer');

        return $valid ? $payload : null;
    }

    /* ---------- refresh token (opaque, stored hashed) ---------- */

    public function issueRefresh(Admin $admin, Request $request, ?string $familyId = null): string
    {
        $plain = Str::random(64);

        RefreshToken::create([
            'admin_id' => $admin->id,
            'family_id' => $familyId ?? (string) Str::uuid(),
            'token_hash' => hash('sha256', $plain),
            'expires_at' => now()->addDays(config('jwt.refresh_ttl_days')),
            'ip' => $request->ip(),
            'user_agent' => Str::limit((string) $request->userAgent(), 250, ''),
        ]);

        return $plain;
    }

    /**
     * Exchange a refresh token for a new one (rotation).
     * Presenting an already-used token revokes the whole session as a theft precaution.
     *
     * @return array{0: Admin, 1: string}|null  [admin, new refresh token]
     */
    public function rotate(string $plain, Request $request): ?array
    {
        return DB::transaction(function () use ($plain, $request) {
            $token = RefreshToken::where('token_hash', hash('sha256', $plain))
                ->lockForUpdate()
                ->first();

            if (! $token) {
                return null;
            }

            if ($token->revoked_at) {
                $this->revokeFamily($token->family_id);
                return null;
            }

            if ($token->expires_at->isPast()) {
                return null;
            }

            $admin = Admin::find($token->admin_id);
            if (! $admin) {
                return null;
            }

            $token->update(['revoked_at' => now()]);

            return [$admin, $this->issueRefresh($admin, $request, $token->family_id)];
        });
    }

    public function revoke(string $plain): void
    {
        $token = RefreshToken::where('token_hash', hash('sha256', $plain))->first();
        if ($token) {
            $this->revokeFamily($token->family_id);
        }
    }

    public function revokeAllFor(Admin $admin): void
    {
        RefreshToken::where('admin_id', $admin->id)->whereNull('revoked_at')->update(['revoked_at' => now()]);
    }

    private function revokeFamily(string $familyId): void
    {
        RefreshToken::where('family_id', $familyId)->whereNull('revoked_at')->update(['revoked_at' => now()]);
    }

    /* ---------- cookies ---------- */

    public function accessCookie(string $jwt): Cookie
    {
        return cookie(
            config('jwt.access_cookie'), $jwt, config('jwt.access_ttl'),
            config('jwt.access_path'), null, config('jwt.cookie_secure'), true, false, 'lax'
        );
    }

    public function refreshCookie(string $plain): Cookie
    {
        return cookie(
            config('jwt.refresh_cookie'), $plain, config('jwt.refresh_ttl_days') * 1440,
            config('jwt.refresh_path'), null, config('jwt.cookie_secure'), true, false, 'lax'
        );
    }

    /** @return Cookie[] */
    public function forgetCookies(): array
    {
        return [
            cookie()->forget(config('jwt.access_cookie'), config('jwt.access_path')),
            cookie()->forget(config('jwt.refresh_cookie'), config('jwt.refresh_path')),
        ];
    }
}
