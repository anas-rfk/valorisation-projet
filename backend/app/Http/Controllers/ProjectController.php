<?php

namespace App\Http\Controllers;

use App\Models\Project;
use App\Services\ProjectAssignmentService;
use Illuminate\Http\Request;

class ProjectController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();

        if (in_array($user->role, ['admin', 'formateur'])) {
            $projects = Project::with([
                'user',
                'evaluations.formateur',
                'certificate'
            ])
                ->latest()
                ->get();
        } else {
            $projects = Project::with([
                'evaluations.formateur',
                'certificate'
            ])
                ->where('user_id', $user->id)
                ->latest()
                ->get();
        }

        return response()->json($projects);
    }

    public function store(
        Request $request,
        ProjectAssignmentService $assignmentService
    ) {
        $request->validate([
            'titre' => 'required|string|max:255',
            'description' => 'required|string',
            'outils' => 'nullable|string',
            'type' => 'required|in:individuel,groupe',
            
            'filiere' => 'required|in:intelligence_artificielle,developpement_digital,design_digital,infrastructure_digital',
            'project_zip' => 'required|file|mimes:zip',
            'demo_video' => 'required|file|mimes:mp4,mov,avi,mkv',
        ]);
        
        $zipPath = $request->file('project_zip')->store('projects/zips', 'public');
        $videoPath = $request->file('demo_video')->store('projects/videos', 'public');

        $project = Project::create([
            'titre' => $request->titre,
            'description' => $request->description,
            'outils' => $request->outils,
            'type' => $request->type,
            'filiere' => $request->filiere,
            'project_zip_path' => $zipPath,
            'demo_video_path' => $videoPath,
            
            'statut' => 'en_attente_affectation',
            'user_id' => $request->user()->id,
        ]);

        $assignmentResult = $assignmentService->assignAvailableFormateurs($project);

        return response()->json([
            'message' => $assignmentResult['message'],
            'assigned' => $assignmentResult['assigned'],
            'project' => $assignmentResult['project'],
            'formateurs_affectes' => $assignmentResult['formateurs'],
        ], 201);
    }

    public function show(Request $request, Project $project)
    {
        $user = $request->user();

        if ($user->role === 'stagiaire' && $project->user_id !== $user->id) {
            return response()->json([
                'message' => 'Accès refusé.'
            ], 403);
        }

        return response()->json(
            $project->load([
                'user',
                'evaluations.formateur',
                'certificate'
            ])
        );
    }

    public function update(Request $request, Project $project)
    {
        $user = $request->user();

        if ($user->role === 'stagiaire' && $project->user_id !== $user->id) {
            return response()->json([
                'message' => 'Accès refusé.'
            ], 403);
        }

        $request->validate([
            'titre' => 'sometimes|required|string|max:255',
            'description' => 'sometimes|required|string',
            'outils' => 'nullable|string',
        ]);

        $project->fill(
            $request->only([
                'titre',
                'description',
                'outils'
            ])
        );

        $project->save();

        return response()->json([
            'message' => 'Projet mis à jour.',
            'project' => $project
        ]);
    }

    public function destroy(Request $request, Project $project)
    {
        $user = $request->user();

        if (
            !in_array($user->role, ['admin', 'formateur']) &&
            $project->user_id !== $user->id
        ) {
            return response()->json([
                'message' => 'Accès refusé.'
            ], 403);
        }

        $project->delete();

        return response()->json([
            'message' => 'Projet supprimé.'
        ]);
    }

    public function valider(Request $request, Project $project)
    {
        $user = $request->user();

        if (!in_array($user->role, ['admin'])) {
            return response()->json([
                'message' => 'Accès refusé.'
            ], 403);
        }

        $project->statut = 'valide';
        $project->save();

        return response()->json([
            'message' => 'Projet validé.',
            'project' => $project
        ]);
    }

    public function refuser(Request $request, Project $project)
    {
        $user = $request->user();

        if (!in_array($user->role, ['admin', 'formateur'])) {
            return response()->json([
                'message' => 'Accès refusé.'
            ], 403);
        }

        $request->validate([
            'motif' => 'nullable|string|max:500'
        ]);

        $project->statut = 'refuse';
        $project->save();

        return response()->json([
            'message' => 'Projet refusé.',
            'project' => $project
        ]);
    }
}