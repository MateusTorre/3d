<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage;

class Project extends Model
{
    protected $fillable = [
        'name',
        'description',
        'model_color',
        'view_mode',
        'show_grid',
        'model_original_name',
        'model_format',
        'model_path',
        'model_size',
        'preview_path',
    ];

    protected function casts(): array
    {
        return [
            'show_grid' => 'boolean',
            'model_size' => 'integer',
        ];
    }

    public function modelUrl(): ?string
    {
        if (! $this->model_path) {
            return null;
        }

        return '/storage/'.$this->model_path;
    }

    public function previewUrl(): ?string
    {
        if (! $this->preview_path) {
            return null;
        }

        return '/storage/'.$this->preview_path;
    }

    public function toApiArray(): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'description' => $this->description,
            'model_color' => $this->model_color,
            'view_mode' => $this->view_mode,
            'show_grid' => $this->show_grid,
            'model_original_name' => $this->model_original_name,
            'model_format' => $this->model_format,
            'model_size' => $this->model_size,
            'model_url' => $this->modelUrl(),
            'preview_url' => $this->previewUrl(),
            'has_model' => filled($this->model_path),
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }

    protected static function booted(): void
    {
        static::deleting(function (Project $project) {
            if ($project->model_path) {
                Storage::disk('public')->delete($project->model_path);
            }
            if ($project->preview_path) {
                Storage::disk('public')->delete($project->preview_path);
            }
        });
    }
}
