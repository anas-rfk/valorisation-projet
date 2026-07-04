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
        Schema::create('certificates', function (Blueprint $table) {
            $table->id();

            // 🔗 Relation avec projects
            $table->foreignId('project_id')
                  ->constrained('projects')
                  ->onDelete('cascade');

            // 🧾 Infos du certificat
            $table->string('etablissement');            // ex: "CMC Casablanca-Sttat"
            $table->string('formateur_name');           // ex: "M. Goumih"
            $table->text('contexte');                   // contexte du projet
            $table->string('outils');                   // ex: "Laravel, React, MySQL"
            $table->string('signature_path');           // chemin du fichier signature
            $table->string('certificate_code')->unique(); // code unique du certificat
            $table->string('pdf_path')->nullable();      // chemin du PDF généré

            // 🔄 Statut de génération
            $table->enum('statut', ['en_cours_de_generation', 'genere'])
                  ->default('en_cours_de_generation');

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('certificates');
    }
};
