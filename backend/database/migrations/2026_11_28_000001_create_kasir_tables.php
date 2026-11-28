<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /** D1 Produk, D3 Transaksi Sementara, D2 Transaksi Final (SRS 4.2). */
    public function up(): void
    {
        Schema::create('products', function (Blueprint $table) {
            $table->id();
            $table->string('code')->unique();
            $table->string('name');
            $table->unsignedInteger('price');
            $table->string('category')->default('Sembako');
            $table->string('unit')->default('Satuan');
            $table->string('image_url')->nullable();
            $table->boolean('is_popular')->default(false);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('draft_transactions', function (Blueprint $table) {
            $table->id();
            $table->unsignedInteger('total')->default(0);
            $table->timestamps();
        });

        Schema::create('draft_transaction_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('draft_transaction_id')->constrained()->cascadeOnDelete();
            $table->foreignId('product_id')->constrained('products')->cascadeOnDelete();
            $table->string('product_code');
            $table->string('name');
            $table->unsignedInteger('unit_price');
            $table->unsignedInteger('qty');
            $table->unsignedInteger('subtotal');
            $table->string('image_url')->nullable();
            $table->string('unit')->nullable();
            $table->timestamps();
            $table->unique(['draft_transaction_id', 'product_id']);
        });

        Schema::create('transactions', function (Blueprint $table) {
            $table->id();
            $table->string('transaction_number')->unique();
            $table->timestamp('transacted_at');
            $table->unsignedInteger('total');
            $table->unsignedInteger('amount_received');
            $table->unsignedInteger('change_amount');
            $table->timestamps();
        });

        Schema::create('transaction_details', function (Blueprint $table) {
            $table->id();
            $table->foreignId('transaction_id')->constrained('transactions')->cascadeOnDelete();
            $table->foreignId('product_id')->nullable()->constrained('products')->nullOnDelete();
            $table->string('product_code_snapshot');
            $table->string('product_name_snapshot');
            $table->unsignedInteger('unit_price_snapshot');
            $table->unsignedInteger('qty');
            $table->unsignedInteger('subtotal');
            $table->timestamps();
        });

        // D3 berupa satu daftar belanja aktif untuk satu pengelola warung.
        DB::table('draft_transactions')->insert([
            'id' => 1,
            'total' => 0,
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }

    public function down(): void
    {
        Schema::dropIfExists(['transaction_details', 'transactions', 'draft_transaction_items', 'draft_transactions', 'products']);
    }
};
