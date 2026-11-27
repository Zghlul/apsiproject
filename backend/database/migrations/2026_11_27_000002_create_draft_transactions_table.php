<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * D3 — Tabel Transaksi Sementara (SRS 4.2)
     */
    public function up(): void
    {
        Schema::create('draft_transactions', function (Blueprint $table) {
            $table->id();
            $table->unsignedInteger('total')->default(0);
            $table->timestamps();
        });

        Schema::create('draft_transaction_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('draft_transaction_id')->constrained()->cascadeOnDelete();
            $table->foreignId('product_id')->constrained('products');
            $table->unsignedInteger('unit_price');
            $table->unsignedInteger('qty');
            $table->unsignedInteger('subtotal');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('draft_transaction_items');
        Schema::dropIfExists('draft_transactions');
    }
};
