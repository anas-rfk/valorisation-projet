<?php

namespace App\Http\Controllers;

use App\Models\Project;
use App\Models\Certificate;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class StagiaireController extends Controller
{
    public function stats(Request $request)
    {
        $user = $request->user();

        return response()->json([
            'total_projects' => Project::where('user_id', $user->id)->count(),

            'projects_en_evaluation' => Project::where('user_id', $user->id)
                ->where('statut', 'en_evaluation')
                ->count(),

            'validated_projects' => Project::where('user_id', $user->id)
                ->where('statut', 'valide')
                ->count(),

            'refused_projects' => Project::where('user_id', $user->id)
                ->where('statut', 'refuse')
                ->count(),

            'total_certificates' => Certificate::whereHas('project', function ($q) use ($user) {
                $q->where('user_id', $user->id);
            })->count(),
        ]);
    }

    public function myProjects(Request $request)
    {
        $user = $request->user();

        $projects = Project::with(['evaluations.formateur', 'certificate'])
            ->where('user_id', $user->id)
            ->orderBy('created_at', 'desc')
            ->get();

        $projects->each(function ($project) {
            if ($project->statut === 'en_evaluation') {
                $project->message_resultat = 'Votre projet est en cours d’évaluation par les formateurs.';
            } elseif ($project->statut === 'valide') {
                $project->message_resultat = 'Félicitations, votre projet est réussi. Le certificat est disponible.';
            } elseif ($project->statut === 'refuse') {
                $project->message_resultat = 'Votre projet n’a pas atteint la moyenne minimale de 12/20 pour obtenir un certificat.';
            } else {
                $project->message_resultat = 'Statut du projet en attente.';
            }

            if (
                $project->certificate &&
                $project->certificate->pdf_path &&
                Storage::disk('public')->exists($project->certificate->pdf_path)
            ) {
                $project->certificate_url = asset('storage/' . $project->certificate->pdf_path);
            } else {
                $project->certificate_url = null;
            }
        });

        return response()->json($projects);
    }

    public function myCertificates(Request $request)
{
    $user = $request->user();

    $certificates = Certificate::whereHas('project', function ($q) use ($user) {
        $q->where('user_id', $user->id);
    })
    ->with([
        'project',
        'project.evaluations.formateur'
    ])
    ->latest()
    ->get();

    $certificates->each(function ($certificate) {
        if (
            $certificate->statut === 'genere' &&
            $certificate->pdf_path &&
            Storage::disk('public')->exists($certificate->pdf_path)
        ) {
            $certificate->disponibilite = 'prêt à télécharger';
            $certificate->pdf_url = asset('storage/' . $certificate->pdf_path);
        } else {
            $certificate->disponibilite = 'en cours de génération';
            $certificate->pdf_url = null;
        }
    });

    return response()->json($certificates);
}
}