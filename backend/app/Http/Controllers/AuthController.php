<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;
use App\Mail\VerificationCodeMail;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    public function register(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'full_name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users',
            'phone' => 'required|string|max:15',
            'role' => 'required|in:stagiaire,formateur',
            'filiere' => 'required|in:intelligence_artificielle,developpement_digital,design_digital,infrastructure_digital',
            'password' => 'required|string|min:8',
        ]);

        if ($validator->fails()) {
            return response()->json($validator->errors(), 422);
        }

        $code = rand(100000, 999999);

        $user = User::create([
            'full_name' => $request->full_name,
            'email' => $request->email,
            'phone' => $request->phone,
            'role' => $request->role,
            'filiere' => $request->filiere,
            'password' => $request->password,
            'verification_code' => $code,
            'is_verified' => false,
            'is_approved' => false,
        ]);

        Mail::to($user->email)->send(new VerificationCodeMail($code));

        return response()->json([
            'message' => 'Inscription réussie. Un code de vérification vient d’être envoyé à votre email.',
            'user' => $user,
        ], 201);
    }

    public function verifyCode(Request $request)
    {
        $request->validate([
            'email' => 'required|email|exists:users,email',
            'verification_code' => 'required|digits:6',
        ]);

        $user = User::where('email', $request->email)
            ->where('verification_code', $request->verification_code)
            ->first();

        if (!$user) {
            return response()->json(['message' => 'Code de vérification incorrect.'], 422);
        }

        $user->is_verified = true;
        $user->verification_code = null;
        $user->save();

        return response()->json([
            'message' => 'Code vérifié avec succès. Votre compte est maintenant en attente de validation par un administrateur.',
            'user' => $user,
        ]);
    }
    public function resendCode(Request $request)
{
    $request->validate([
        'email' => 'required|email|exists:users,email',
    ]);

    $user = User::where('email', $request->email)->first();

    if ($user->is_verified) {
        return response()->json([
            'message' => 'Ce compte est déjà vérifié.'
        ], 400);
    }

    $code = rand(100000, 999999);

    $user->verification_code = $code;
    $user->save();

    Mail::to($user->email)->send(new VerificationCodeMail($code));

    return response()->json([
        'message' => 'Un nouveau code de vérification a été envoyé à votre email.'
    ]);
}

    public function approveUser($id)
    {
        $user = User::find($id);

        if (!$user) {
            return response()->json(['message' => 'Utilisateur introuvable.'], 404);
        }

        $user->is_approved = true;
        $user->save();

        return response()->json([
            'message' => 'Utilisateur approuvé avec succès.',
            'user' => $user
        ]);
    }

    public function login(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'password' => 'required|string',
        ]);

        $user = User::where('email', $request->email)->first();

        if (!$user || !Hash::check($request->password, $user->password)) {
            return response()->json([
                'message' => 'Email ou mot de passe incorrect.'
            ], 401);
        }

        if (!$user->is_verified) {
            return response()->json([
                'message' => 'Veuillez vérifier votre adresse email avant de vous connecter.'
            ], 403);
        }

        if (!$user->is_approved) {
            return response()->json([
                'message' => 'Votre compte est en attente de validation par un administrateur.'
            ], 403);
        }

        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'message' => 'Connexion réussie',
            'user' => $user,
            'token' => $token
        ]);
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'message' => 'Déconnexion réussie.'
        ]);
    }

    public function forgotPassword(Request $request)
    {
        $request->validate([
            'email' => 'required|email|exists:users,email',
        ]);

        $user = User::where('email', $request->email)->first();

        $resetCode = rand(100000, 999999);
        $user->verification_code = $resetCode;
        $user->save();

        Mail::to($user->email)->send(new VerificationCodeMail($resetCode));

        return response()->json([
            'message' => 'Un code de réinitialisation a été envoyé à votre adresse email.',
            'email' => $user->email,
            'reset_code' => $resetCode
        ]);
    }

    public function resetPassword(Request $request)
    {
        $request->validate([
            'email' => 'required|email|exists:users,email',
            'verification_code' => 'required|digits:6',
            'password' => 'required|string|min:8|confirmed',
        ]);

        $user = User::where('email', $request->email)
            ->where('verification_code', $request->verification_code)
            ->first();

        if (!$user) {
            return response()->json(['message' => 'Code de vérification invalide.'], 422);
        }

        $user->password = $request->password;
        $user->verification_code = null;
        $user->save();

        return response()->json([
            'message' => 'Mot de passe réinitialisé avec succès. Vous pouvez maintenant vous connecter.'
        ]);
    }

    public function uploadProfilePhoto(Request $request)
{
    $request->validate([
        'photo' => 'required|image|mimes:jpeg,png,jpg|max:2048',
    ]);

    $user = $request->user();

    if (!$user) {
        return response()->json([
            'message' => 'Utilisateur non authentifié'
        ], 401);
    }

    // delete old photo
    if ($user->profile_photo) {
        $oldPath = public_path('storage/profile_photos/' . $user->profile_photo);
        if (file_exists($oldPath)) {
            unlink($oldPath);
        }
    }

    $file = $request->file('photo');
    $fileName = time() . '_' . uniqid() . '.' . $file->extension();

    $file->move(public_path('storage/profile_photos'), $fileName);

    $user->profile_photo = $fileName;
    $user->save();

    return response()->json([
        'message' => 'Photo mise à jour avec succès',
        'user' => $user,   // 🔥 IMPORTANT
        'photo_url' => url('storage/profile_photos/' . $fileName)
    ]);
}
    public function updateProfile(Request $request)
    {
        $user = $request->user();

        $request->validate([
            'full_name' => 'sometimes|required|string|max:255',
            'phone' => 'sometimes|required|string|max:15|unique:users,phone,' . $user->id,
            'filiere' => 'sometimes|required|in:intelligence_artificielle,developpement_digital,design_digital,infrastructure_digital',
        ]);

        $user->update($request->only([
            'full_name',
            'phone',
            'filiere',
        ]));

        return response()->json([
            'message' => 'Profil mis à jour avec succès.',
            'user' => $user->fresh()
        ]);
    }

    public function updatePassword(Request $request)
    {
        $user = $request->user();

        $request->validate([
            'current_password' => 'required|string',
            'new_password' => 'required|string|min:8|confirmed',
        ]);

        if (!Hash::check($request->current_password, $user->password)) {
            return response()->json([
                'message' => 'Mot de passe actuel incorrect.'
            ], 422);
        }

        $user->password = $request->new_password;
        $user->save();

        return response()->json([
            'message' => 'Mot de passe mis à jour avec succès.'
        ]);
    }

        public function verifyResetCode(Request $request)
    {
        $request->validate([
            'email' => 'required|email|exists:users,email',
            'verification_code' => 'required|digits:6',
        ]);

        $user = User::where('email', $request->email)
            ->where('verification_code', $request->verification_code)
            ->first();

        if (!$user) {
            return response()->json([
                'message' => 'Code de vérification incorrect.'
            ], 422);
        }

        $user->verification_code = null;
        $user->save();

        $token = $user->createToken('reset_password_token')->plainTextToken;

        return response()->json([
            'message' => 'Code vérifié avec succès. Veuillez définir un nouveau mot de passe.',
            'user' => $user,
            'token' => $token,
            'must_reset_password' => true,
        ]);
    }
    public function forceResetPassword(Request $request)
    {
        $user = $request->user();

        $request->validate([
            'new_password' => 'required|string|min:8|confirmed',
        ]);

        $user->password = $request->new_password;
        $user->save();

        return response()->json([
            'message' => 'Mot de passe modifié avec succès.',
            'user' => $user,
        ]);
    }

}