<?php

namespace App\Services;

use App\Mail\NewsletterMail;
use App\Models\Newsletter;
use App\Models\NewsletterRecipient;
use App\Models\Setting;
use App\Models\Subscriber;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Throwable;

class NewsletterSender
{
    /** Queue every active subscriber and mark the newsletter as sending. */
    public function start(Newsletter $newsletter): int
    {
        $active = Subscriber::whereNull('unsubscribed_at')->count();
        if ($active === 0) {
            throw ValidationException::withMessages(['subscribers' => 'There are no active subscribers to send to.']);
        }

        DB::transaction(function () use ($newsletter) {
            Subscriber::whereNull('unsubscribed_at')->orderBy('id')->chunkById(500, function ($subscribers) use ($newsletter) {
                NewsletterRecipient::insert(
                    $subscribers->map(fn ($s) => [
                        'newsletter_id' => $newsletter->id,
                        'subscriber_id' => $s->id,
                        'email' => $s->email,
                        'status' => 'pending',
                        'attempts' => 0,
                        'created_at' => now(),
                        'updated_at' => now(),
                    ])->all()
                );
            });

            $newsletter->status = 'sending';
            $newsletter->started_at = now();
            $newsletter->finished_at = null;
            $newsletter->save();
        });

        return $active;
    }

    /**
     * Send up to $limit pending emails, never exceeding the hourly ceiling.
     *
     * @return array{sent: int, failed: int, pending: int, note: ?string}
     */
    public function sendBatch(Newsletter $newsletter, ?int $limit = null): array
    {
        $lock = Cache::lock("newsletter-send-{$newsletter->id}", 180);

        if (! $lock->get()) {
            return $this->result($newsletter, 0, 0, 'Another batch is already running.');
        }

        try {
            $newsletter->refresh();
            if ($newsletter->status !== 'sending') {
                return $this->result($newsletter, 0, 0, 'This newsletter is not in the sending state.');
            }

            @set_time_limit(120);

            $sentLastHour = NewsletterRecipient::where('status', 'sent')
                ->where('sent_at', '>=', now()->subHour())->count();
            $room = max(0, config('newsletter.hourly_limit') - $sentLastHour);
            $limit = min($limit ?? config('newsletter.batch_size'), $room);

            if ($limit === 0) {
                return $this->result($newsletter, 0, 0, 'Hourly sending limit reached. Sending continues automatically.');
            }

            $rows = $newsletter->recipients()->where('status', 'pending')->orderBy('id')->limit($limit)->get();
            $subscribers = Subscriber::whereIn('id', $rows->pluck('subscriber_id')->filter())->get()->keyBy('id');

            $sent = 0;
            $failed = 0;
            $streak = 0;
            $note = null;

            foreach ($rows as $row) {
                $subscriber = $subscribers->get($row->subscriber_id);

                // unsubscribed (or deleted) since the send started: skip
                if (! $subscriber || $subscriber->unsubscribed_at) {
                    $row->update(['status' => 'skipped']);
                    continue;
                }

                try {
                    Mail::to($row->email)->send($this->mailable($newsletter, $subscriber->unsubscribe_token));
                    $row->update(['status' => 'sent', 'sent_at' => now(), 'error' => null]);
                    $sent++;
                    $streak = 0;
                } catch (Throwable $e) {
                    report($e);
                    $attempts = $row->attempts + 1;
                    $row->update([
                        'attempts' => $attempts,
                        'status' => $attempts >= 3 ? 'failed' : 'pending',
                        'error' => Str::limit($e->getMessage(), 240, ''),
                    ]);
                    $failed++;

                    // several failures in a row usually mean a quota or connection problem: stop and retry later
                    if (++$streak >= 3) {
                        $note = 'Stopped after 3 failures in a row. Check the mail settings or your hosting limits.';
                        break;
                    }
                }

                usleep(config('newsletter.delay_ms') * 1000);
            }

            $this->finishIfDone($newsletter);

            return $this->result($newsletter, $sent, $failed, $note);
        } finally {
            $lock->release();
        }
    }

    public function sendTest(Newsletter $newsletter, string $email): void
    {
        Mail::to($email)->send($this->mailable($newsletter, 'test'));
    }

    public function mailable(Newsletter $newsletter, string $token): NewsletterMail
    {
        $settings = Setting::whereIn('key', ['site.name', 'site.logo', 'contact.address'])->pluck('value', 'key');
        $siteUrl = config('newsletter.site_url');
        $logo = $settings['site.logo'] ?? null;

        return new NewsletterMail(
            subjectLine: $newsletter->subject,
            body: $newsletter->body,
            unsubscribeUrl: "$siteUrl/unsubscribe/$token",
            oneClickUrl: rtrim(config('app.url'), '/') . "/api/unsubscribe/$token",
            orgName: $settings['site.name'] ?? config('app.name'),
            logoUrl: $logo ? $siteUrl . $logo : null,
            address: $settings['contact.address'] ?? null,
        );
    }

    private function finishIfDone(Newsletter $newsletter): void
    {
        if (! $newsletter->recipients()->where('status', 'pending')->exists()) {
            $newsletter->status = 'sent';
            $newsletter->finished_at = now();
            $newsletter->save();
        }
    }

    private function result(Newsletter $newsletter, int $sent, int $failed, ?string $note): array
    {
        return [
            'sent' => $sent,
            'failed' => $failed,
            'pending' => $newsletter->recipients()->where('status', 'pending')->count(),
            'note' => $note,
        ];
    }
}
