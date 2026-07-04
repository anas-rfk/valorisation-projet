<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Project extends Model
{
    use HasFactory;

    protected $fillable = [
        'titre',
        'description',
        'outils',
        'user_id',
        'statut',
        'type',
        'filiere',
        
        'project_zip_path',
        'demo_video_path',
        'moyenne',
    ];

    // Le stagiaire qui a déposé le projet
    public function user()
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    // Le certificat du projet
    public function certificate()
    {
        return $this->hasOne(Certificate::class, 'project_id');
    }

    // Les évaluations des 3 formateurs
    public function evaluations()
    {
        return $this->hasMany(ProjectEvaluation::class, 'project_id');
    }
}