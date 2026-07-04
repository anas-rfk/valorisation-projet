<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::statement("
            ALTER TABLE projects 
            MODIFY statut ENUM(
                'en_attente',
                'en_attente_affectation',
                'en_evaluation',
                'generation_certificat',
                'termine',
                'valide',
                'refuse'
            ) NOT NULL DEFAULT 'en_attente_affectation'
        ");
    }

    public function down(): void
    {
        DB::statement("
            ALTER TABLE projects 
            MODIFY statut ENUM(
                'en_attente',
                'en_evaluation',
                'valide',
                'refuse'
            ) NOT NULL DEFAULT 'en_evaluation'
        ");
    }
};