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
        Schema::create('projects', function (Blueprint $table) {
            $table->id();
            $table->string('titre'); // titre du projet
            $table->text('description'); // description du projet
            $table->string('outils')->nullable(); // outils utilisés
            $table->enum('type', ['individuel', 'groupe']); // type de projet
            $table->text('participants')->nullable(); // participants si groupe
            $table->enum('statut', ['en_attente', 'valide', 'refuse'])->default('en_attente');
            $table->foreignId('user_id')->constrained('users')->onDelete('cascade');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('projects');
    }
};
