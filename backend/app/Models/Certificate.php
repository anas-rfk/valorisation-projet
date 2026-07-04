<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Certificate extends Model
{
    use HasFactory; // ✅ pour les factories et cohérence avec les autres modèles

    protected $fillable = [
        'project_id',
        'formateur_name',
        'stagiaire_name',   // pour l’instant on le garde (sera optionnel plus tard)
        'etablissement',
        'contexte',
        'outils',
        'signature_path',
        'certificate_code',
        'pdf_path',
        'statut'
    ];

    // ✅ Relation : chaque certificat appartient à un seul projet
    public function project()
    {
        return $this->belongsTo(Project::class, 'project_id');
    }
}
