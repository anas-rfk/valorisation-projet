<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\Project;
use App\Services\ProjectAssignmentService;

class RetryPendingProjectAssignments extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'projects:retry-pending';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Réaffecter automatiquement les projets en attente à des formateurs disponibles';

    /**
     * Execute the console command.
     */
    public function handle(ProjectAssignmentService $assignmentService)
    {
        $this->info('Recherche des projets en attente...');

        $projects = Project::where(
            'statut',
            'en_attente_affectation'
        )->get();

        if ($projects->count() === 0) {
            $this->info('Aucun projet en attente.');
            return;
        }

        foreach ($projects as $project) {

            $result = $assignmentService
                ->assignAvailableFormateurs($project);

            if ($result['assigned']) {

                $this->info(
                    "Projet #{$project->id} affecté avec succès."
                );

            } else {

                $this->warn(
                    "Projet #{$project->id} toujours en attente."
                );
            }
        }

        $this->info('Réaffectation terminée.');
    }
}