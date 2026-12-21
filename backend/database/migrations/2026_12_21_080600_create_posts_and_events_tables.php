<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('posts', function (Blueprint $table) {
            $table->id();
            $table->string('slug', 150)->unique();
            $table->string('title', 200);
            $table->string('excerpt', 300)->nullable();
            $table->mediumText('body')->nullable();
            $table->string('cover_image')->nullable();
            $table->string('cover_thumb')->nullable();
            $table->date('published_on');
            $table->boolean('is_published')->default(true);
            $table->timestamps();

            $table->index(['is_published', 'published_on']);
        });

        Schema::create('events', function (Blueprint $table) {
            $table->id();
            $table->string('slug', 150)->unique();
            $table->string('title', 200);
            $table->mediumText('description')->nullable();
            $table->string('location', 150)->nullable();
            $table->date('event_date');
            $table->date('end_date')->nullable();
            $table->string('event_time', 5)->nullable(); // "HH:MM", shown exactly as entered
            $table->string('cover_image')->nullable();
            $table->string('cover_thumb')->nullable();
            $table->boolean('is_published')->default(true);
            $table->timestamps();

            $table->index(['is_published', 'event_date']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('events');
        Schema::dropIfExists('posts');
    }
};
