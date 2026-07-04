<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\ProjectController;
use App\Http\Controllers\CertificateController;
use App\Http\Controllers\AdminController;
use App\Http\Controllers\StagiaireController;
use App\Http\Controllers\FormateurController;

// Routes publiques
Route::post('/register', [AuthController::class, 'register']);
Route::post('/verify-code', [AuthController::class, 'verifyCode']);
Route::post('/resend-code', [AuthController::class, 'resendCode']);
Route::post('/login', [AuthController::class, 'login']);
Route::post('/forgot-password', [AuthController::class, 'forgotPassword']);
Route::post('/reset-password', [AuthController::class, 'resetPassword']);
Route::post('/verify-reset-code', [AuthController::class, 'verifyResetCode']);

// Vérification publique certificat
Route::get('/verify-certificate/{code}', [CertificateController::class, 'verify']);

// Routes utilisateur connecté
Route::middleware('auth:sanctum')->group(function () {

    Route::post('/logout', [AuthController::class, 'logout']);

    Route::get('/user/profile-photo', [AuthController::class, 'getProfilePhoto']);
    Route::post('/user/profile-photo', [AuthController::class, 'uploadProfilePhoto']);
    Route::delete('/user/profile-photo', [AuthController::class, 'deleteProfilePhoto']);
    Route::put('/user/update-profile', [AuthController::class, 'updateProfile']);
    Route::put('/user/update-password', [AuthController::class, 'updatePassword']);
    Route::put('/user/force-reset-password', [AuthController::class, 'forceResetPassword']);

    // Projets
    Route::get('/projects', [ProjectController::class, 'index']);
    Route::post('/projects', [ProjectController::class, 'store']);
    Route::get('/projects/{project}', [ProjectController::class, 'show']);
    Route::put('/projects/{project}', [ProjectController::class, 'update']);
    Route::delete('/projects/{project}', [ProjectController::class, 'destroy']);

    Route::post('/projects/{project}/valider', [ProjectController::class, 'valider']);
    Route::post('/projects/{project}/refuser', [ProjectController::class, 'refuser']);

    // Certificats communs
    Route::get('/certificates', [CertificateController::class, 'index']);
    Route::post('/certificates/{project}/create', [CertificateController::class, 'create']);
    Route::post('/certificates/{project}/store', [CertificateController::class, 'store']);
    Route::post('/certificates/{certificate}/generatePDF', [CertificateController::class, 'generatePDF']);
    Route::get('/certificates/{certificate}/download', [CertificateController::class, 'download']);
    Route::delete('/certificates/{certificate}', [CertificateController::class, 'destroy']);

    Route::get('/certificates/verify/{code}', [CertificateController::class, 'verify']);
    Route::get('/verify/{code}', [CertificateController::class, 'verifyWeb']);
});

// Routes admin
Route::middleware(['auth:sanctum', 'admin'])->group(function () {

    Route::get('/admin/pending-users', [AdminController::class, 'pendingUsers']);
    Route::post('/admin/user/{user}/approve', [AdminController::class, 'approveUser']);
    Route::post('/admin/reject-user/{user}', [AdminController::class, 'rejectUser']);

    Route::get('/admin/users', [AdminController::class, 'listUsers']);
    Route::put('/admin/user/{id}', [AdminController::class, 'updateUser']);
    Route::delete('/admin/user/{id}', [AdminController::class, 'deleteUser']);

    Route::get('/admin/stats', [AdminController::class, 'stats']);

    Route::get('/admin/certificates', [CertificateController::class, 'adminIndex']);
    Route::delete('/admin/certificates/{certificate}', [CertificateController::class, 'destroy']);
    Route::get('/admin/history', [AdminController::class, 'history']);});

// Routes stagiaire
Route::middleware(['auth:sanctum', 'stagiaire'])->group(function () {

    Route::get('/stagiaire/stats', [StagiaireController::class, 'stats']);
    Route::get('/stagiaire/projects', [StagiaireController::class, 'myProjects']);
    Route::get('/stagiaire/certificates', [StagiaireController::class, 'myCertificates']);
    
});

// Routes formateur
Route::middleware(['auth:sanctum', 'formateur'])->group(function () {

    Route::get('/formateur/stats', [FormateurController::class, 'stats']);
    Route::get('/formateur/projects-to-validate', [FormateurController::class, 'projectsToValidate']);
    Route::post('/formateur/projects/{project}/noter', [FormateurController::class, 'noterProjet']);
    Route::get('/formateur/certificates', [FormateurController::class, 'certificates']);
    Route::get('/formateur/history', [FormateurController::class, 'history']);
});

