<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    protected $fillable = [
        'full_name',
        'email',
        'phone',
        'role',
        'filiere',
        'password',
        'verification_code',
        'is_verified',
        'is_approved',
        'profile_photo',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected $casts = [
        'email_verified_at' => 'datetime',
    ];

    public function setPasswordAttribute($value)
    {
        if (!empty($value)) {
            if (substr($value, 0, 4) !== '$2y$') {
                $value = bcrypt($value);
            }

            $this->attributes['password'] = $value;
        }
    }

    // Projets déposés par le stagiaire
    public function projects()
    {
        return $this->hasMany(Project::class, 'user_id');
    }

    // Évaluations données par le formateur
    public function evaluations()
    {
        return $this->hasMany(ProjectEvaluation::class, 'formateur_id');
    }

    public function isAdmin()
    {
        return $this->role === 'admin';
    }

    public function isFormateur()
    {
        return $this->role === 'formateur';
    }

    public function isStagiaire()
    {
        return $this->role === 'stagiaire';
    }
}