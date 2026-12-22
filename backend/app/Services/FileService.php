<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class FileService
{
    /** @return array{path: string, size: int} */
    public function storePdf(UploadedFile $file): array
    {
        $handle = fopen($file->getRealPath(), 'rb');
        $header = $handle ? fread($handle, 5) : '';
        if ($handle) {
            fclose($handle);
        }

        if ($header !== '%PDF-') {
            throw ValidationException::withMessages(['file' => 'This is not a valid PDF file.']);
        }

        $dir = 'document/' . date('Y/m');
        $name = Str::random(24) . '.pdf';

        Storage::disk('uploads')->putFileAs($dir, $file, $name);

        return ['path' => "/uploads/$dir/$name", 'size' => (int) $file->getSize()];
    }
}
