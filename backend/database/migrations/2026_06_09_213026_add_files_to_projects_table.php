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
                $table->string('project_zip_path')->nullable()->after('participants');
                $table->string('demo_video_path')->nullable()->after('project_zip_path');
            });
        }

        public function down(): void
        {
            Schema::table('projects', function (Blueprint $table) {
                $table->dropColumn(['project_zip_path', 'demo_video_path']);
            });
        }
};
