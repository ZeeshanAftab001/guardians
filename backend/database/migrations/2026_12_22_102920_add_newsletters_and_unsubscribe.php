<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

return new class extends Migration
{
    public function up(): void
    {
        /* ---- subscribers: unsubscribe support ---- */
        Schema::table('subscribers', function (Blueprint $table) {
            $table->string('unsubscribe_token', 64)->nullable()->after('email');
            $table->timestamp('unsubscribed_at')->nullable()->after('unsubscribe_token');
        });

        // give every existing subscriber a token
        DB::table('subscribers')->orderBy('id')->chunkById(200, function ($rows) {
            foreach ($rows as $row) {
                DB::table('subscribers')->where('id', $row->id)->update(['unsubscribe_token' => Str::random(40)]);
            }
        });

        Schema::table('subscribers', function (Blueprint $table) {
            $table->unique('unsubscribe_token');
        });

        /* ---- newsletters ---- */
        Schema::create('newsletters', function (Blueprint $table) {
            $table->id();
            $table->string('subject', 200);
            $table->mediumText('body');
            $table->string('status', 20)->default('draft')->index(); // draft | sending | paused | sent
            $table->timestamp('started_at')->nullable();
            $table->timestamp('finished_at')->nullable();
            $table->timestamps();
        });

        Schema::create('newsletter_recipients', function (Blueprint $table) {
            $table->id();
            $table->foreignId('newsletter_id')->constrained()->cascadeOnDelete();
            $table->foreignId('subscriber_id')->nullable()->constrained()->nullOnDelete();
            $table->string('email', 190);
            $table->string('status', 12)->default('pending'); // pending | sent | failed | skipped
            $table->unsignedTinyInteger('attempts')->default(0);
            $table->string('error', 250)->nullable();
            $table->timestamp('sent_at')->nullable();
            $table->timestamps();

            $table->index(['newsletter_id', 'status']);
            $table->index(['status', 'sent_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('newsletter_recipients');
        Schema::dropIfExists('newsletters');

        Schema::table('subscribers', function (Blueprint $table) {
            $table->dropUnique(['unsubscribe_token']);
            $table->dropColumn(['unsubscribe_token', 'unsubscribed_at']);
        });
    }
};
