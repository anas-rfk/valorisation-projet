<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('projects', function (Blueprint $table) {
            // ✅ Champ pour le type de projet : individuel ou groupe
            if (!Schema::hasColumn('projects', 'type')) {
                $table->enum('type', ['individuel', 'groupe'])->default('individuel');
            }

            // ✅ Nouveau champ : participants (pour les noms des collègues du groupe)
            if (!Schema::hasColumn('projects', 'participants')) {
                $table->text('participants')->nullable();
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('projects', function (Blueprint $table) {
            $table->dropColumn(['type', 'participants']);
        });
    }
};
