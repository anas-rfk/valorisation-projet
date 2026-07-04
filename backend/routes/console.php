<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

/*
|--------------------------------------------------------------------------
| Scheduler automatique
|--------------------------------------------------------------------------
|
| Toutes les 1 minute :
| → vérifier les projets en attente
| → essayer de les affecter automatiquement
|
*/

Schedule::command('projects:retry-pending')
    ->everyMinute();