<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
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

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        DB::statement("
            ALTER TABLE projects 
            MODIFY statut ENUM(
                'en_attente',
                'valide',
                'refuse'
            ) NOT NULL DEFAULT 'en_attente'
        ");
    }
};