<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /** Stok tersedia per produk: dikurangi saat pembayaran tunai selesai. */
    public function up(): void
    {
        Schema::table('products', function (Blueprint $table) {
            $table->unsignedInteger('stock')->default(0)->after('price');
        });

        // Produk yang sudah ada sebelum migrasi diberi stok awal agar tetap bisa
        // dijual; pengelola bisa mengubahnya lewat form Kelola Produk.
        DB::table('products')->update(['stock' => 50]);
    }

    public function down(): void
    {
        Schema::table('products', function (Blueprint $table) {
            $table->dropColumn('stock');
        });
    }
};
