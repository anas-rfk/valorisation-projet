<?php

namespace App\Http\Middleware;

use Illuminate\Auth\Middleware\Authenticate as Middleware;

class Authenticate extends Middleware
{
    /**
     * Redéfinir la redirection par défaut pour les APIs
     */
    protected function redirectTo($request)
    {
        // Empêche Laravel de rediriger vers une route 'login' inexistante
        if (! $request->expectsJson()) {
            return null;
        }
    }
}
