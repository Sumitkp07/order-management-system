
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->timestamp('inventory_deducted_at')
                ->nullable()
                ->after('total');

            $table->timestamp('inventory_restored_at')
                ->nullable()
                ->after('inventory_deducted_at');
        });
    }

    public function down(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->dropColumn([
                'inventory_deducted_at',
                'inventory_restored_at',
            ]);
        });
    }
};
