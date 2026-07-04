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

            // filière du projet
            $table->enum('filiere', [
                'intelligence_artificielle',
                'developpement_digital',
                'design_digital',
                'infrastructure_digital'
            ])->nullable()->after('type');

            // moyenne finale des notes
            $table->float('moyenne')->nullable()->after('statut');

        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('projects', function (Blueprint $table) {

            $table->dropColumn('filiere');
            $table->dropColumn('moyenne');

        });
    }
};