<?php

namespace App\Services;

use Illuminate\Support\Facades\Mail;

class AdminNotifier
{
    /** @param string[] $lines */
    public function send(string $subject, array $lines): void
    {
        $to = config('site.notify_email');
        if (! $to) {
            return;
        }

        try {
            Mail::raw(implode("\n", $lines), fn ($mail) => $mail->to($to)->subject($subject));
        } catch (\Throwable $e) {
            report($e);
        }
    }
}
