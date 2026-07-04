<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\Project;
use App\Models\Certificate;
use Illuminate\Http\Request;

class AdminController extends Controller
{
    public function pendingUsers()
    {
        return User::where('is_verified', true)
            ->where('is_approved', false)
            ->get();
    }

    public function approveUser(User $user)
    {
        if ($user->role === 'admin') {
            return response()->json([
                'message' => 'Impossible d’approuver un administrateur.'
            ], 403);
        }

        $user->is_approved = true;
        $user->save();

        return response()->json([
            'message' => 'Utilisateur approuvé avec succès.',
            'user' => $user
        ]);
    }

    public function rejectUser(User $user)
    {
        $user->delete();

        return response()->json([
            'message' => 'Utilisateur rejeté et supprimé.'
        ]);
    }

    public function listUsers(Request $request)
{
    $query = User::select([
        'id',
        'full_name',
        'email',
        'phone',
        'role',
        'filiere',
        'is_verified',
        'is_approved',
        'profile_photo',
        'created_at',
        'updated_at',
    ]);

    if ($request->has('search')) {
        $search = $request->search;

        $query->where(function ($q) use ($search) {
            $q->where('full_name', 'LIKE', "%$search%")
                ->orWhere('email', 'LIKE', "%$search%")
                ->orWhere('phone', 'LIKE', "%$search%");
        });
    }

    if ($request->has('role')) {
        $query->where('role', $request->role);
    }

    if ($request->has('filiere')) {
        $query->where('filiere', $request->filiere);
    }

    $perPage = $request->get('per_page', 10);

    return response()->json(
        $query->latest()->paginate($perPage)
    );
}

    public function deleteUser($id)
    {
        $user = User::find($id);

        if (!$user) {
            return response()->json([
                'message' => 'Utilisateur introuvable.'
            ], 404);
        }

        if ($user->role === 'admin') {
            return response()->json([
                'message' => 'Impossible de supprimer un administrateur.'
            ], 403);
        }

        $user->delete();

        return response()->json([
            'message' => 'Utilisateur supprimé avec succès.'
        ]);
    }

    public function updateUser(Request $request, $id)
    {
        $user = User::findOrFail($id);

        $request->validate([
            'full_name' => 'sometimes|required|string|max:255',
            'email' => 'sometimes|required|email|unique:users,email,' . $user->id,
            'phone' => 'sometimes|required|string|max:15|unique:users,phone,' . $user->id,
            'role' => 'sometimes|required|in:stagiaire,formateur,admin',
            'filiere' => 'nullable|in:intelligence_artificielle,developpement_digital,design_digital,infrastructure_digital',
            'is_verified' => 'sometimes|boolean',
            'is_approved' => 'sometimes|boolean',
        ]);

        $user->update($request->only([
            'full_name',
            'email',
            'phone',
            'role',
            'filiere',
            'is_verified',
            'is_approved',
        ]));

        return response()->json([
            'message' => 'Utilisateur mis à jour',
            'user' => $user->fresh()
        ]);
    }

    public function stats()
    {
        return response()->json([
            'total_users' => User::count(),
            'stagiaires' => User::where('role', 'stagiaire')->count(),
            'formateurs' => User::where('role', 'formateur')->count(),
            'admins' => User::where('role', 'admin')->count(),

            'projects' => Project::count(),
            'projects_en_attente_affectation' => Project::where('statut', 'en_attente_affectation')->count(),
            'projects_en_evaluation' => Project::where('statut', 'en_evaluation')->count(),
            'projects_valides' => Project::where('statut', 'valide')->count(),
            'projects_refuses' => Project::where('statut', 'refuse')->count(),
            'projects_valides' => Project::where('statut', 'valide')->count(),
            'projects_refuses' => Project::where('statut', 'refuse')->count(),
            'projects_en_evaluation' => Project::where('statut', 'en_evaluation')->count(),

            'certificats' => Certificate::count(),

            'filieres' => [
                'intelligence_artificielle' => [
                    'stagiaires' => User::where('role', 'stagiaire')->where('filiere', 'intelligence_artificielle')->count(),
                    'formateurs' => User::where('role', 'formateur')->where('filiere', 'intelligence_artificielle')->count(),
                    'projects' => Project::where('filiere', 'intelligence_artificielle')->count(),
                ],
                'developpement_digital' => [
                    'stagiaires' => User::where('role', 'stagiaire')->where('filiere', 'developpement_digital')->count(),
                    'formateurs' => User::where('role', 'formateur')->where('filiere', 'developpement_digital')->count(),
                    'projects' => Project::where('filiere', 'developpement_digital')->count(),
                ],
                'design_digital' => [
                    'stagiaires' => User::where('role', 'stagiaire')->where('filiere', 'design_digital')->count(),
                    'formateurs' => User::where('role', 'formateur')->where('filiere', 'design_digital')->count(),
                    'projects' => Project::where('filiere', 'design_digital')->count(),
                ],
                'infrastructure_digital' => [
                    'stagiaires' => User::where('role', 'stagiaire')->where('filiere', 'infrastructure_digital')->count(),
                    'formateurs' => User::where('role', 'formateur')->where('filiere', 'infrastructure_digital')->count(),
                    'projects' => Project::where('filiere', 'infrastructure_digital')->count(),
                ],
            ],
        ]);
    }
    public function history()
{
    $projects = \App\Models\Project::with([
        'user',
        'evaluations.formateur',
        'certificate'
    ])
    ->whereIn('statut', ['valide', 'refuse', 'termine'])
    ->latest()
    ->get();

    return response()->json($projects);
}
}