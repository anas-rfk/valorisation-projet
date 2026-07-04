<?php

namespace App\Http\Controllers;
use App\Models\User;
use App\Models\Project;
use App\Models\Certificate;
use App\Models\ProjectEvaluation;
use App\Services\ProjectEvaluationService;
use Illuminate\Http\Request;

class FormateurController extends Controller
{
    public function stats(Request $request)
{
    $formateur = $request->user();

    $evaluations = ProjectEvaluation::with('project.user')
        ->where('formateur_id', $formateur->id)
        ->get();

    $stagiairesPerformance = ProjectEvaluation::join('projects', 'project_evaluations.project_id', '=', 'projects.id')
        ->join('users', 'projects.user_id', '=', 'users.id')
        ->where('project_evaluations.formateur_id', $formateur->id)
        ->where('project_evaluations.is_completed', true)
        ->whereNotNull('project_evaluations.note')
        ->selectRaw('users.full_name as name, ROUND(AVG(project_evaluations.note), 2) as moyenne')
        ->groupBy('users.id', 'users.full_name')
        ->get();

    $projectIds = $evaluations->pluck('project_id')->unique();

    return response()->json([
        'stagiaires_filiere' => User::where('role', 'stagiaire')
            ->where('filiere', $formateur->filiere)
            ->where('is_approved', true)
            ->count(),

        'evaluations_count' => $evaluations
            ->where('is_completed', true)
            ->count(),

        'certificats_count' => Certificate::whereIn('project_id', $projectIds)
            ->count(),

        'projects_refuses' => $evaluations
            ->where('is_completed', true)
            ->where('note', '<', 12)
            ->count(),

        'projects_en_attente' => $evaluations
            ->where('is_completed', false)
            ->count(),

        'projects_valides' => $evaluations
            ->where('is_completed', true)
            ->where('note', '>=', 12)
            ->count(),

        'projects_en_evaluation' => $evaluations
            ->where('is_completed', false)
            ->count(),

        'stagiaires_performance' => $stagiairesPerformance,
    ]);
}

    public function projectsToValidate(Request $request)
    {
        $formateur = $request->user();

        $evaluations = ProjectEvaluation::with(['project.user'])
            ->where('formateur_id', $formateur->id)
            ->where('is_completed', false)
            ->latest()
            ->get();

        return response()->json($evaluations);
    }

    public function history(Request $request)
{
    $formateur = $request->user();

    $evaluations = ProjectEvaluation::with([
            'project.user',
            'project.certificate'
        ])
        ->where('formateur_id', $formateur->id)
        ->where('is_completed', true)
        ->latest()
        ->get();

    return response()->json($evaluations);
}

    public function noterProjet(
        Request $request,
        Project $project,
        ProjectEvaluationService $evaluationService
    ) {
        $formateur = $request->user();

        $request->validate([
            'note' => 'required|numeric|min:0|max:20',
            'commentaire' => 'nullable|string|max:1000',
        ]);

        $evaluation = ProjectEvaluation::where('project_id', $project->id)
            ->where('formateur_id', $formateur->id)
            ->first();

        if (!$evaluation) {
            return response()->json([
                'message' => 'Ce projet ne vous est pas affecté.'
            ], 403);
        }

        if ($evaluation->is_completed) {
            return response()->json([
                'message' => 'Vous avez déjà noté ce projet.'
            ], 403);
        }

        $evaluation->update([
            'note' => $request->note,
            'commentaire' => $request->commentaire,
            'is_completed' => true,
        ]);

        $result = $evaluationService->finalizeProjectIfReady($project);

        return response()->json([
            'message' => $result['message'],
            'evaluation' => $evaluation->fresh(),
            'project' => $result['project'],
            'certificate' => $result['certificate'],
        ]);
    }

    public function certificates()
{
    $certificates = Certificate::with('project.user')
        ->latest()
        ->get();

    return response()->json($certificates);
}
}