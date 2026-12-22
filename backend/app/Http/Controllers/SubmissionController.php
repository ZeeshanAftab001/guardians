<?php

namespace App\Http\Controllers;

use App\Models\Donation;
use App\Models\Message;
use App\Models\Subscriber;
use App\Models\Volunteer;
use App\Services\AdminNotifier;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class SubmissionController extends Controller
{
    private const PHONE = '/^[0-9+\-\s()]{7,30}$/';

    public function __construct(private AdminNotifier $notifier) {}

    public function donation(Request $request): JsonResponse
    {
        if ($this->isBot($request)) {
            return $this->ok();
        }

        $data = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'contact' => ['required', 'string', 'regex:' . self::PHONE],
            'amount' => ['required', 'integer', 'min:1', 'max:100000000'],
            'method' => ['required', Rule::in(['easypaisa', 'bank'])],
            'transaction_id' => ['nullable', 'string', 'max:100'],
            'message' => ['nullable', 'string', 'max:1000'],
        ]);

        Donation::create($data);

        $this->notifier->send('New donation notification', [
            "Name: {$data['name']}",
            "Contact: {$data['contact']}",
            "Amount: PKR {$data['amount']}",
            "Method: {$data['method']}",
            'Transaction ID: ' . ($data['transaction_id'] ?? '-'),
            'Message: ' . ($data['message'] ?? '-'),
            '',
            'Check the payment in your account, then mark it confirmed in the admin panel.',
        ]);

        return $this->ok();
    }

    public function volunteer(Request $request): JsonResponse
    {
        if ($this->isBot($request)) {
            return $this->ok();
        }

        $data = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'phone' => ['required', 'string', 'regex:' . self::PHONE],
            'city' => ['required', 'string', 'max:100'],
            'skills' => ['nullable', 'string', 'max:1000'],
            'availability' => ['nullable', 'string', 'max:150'],
        ]);

        Volunteer::create($data);

        $this->notifier->send('New volunteer sign-up', [
            "Name: {$data['name']}",
            "Phone: {$data['phone']}",
            "City: {$data['city']}",
            'Skills: ' . ($data['skills'] ?? '-'),
            'Availability: ' . ($data['availability'] ?? '-'),
        ]);

        return $this->ok();
    }

    public function contact(Request $request): JsonResponse
    {
        if ($this->isBot($request)) {
            return $this->ok();
        }

        $data = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'email' => ['required', 'email', 'max:190'],
            'message' => ['required', 'string', 'max:3000'],
        ]);

        Message::create($data);

        $this->notifier->send('New message from the website', [
            "From: {$data['name']} <{$data['email']}>",
            '',
            $data['message'],
        ]);

        return $this->ok();
    }

    public function subscribe(Request $request): JsonResponse
    {
        if ($this->isBot($request)) {
            return $this->ok();
        }

        $data = $request->validate(['email' => ['required', 'email', 'max:190']]);

        // already subscribed? answer the same way, so nobody can probe who is on the list
        $subscriber = Subscriber::firstOrCreate(['email' => strtolower($data['email'])]);

        if ($subscriber->unsubscribed_at) { // they asked to come back
            $subscriber->unsubscribed_at = null;
            $subscriber->save();
        }

        return $this->ok();
    }

    /** Hidden "website" field: humans leave it empty, bots fill it in. Pretend success and save nothing. */
    private function isBot(Request $request): bool
    {
        return $request->filled('website');
    }

    private function ok(): JsonResponse
    {
        return response()->json(['ok' => true], 201);
    }
}
