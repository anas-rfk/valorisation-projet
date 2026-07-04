<?php

namespace App\Exceptions;

use Illuminate\Foundation\Exceptions\Handler as ExceptionHandler;
use Throwable;
use Illuminate\Auth\AuthenticationException;

class Handler extends ExceptionHandler
{
    /**
     * Une liste des exceptions qui ne doivent pas être reportées.
     */
    protected $dontReport = [
        //
    ];

    /**
     * Une liste des entrées qui ne doivent jamais être flashées pour validation.
     */
    protected $dontFlash = [
        'current_password',
        'password',
        'password_confirmation',
    ];

    /**
     * Gérer les exceptions.
     */
    public function register(): void
    {
        $this->reportable(function (Throwable $e) {
            //
        });
    }

    /**
     * Empêche Laravel de rediriger vers /login pour les APIs.
     */
    protected function unauthenticated($request, AuthenticationException $exception)
    {
        // Retourner un JSON clair
        return response()->json([
            'message' => 'Utilisateur non authentifié (aucune redirection).'
        ], 401);
    }
}
