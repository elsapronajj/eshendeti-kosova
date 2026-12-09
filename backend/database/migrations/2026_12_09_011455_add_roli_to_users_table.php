<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->enum('roli', ['pacient', 'mjek', 'administrator'])->default('pacient')->after('password');
            $table->foreignId('mjek_id')->nullable()->after('roli')->constrained('mjeket')->nullOnDelete();
            $table->foreignId('pacient_id')->nullable()->after('mjek_id')->constrained('pacientet')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropConstrainedForeignId('pacient_id');
            $table->dropConstrainedForeignId('mjek_id');
            $table->dropColumn('roli');
        });
    }
};