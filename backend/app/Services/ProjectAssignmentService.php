<?php

namespace App\Services;

use App\Models\Project;
use App\Models\User;
use App\Models\ProjectEvaluation;
use Illuminate\Support\Facades\DB;

class ProjectAssignmentService
{
    public function assignAvailableFormateurs(Project $project): array
    {
        return DB::transaction(function () use ($project) {

            if ($project->evaluations()->exists()) {
                return [
                    'assigned' => true,
                    'message' => 'Ce projet est déjà affecté.',
                    'formateurs' => $project->evaluations()->with('formateur')->get(),
                    'project' => $project->fresh(),
                ];
            }

            $formateurs = User::where('role', 'formateur')
                ->where('is_approved', 1)
                ->where('filiere', $project->filiere)
                ->orderBy('id')
                ->take(3)
                ->get();


            


            if ($formateurs->count() < 3) {
                $project->update([
                    'statut' => 'en_attente_affectation',
                ]);

                return [
                    'assigned' => false,
                    'message' => 'Projet créé avec succès, mais il n’y a pas encore 3 formateurs dans cette filière.',
                    'formateurs' => [],
                    'project' => $project->fresh(),
                ];
            }

            foreach ($formateurs as $formateur) {
                ProjectEvaluation::create([
                    'project_id' => $project->id,
                    'formateur_id' => $formateur->id,
                    'note' => null,
                    'commentaire' => null,
                    'is_completed' => false,
                ]);
            }

            $project->update([
                'statut' => 'en_evaluation',
            ]);

            return [
                'assigned' => true,
                'message' => 'Projet créé avec succès et affecté aux 3 formateurs.',
                'formateurs' => $formateurs,
                'project' => $project->fresh(),
            ];
        });
    }
}