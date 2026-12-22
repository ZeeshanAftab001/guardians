<?php

return [
    // emails sent per run of the scheduler (it runs once a minute)
    'batch_size' => (int) env('NEWSLETTER_BATCH', 20),
    // emails sent when you press "Send next batch now" (browser requests time out sooner)
    'manual_batch' => (int) env('NEWSLETTER_MANUAL_BATCH', 10),
    // hard ceiling per rolling hour. Set it BELOW your hosting plan's limit.
    'hourly_limit' => (int) env('NEWSLETTER_HOURLY_LIMIT', 80),
    // pause between emails, in milliseconds
    'delay_ms' => (int) env('NEWSLETTER_DELAY_MS', 500),
    // the React site, used for the unsubscribe page and the logo
    'site_url' => rtrim((string) env('FRONTEND_URL', 'http://localhost:5173'), '/'),
];
