<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ProjectEvaluation extends Model
{
    use HasFactory;

    protected $fillable = [
        'project_id',
        'formateur_id',
        'note',
        'commentaire',
        'is_completed',
    ];

    /*
    |--------------------------------------------------------------------------
    | Relations
    |--------------------------------------------------------------------------
    */

    // Une évaluation appartient à un projet
    public function project()
    {
        return $this->belongsTo(Project::class);
    }

    // Une évaluation appartient à un formateur
    public function formateur()
    {
        return $this->belongsTo(User::class, 'formateur_id');
    }
}
