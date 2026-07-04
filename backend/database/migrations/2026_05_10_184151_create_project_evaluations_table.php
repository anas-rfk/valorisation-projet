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
        Schema::create('project_evaluations', function (Blueprint $table) {

            $table->id();

            // projet évalué
            $table->foreignId('project_id')
                  ->constrained('projects')
                  ->onDelete('cascade');

            // formateur évaluateur
            $table->foreignId('formateur_id')
                  ->constrained('users')
                  ->onDelete('cascade');

            // note sur 20
            $table->float('note')->nullable();

            // commentaire du formateur
            $table->text('commentaire')->nullable();

            // état de l’évaluation
            $table->boolean('is_completed')->default(false);

            $table->timestamps();

        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('project_evaluations');
    }
};