<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome');
});



use App\Models\Project;
use App\Models\Certificate;

Route::get('/test-certificate', function () {

    return view('pdf.certificate', [
        'template_path' => public_path('certificate-template.png'),

        'stagiaire_name' => 'Anas',
        'projet_nom' => 'Plateforme de valorisation',
        'participants' => 'Anas, Amin',
        'formateur_name' => 'Commission pédagogique DIA',
        'outils' => 'Laravel, React',
        'date' => now()->format('d/m/Y'),

        'qr_code_base64' => null
    ]);
});