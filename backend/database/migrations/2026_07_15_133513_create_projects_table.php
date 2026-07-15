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
            $table->string('name');
            $table->text('description')->nullable();
            $table->string('model_color', 7)->default('#5b8fc7');
            $table->string('view_mode', 32)->default('shaded');
            $table->boolean('show_grid')->default(true);
            $table->string('model_original_name')->nullable();
            $table->string('model_format', 16)->nullable();
            $table->string('model_path')->nullable();
            $table->unsignedBigInteger('model_size')->nullable();
            $table->string('preview_path')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('projects');
    }
};
