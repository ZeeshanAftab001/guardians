<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Newsletter;
use App\Services\NewsletterSender;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Throwable;

class NewsletterController extends Controller
{
    public function __construct(private NewsletterSender $sender) {}

    public function index()
    {
        return Newsletter::orderByDesc('id')->get(['id', 'subject', 'status', 'started_at', 'finished_at', 'created_at'])
            ->map(fn (Newsletter $n) => $this->withStats($n));
    }

    public function show(Newsletter $newsletter)
    {
        $this->withStats($newsletter);
        $newsletter->setAttribute(
            'failures',
            $newsletter->recipients()->where('status', 'failed')->limit(20)->get(['email', 'error'])
        );

        return $newsletter;
    }

    public function store(Request $request): JsonResponse
    {
        return response()->json(Newsletter::create($this->validated($request))->refresh(), 201);
    }

    public function update(Request $request, Newsletter $newsletter)
    {
        $this->requireStatus($newsletter, ['draft'], 'Only drafts can be edited.');
        $newsletter->update($this->validated($request));

        return $newsletter;
    }

    public function destroy(Newsletter $newsletter): JsonResponse
    {
        $this->requireStatus($newsletter, ['draft', 'paused', 'sent'], 'Pause this newsletter before deleting it.');
        $newsletter->delete();

        return response()->json(['ok' => true]);
    }

    /** The exact HTML subscribers will receive (sample unsubscribe links). */
    public function preview(Newsletter $newsletter): JsonResponse
    {
        return response()->json(['html' => $this->sender->mailable($newsletter, 'preview')->render()]);
    }

    public function test(Request $request, Newsletter $newsletter): JsonResponse
    {
        $email = $request->validate(['email' => ['nullable', 'email']])['email'] ?? $request->user()->email;

        try {
            $this->sender->sendTest($newsletter, $email);
        } catch (Throwable $e) {
            report($e);
            abort(422, 'Could not send the test email: ' . Str::limit($e->getMessage(), 200));
        }

        return response()->json(['ok' => true, 'sent_to' => $email]);
    }

    public function start(Newsletter $newsletter)
    {
        $this->requireStatus($newsletter, ['draft'], 'This newsletter was already sent or is being sent.');
        $this->sender->start($newsletter);

        return $this->withStats($newsletter->refresh());
    }

    public function pause(Newsletter $newsletter)
    {
        $this->requireStatus($newsletter, ['sending'], 'Only a newsletter that is sending can be paused.');
        $newsletter->update(['status' => 'paused']);

        return $this->withStats($newsletter);
    }

    public function resume(Newsletter $newsletter)
    {
        $this->requireStatus($newsletter, ['paused'], 'Only a paused newsletter can be resumed.');
        $newsletter->update(['status' => 'sending']);

        return $this->withStats($newsletter);
    }

    /** "Send next batch now": works even without the cron job. */
    public function sendBatch(Newsletter $newsletter): JsonResponse
    {
        $this->requireStatus($newsletter, ['sending'], 'This newsletter is not currently sending.');

        return response()->json($this->sender->sendBatch($newsletter, config('newsletter.manual_batch')));
    }

    public function retryFailed(Newsletter $newsletter)
    {
        $this->requireStatus($newsletter, ['sending', 'paused', 'sent'], 'Nothing to retry.');

        $newsletter->recipients()->where('status', 'failed')->update(['status' => 'pending', 'attempts' => 0, 'error' => null]);

        if ($newsletter->status === 'sent') {
            $newsletter->status = 'sending';
            $newsletter->finished_at = null;
            $newsletter->save();
        }

        return $this->withStats($newsletter);
    }

    private function validated(Request $request): array
    {
        return $request->validate([
            'subject' => ['required', 'string', 'max:200'],
            'body' => ['required', 'string', 'max:20000'],
        ]);
    }

    private function requireStatus(Newsletter $newsletter, array $allowed, string $message): void
    {
        abort_unless(in_array($newsletter->status, $allowed, true), 422, $message);
    }

    private function withStats(Newsletter $newsletter): Newsletter
    {
        $counts = $newsletter->recipients()
            ->selectRaw('status, COUNT(*) as c')->groupBy('status')->pluck('c', 'status');

        $newsletter->setAttribute('stats', [
            'total' => (int) $counts->sum(),
            'pending' => (int) ($counts['pending'] ?? 0),
            'sent' => (int) ($counts['sent'] ?? 0),
            'failed' => (int) ($counts['failed'] ?? 0),
            'skipped' => (int) ($counts['skipped'] ?? 0),
        ]);

        return $newsletter;
    }
}
