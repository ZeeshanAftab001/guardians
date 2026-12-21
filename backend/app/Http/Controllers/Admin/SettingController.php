<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Setting;
use App\Services\ImageService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;

class SettingController extends Controller
{
    public function __construct(private ImageService $images) {}

    public function index(): JsonResponse
    {
        return response()->json(
            Setting::orderBy('sort_order')->get(['key', 'value', 'group', 'type', 'label'])
        );
    }

    /** Body: { "settings": { "site.name": "The Guardians", "site.logo": "/uploads/...", ... } } */
    public function update(Request $request): JsonResponse
    {
        $input = $request->validate(['settings' => ['required', 'array']])['settings'];

        $defs = Setting::whereIn('key', array_keys($input))->get()->keyBy('key');

        $errors = [];
        foreach ($input as $key => $value) {
            if (! $defs->has($key)) {
                $errors[$key] = 'Unknown setting.';
                continue;
            }
            $v = Validator::make(
                ['value' => $value],
                ['value' => $this->rulesFor($defs[$key]->type)],
                [],
                ['value' => $defs[$key]->label]
            );
            if ($v->fails()) {
                $errors[$key] = $v->errors()->first('value');
            }
        }
        if ($errors) {
            throw ValidationException::withMessages($errors);
        }

        $replaced = [];

        DB::transaction(function () use ($input, $defs, &$replaced) {
            foreach ($input as $key => $value) {
                $setting = $defs[$key];
                $value = ($value === '' ? null : $value);

                if ($setting->type === 'image' && $setting->value && $setting->value !== $value) {
                    $replaced[] = $setting->value;
                }

                $setting->value = $value;
                $setting->save();
            }
        });

        $this->images->delete(...$replaced); // remove old files only after the commit succeeded

        return $this->index();
    }

    private function rulesFor(string $type): array
    {
        return match ($type) {
            'textarea' => ['nullable', 'string', 'max:5000'],
            'url' => ['nullable', 'url:http,https', 'max:255'],
            'number' => ['nullable', 'numeric'],
            'image' => ImageService::pathRules(),
            default => ['nullable', 'string', 'max:255'],
        };
    }
}
