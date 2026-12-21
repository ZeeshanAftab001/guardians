<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        /* ---------- content ---------- */
        Schema::create('videos', function (Blueprint $table) {
            $table->id();
            $table->string('title', 200);
            $table->string('youtube_id', 11);
            $table->unsignedInteger('sort_order')->default(0);
            $table->boolean('is_published')->default(true);
            $table->timestamps();
        });

        Schema::create('gallery_items', function (Blueprint $table) {
            $table->id();
            $table->string('path');
            $table->string('thumb_path')->nullable();
            $table->string('caption')->nullable();
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();
        });

        Schema::create('team_members', function (Blueprint $table) {
            $table->id();
            $table->string('name', 150);
            $table->string('role', 150)->nullable();
            $table->string('photo')->nullable();
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();
        });

        /* ---------- submissions from the public site ---------- */
        Schema::create('donations', function (Blueprint $table) {
            $table->id();
            $table->string('name', 150);
            $table->string('contact', 60);
            $table->unsignedBigInteger('amount');
            $table->string('method', 20);
            $table->string('transaction_id', 100)->nullable();
            $table->text('message')->nullable();
            $table->string('status', 20)->default('pending')->index(); // pending | confirmed | rejected
            $table->timestamps();
        });

        Schema::create('volunteers', function (Blueprint $table) {
            $table->id();
            $table->string('name', 150);
            $table->string('phone', 60);
            $table->string('city', 100);
            $table->text('skills')->nullable();
            $table->string('availability', 150)->nullable();
            $table->boolean('is_contacted')->default(false);
            $table->timestamps();
        });

        Schema::create('messages', function (Blueprint $table) {
            $table->id();
            $table->string('name', 150);
            $table->string('email', 190);
            $table->text('message');
            $table->boolean('is_read')->default(false);
            $table->timestamps();
        });

        Schema::create('subscribers', function (Blueprint $table) {
            $table->id();
            $table->string('email', 190)->unique();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        foreach (['subscribers', 'messages', 'volunteers', 'donations', 'team_members', 'gallery_items', 'videos'] as $table) {
            Schema::dropIfExists($table);
        }
    }
};
