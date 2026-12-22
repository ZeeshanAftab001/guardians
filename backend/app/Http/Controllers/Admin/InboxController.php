<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Donation;
use App\Models\Message;
use App\Models\Subscriber;
use App\Models\Volunteer;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Symfony\Component\HttpFoundation\StreamedResponse;

class InboxController extends Controller
{
    /** @return array{0: class-string, 1: array, 2: string[]} [model, fields an admin may change, filterable columns] */
    private function config(string $type): array
    {
        return match ($type) {
            'donations' => [Donation::class, ['status' => ['required', Rule::in(['pending', 'confirmed', 'rejected'])]], ['status']],
            'volunteers' => [Volunteer::class, ['is_contacted' => ['required', 'boolean']], ['is_contacted']],
            'messages' => [Message::class, ['is_read' => ['required', 'boolean']], ['is_read']],
            'subscribers' => [Subscriber::class, [], []],
            default => abort(404),
        };
    }

    /** GET /admin/inbox/{type}?status=pending&page=2 */
    public function index(Request $request, string $type)
    {
        [$model, , $filters] = $this->config($type);

        $query = $model::query()->latest('id');
        foreach ($filters as $column) {
            if ($request->filled($column)) {
                $query->where($column, $request->query($column));
            }
        }

        return $query->paginate(20);
    }

    public function update(Request $request, string $type, int $id)
    {
        [$model, $rules] = $this->config($type);

        $item = $model::findOrFail($id);
        $item->update($request->validate($rules));

        return $item;
    }

    public function destroy(string $type, int $id): JsonResponse
    {
        [$model] = $this->config($type);
        $model::findOrFail($id)->delete();

        return response()->json(['ok' => true]);
    }

    /** GET /admin/inbox/subscribers/export */
    public function export(string $type): StreamedResponse
    {
        abort_unless($type === 'subscribers', 404);

        return response()->streamDownload(function () {
            $out = fopen('php://output', 'w');
            fputcsv($out, ['email', 'subscribed_at']);

            Subscriber::whereNull('unsubscribed_at')->orderBy('id')->chunk(500, function ($rows) use ($out) {
                foreach ($rows as $row) {
                    fputcsv($out, [$this->csvSafe($row->email), $row->created_at]);
                }
            });

            fclose($out);
        }, 'subscribers.csv', ['Content-Type' => 'text/csv; charset=UTF-8']);
    }

    /** Counts for the dashboard. */
    public function summary(): JsonResponse
    {
        return response()->json([
            'pending_donations' => Donation::where('status', 'pending')->count(),
            'new_volunteers' => Volunteer::where('is_contacted', false)->count(),
            'unread_messages' => Message::where('is_read', false)->count(),
            'subscribers' => Subscriber::whereNull('unsubscribed_at')->count(),
        ]);
    }

    /** Stops a value like "=HYPERLINK(...)" from running as a formula when the CSV is opened in Excel. */
    private function csvSafe(string $value): string
    {
        return preg_match('/^[=+\-@\t\r]/', $value) ? "'" . $value : $value;
    }
}
