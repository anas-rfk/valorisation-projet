<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class FormateurMiddleware
{
    public function handle(Request $request, Closure $next)
    {
        $user = auth()->user();

        if (!$user) {
            return response()->json(['message' => 'Utilisateur non authentifié'], 401);
        }

        if ($user->role !== 'formateur') {
            return response()->json(['message' => 'Accès réservé aux formateurs'], 403);
        }

        return $next($request);
    }
}
