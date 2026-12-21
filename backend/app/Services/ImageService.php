<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Intervention\Image\Drivers\Gd\Driver;
use Intervention\Image\Interfaces\ImageInterface;
use Intervention\Image\ImageManager;

class ImageService
{
    /** Stored paths must look like this; used to validate any path the admin submits. */
    public const PATH_REGEX = '#^/uploads/[A-Za-z0-9/_\-.]+$#';

    /** kind => [max width, output format, thumbnail width or null] */
    /** kind => [max width, output format, thumbnail width or null] */
    private const PRESETS = [
        'banner'        => [1920, 'webp', null],
        'banner_mobile' => [900,  'webp', null],
        'logo'          => [600,  'png',  null],
        'favicon'       => [256,  'png',  null],
        'project'       => [1600, 'webp', 480],
        'gallery'       => [1600, 'webp', 480],
        'post'          => [1600, 'webp', 480],
        'event'         => [1600, 'webp', 480],
        'team'          => [800,  'webp', null],
        'general'       => [1600, 'webp', null],
    ];

    private ImageManager $manager;

    public function __construct()
    {
        $this->manager = new ImageManager(new Driver());
    }

    /** @return string[] */
    public static function kinds(): array
    {
        return array_keys(self::PRESETS);
    }

    /** Validation rules for a field that holds a stored upload path. */
    public static function pathRules(bool $nullable = true): array
    {
        return [
            ...($nullable ? ['nullable'] : []),
            'string',
            'max:255',
            'regex:' . self::PATH_REGEX,
            'not_regex:#\.\.#', // blocks path traversal
        ];
    }

    /** @return array{path: string, thumb_path: ?string, width: int, height: int} */
    public function store(UploadedFile $file, string $kind): array
    {
        [$maxWidth, $format, $thumbWidth] = self::PRESETS[$kind];

        $dir = $kind . '/' . date('Y/m');
        $name = Str::random(24);
        $disk = Storage::disk('uploads');

        $image = $this->manager->read($file->getRealPath());
        $image->scaleDown(width: $maxWidth); // never enlarges small images

        $path = "$dir/$name.$format";
        $disk->put($path, $this->encode($image, $format));

        $result = [
            'path' => "/uploads/$path",
            'thumb_path' => null,
            'width' => $image->width(),
            'height' => $image->height(),
        ];

        if ($thumbWidth) {
            $thumb = $this->manager->read($file->getRealPath())->scaleDown(width: $thumbWidth);
            $thumbPath = "$dir/{$name}_thumb.$format";
            $disk->put($thumbPath, $this->encode($thumb, $format));
            $result['thumb_path'] = "/uploads/$thumbPath";
        }

        return $result;
    }

    /** Delete stored files. Ignores nulls and anything that isn't a valid upload path. */
    public function delete(?string ...$paths): void
    {
        foreach ($paths as $path) {
            if (! $path || ! preg_match(self::PATH_REGEX, $path) || str_contains($path, '..')) {
                continue;
            }
            Storage::disk('uploads')->delete(Str::after($path, '/uploads/'));
        }
    }

    private function encode(ImageInterface $image, string $format): string
    {
        return (string) ($format === 'png' ? $image->toPng() : $image->toWebp(82));
    }
}
