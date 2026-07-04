<?php

namespace App\Services;

use App\Models\Project;
use App\Models\ProjectEvaluation;
use App\Models\Certificate;
use Illuminate\Support\Str;

class ProjectEvaluationService
{
    public function finalizeProjectIfReady(Project $project): array
    {
        $certificate = null;
        $message = 'Note enregistrée avec succès.';

        $evaluations = ProjectEvaluation::where('project_id', $project->id)->get();
        $completedCount = $evaluations->where('is_completed', true)->count();

        if ($completedCount === 3) {
            $moyenne = round($evaluations->avg('note'), 2);

            if ($moyenne >= 12) {
                $project->update([
                    'moyenne' => $moyenne,
                    'statut' => 'valide',
                ]);

                $certificate = Certificate::firstOrCreate(
    ['project_id' => $project->id],
    [
        'etablissement' => 'CMC Casablanca-Settat',
        'formateur_name' => 'Commission pédagogique DIA',
        'contexte' => 'Certificat généré automatiquement après validation du projet par trois formateurs.',
        'outils' => $project->outils ?? 'Non spécifié',
        'signature_path' => 'signatures/default.png',
        'certificate_code' => strtoupper('CMC-' . Str::random(10)),
        'pdf_path' => null,
        'statut' => 'en_cours_de_generation',
    ]
);

app(\App\Http\Controllers\CertificateController::class)
    ->generatePDF($certificate);

                $message = 'Les 3 notes sont enregistrées. Projet validé. Certificat préparé.';
            } else {
                $project->update([
                    'moyenne' => $moyenne,
                    'statut' => 'refuse',
                ]);

                $message = 'Les 3 notes sont enregistrées. Moyenne inférieure à 12, projet refusé.';
            }
        }

        return [
            'message' => $message,
            'certificate' => $certificate,
            'project' => $project->fresh(),
        ];
    }
}