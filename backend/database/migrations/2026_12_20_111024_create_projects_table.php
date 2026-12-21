<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('projects', function (Blueprint $table) {
            $table->id();
            $table->string('slug', 150)->unique();
            $table->string('title', 200);
            $table->string('summary', 300)->nullable();
            $table->mediumText('description')->nullable();
            $table->string('location', 150)->nullable();
            $table->string('status', 20)->default('completed'); // ongoing | completed
            $table->date('project_date')->nullable();
            $table->string('cover_image')->nullable();
            $table->string('cover_thumb')->nullable();
            $table->boolean('is_featured')->default(false); // shown in the home page slider
            $table->boolean('is_published')->default(true);
            $table->integer('sort_order')->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('projects');
    }
};
