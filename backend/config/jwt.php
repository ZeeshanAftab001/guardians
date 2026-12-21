<?php

return [
    'secret' => env('JWT_SECRET'),
    'issuer' => env('APP_URL'),

    'access_ttl' => (int) env('JWT_ACCESS_TTL', 15),                 // minutes
    'refresh_ttl_days' => (int) env('JWT_REFRESH_TTL_DAYS', 14),

    'cookie_secure' => (bool) env('JWT_COOKIE_SECURE', true),
    'access_cookie' => 'g_access',
    'refresh_cookie' => 'g_refresh',
    'access_path' => '/api',
    'refresh_path' => '/api/admin/auth',

    'allowed_origins' => array_values(array_filter(array_map(
        'trim',
        explode(',', (string) env('JWT_ALLOWED_ORIGINS', env('APP_URL')))
    ))),
];
