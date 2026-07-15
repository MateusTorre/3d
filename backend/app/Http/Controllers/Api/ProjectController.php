<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Project;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

class ProjectController extends Controller
{
    public function index(): JsonResponse
    {
        $projects = Project::query()
            ->latest()
            ->get()
            ->map(fn (Project $project) => $project->toApiArray());

        return response()->json(['data' => $projects]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'description' => ['nullable', 'string', 'max:2000'],
            'model_color' => ['nullable', 'string', 'regex:/^#[0-9A-Fa-f]{6}$/'],
            'view_mode' => ['nullable', Rule::in(['shaded', 'wireframe', 'shaded-edges'])],
            'show_grid' => ['nullable', 'boolean'],
        ]);

        $project = Project::create([
            'name' => $data['name'],
            'description' => $data['description'] ?? null,
            'model_color' => $data['model_color'] ?? '#5b8fc7',
            'view_mode' => $data['view_mode'] ?? 'shaded',
            'show_grid' => $data['show_grid'] ?? true,
        ]);

        return response()->json(['data' => $project->toApiArray()], 201);
    }

    public function show(Project $project): JsonResponse
    {
        return response()->json(['data' => $project->toApiArray()]);
    }

    public function update(Request $request, Project $project): JsonResponse
    {
        $data = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:120'],
            'description' => ['nullable', 'string', 'max:2000'],
            'model_color' => ['nullable', 'string', 'regex:/^#[0-9A-Fa-f]{6}$/'],
            'view_mode' => ['nullable', Rule::in(['shaded', 'wireframe', 'shaded-edges'])],
            'show_grid' => ['nullable', 'boolean'],
        ]);

        $project->fill($data);
        $project->save();

        return response()->json(['data' => $project->fresh()->toApiArray()]);
    }

    public function destroy(Project $project): JsonResponse
    {
        $project->delete();

        return response()->json(null, 204);
    }

    public function uploadModel(Request $request, Project $project): JsonResponse
    {
        $request->validate([
            'model' => [
                'required',
                'file',
                'max:51200',
            ],
        ]);

        $file = $request->file('model');
        $extension = strtolower($file->getClientOriginalExtension());

        if (! in_array($extension, ['stl', 'obj', 'gltf', 'glb', 'png', 'jpg', 'jpeg', 'webp'], true)) {
            return response()->json([
                'message' => 'Formato inválido. Use STL, OBJ, GLTF, GLB ou imagens PNG/JPG/WebP.',
                'errors' => ['model' => ['Extensão não suportada.']],
            ], 422);
        }

        if ($project->model_path) {
            Storage::disk('public')->delete($project->model_path);
        }

        $path = $file->storeAs(
            'models/'.$project->id,
            uniqid('model_', true).'.'.$extension,
            'public'
        );

        $project->update([
            'model_original_name' => $file->getClientOriginalName(),
            'model_format' => $extension,
            'model_path' => $path,
            'model_size' => $file->getSize(),
        ]);

        return response()->json(['data' => $project->fresh()->toApiArray()]);
    }

    public function uploadPreview(Request $request, Project $project): JsonResponse
    {
        $request->validate([
            'preview' => ['required', 'file', 'image', 'max:10240'],
        ]);

        if ($project->preview_path) {
            Storage::disk('public')->delete($project->preview_path);
        }

        $path = $request->file('preview')->storeAs(
            'previews/'.$project->id,
            'preview.png',
            'public'
        );

        $project->update(['preview_path' => $path]);

        return response()->json(['data' => $project->fresh()->toApiArray()]);
    }
}
