<?php

use App\Http\Controllers\Admin\AuthController;
use App\Http\Controllers\Admin\BannerController;
use App\Http\Controllers\Admin\DocumentController;
use App\Http\Controllers\Admin\EventController;
use App\Http\Controllers\Admin\FileController;
use App\Http\Controllers\Admin\GalleryController;
use App\Http\Controllers\Admin\InboxController;
use App\Http\Controllers\Admin\MediaController;
use App\Http\Controllers\Admin\NewsletterController;
use App\Http\Controllers\Admin\PostController;
use App\Http\Controllers\Admin\ProjectController;
use App\Http\Controllers\Admin\ProjectImageController;
use App\Http\Controllers\Admin\SettingController;
use App\Http\Controllers\Admin\StatController;
use App\Http\Controllers\Admin\TeamController;
use App\Http\Controllers\Admin\TestimonialController;
use App\Http\Controllers\Admin\VideoController;
use App\Http\Controllers\PublicContentController;
use App\Http\Controllers\PublicNewsletterController;
use App\Http\Controllers\PublicProjectController;
use App\Http\Controllers\PublicTrustController;
use App\Http\Controllers\PublicUpdatesController;
use App\Http\Controllers\SiteController;
use App\Http\Controllers\SubmissionController;
use Illuminate\Support\Facades\Route;

/* ---------- public: read ---------- */
Route::middleware('throttle:120,1')->group(function () {
    Route::get('site', SiteController::class);
    Route::get('projects', [PublicProjectController::class, 'index']);
    Route::get('projects/{slug}', [PublicProjectController::class, 'show']);
    Route::get('videos', [PublicContentController::class, 'videos']);
    Route::get('team', [PublicContentController::class, 'team']);
    Route::get('gallery', [PublicContentController::class, 'gallery']);

    Route::get('posts', [PublicUpdatesController::class, 'posts']);
    Route::get('posts/latest', [PublicUpdatesController::class, 'latestPosts']); // before posts/{slug}
    Route::get('posts/{slug}', [PublicUpdatesController::class, 'post']);
    Route::get('events', [PublicUpdatesController::class, 'events']);
    Route::get('events/{slug}', [PublicUpdatesController::class, 'event']);

    Route::get('documents', [PublicTrustController::class, 'documents']);
    Route::get('testimonials', [PublicTrustController::class, 'testimonials']);
});

/* ---------- public: forms ---------- */
Route::middleware('throttle:submissions')->group(function () {
    Route::post('donations', [SubmissionController::class, 'donation']);
    Route::post('volunteers', [SubmissionController::class, 'volunteer']);
    Route::post('contact', [SubmissionController::class, 'contact']);
    Route::post('subscribers', [SubmissionController::class, 'subscribe']);
    Route::post('unsubscribe/{token}', [PublicNewsletterController::class, 'unsubscribe']);
});

/* ---------- admin auth ---------- */
Route::prefix('admin/auth')->middleware('origin')->group(function () {
    Route::post('login', [AuthController::class, 'login'])->middleware('throttle:admin-login');
    Route::post('refresh', [AuthController::class, 'refresh'])->middleware('throttle:30,1');
    Route::post('logout', [AuthController::class, 'logout']);

    Route::middleware('auth.jwt')->group(function () {
        Route::get('me', [AuthController::class, 'me']);
        Route::post('logout-all', [AuthController::class, 'logoutAll']);
    });
});

/* ---------- admin (JWT required) ---------- */
Route::prefix('admin')->middleware(['origin', 'auth.jwt'])->group(function () {
    Route::post('media', [MediaController::class, 'store']);
    Route::post('files', [FileController::class, 'store']);

    Route::get('settings', [SettingController::class, 'index']);
    Route::put('settings', [SettingController::class, 'update']);

    Route::post('banners/reorder', [BannerController::class, 'reorder']);
    Route::apiResource('banners', BannerController::class)->except('show');

    Route::post('stats/reorder', [StatController::class, 'reorder']);
    Route::apiResource('stats', StatController::class)->except('show');

    // 'reorder' routes must be declared before the {id} routes
    Route::post('projects/reorder', [ProjectController::class, 'reorder']);
    Route::apiResource('projects', ProjectController::class);
    Route::post('projects/{project}/images', [ProjectImageController::class, 'store']);
    Route::post('projects/{project}/images/reorder', [ProjectImageController::class, 'reorder']);
    Route::patch('project-images/{projectImage}', [ProjectImageController::class, 'update']);
    Route::delete('project-images/{projectImage}', [ProjectImageController::class, 'destroy']);

    Route::post('videos/reorder', [VideoController::class, 'reorder']);
    Route::apiResource('videos', VideoController::class)->except('show');

    Route::post('gallery/reorder', [GalleryController::class, 'reorder']);
    Route::apiResource('gallery', GalleryController::class)
        ->parameters(['gallery' => 'galleryItem'])->except('show');

    Route::post('team/reorder', [TeamController::class, 'reorder']);
    Route::apiResource('team', TeamController::class)
        ->parameters(['team' => 'member'])->except('show');

    Route::apiResource('posts', PostController::class);
    Route::apiResource('events', EventController::class);
    Route::apiResource('documents', DocumentController::class);

    Route::post('testimonials/reorder', [TestimonialController::class, 'reorder']);
    Route::apiResource('testimonials', TestimonialController::class)->except('show');

    // newsletters
    Route::apiResource('newsletters', NewsletterController::class);
    Route::prefix('newsletters/{newsletter}')->group(function () {
        Route::get('preview', [NewsletterController::class, 'preview']);
        Route::post('test', [NewsletterController::class, 'test'])->middleware('throttle:10,1');
        Route::post('start', [NewsletterController::class, 'start']);
        Route::post('pause', [NewsletterController::class, 'pause']);
        Route::post('resume', [NewsletterController::class, 'resume']);
        Route::post('send-batch', [NewsletterController::class, 'sendBatch']);
        Route::post('retry-failed', [NewsletterController::class, 'retryFailed']);
    });

    // inbox: donations, volunteers, messages, subscribers
    Route::get('summary', [InboxController::class, 'summary']);
    Route::prefix('inbox/{type}')->where(['type' => 'donations|volunteers|messages|subscribers'])->group(function () {
        Route::get('/', [InboxController::class, 'index']);
        Route::get('export', [InboxController::class, 'export']);
        Route::patch('{id}', [InboxController::class, 'update'])->whereNumber('id');
        Route::delete('{id}', [InboxController::class, 'destroy'])->whereNumber('id');
    });
});
