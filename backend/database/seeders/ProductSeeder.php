<?php

namespace Database\Seeders;

use App\Models\Product;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

/** Data awal D1, disalin dari src/data/seed.ts agar tampilan tidak kosong. */
class ProductSeeder extends Seeder
{
    use WithoutModelEvents;

    public function run(): void
    {
        if (Product::count() > 0) {
            return;
        }

        $now = now();
        $rows = [
            ['PRD-001', 'Minyak Goreng 1L', 18500, 24, 'Sembako', 'Pouch 1 Liter', '/images/products/minyak-goreng.jpg', true],
            ['PRD-002', 'Indomie Goreng', 3500, 36, 'Makanan', 'Bungkus 85g', '/images/products/indomie-goreng.jpg', true],
            ['PRD-003', 'Telur Ayam 1kg', 28000, 18, 'Sembako', '1 Kilogram', '/images/products/telur-ayam.jpg', true],
            ['PRD-004', 'Gula Pasir 1kg', 17500, 30, 'Sembako', 'Kemasan 1 Kg', '/images/products/gula-pasir.jpg', false],
            ['PRD-005', 'Kopi Kapal Api 165g', 14000, 20, 'Minuman', 'Pouch 165g', '/images/products/kopi-kapal-api.jpg', true],
            ['PRD-006', 'Beras Ramos 5kg', 72000, 12, 'Sembako', 'Karung 5 Kg', '/images/products/beras-ramos.jpg', true],
            ['PRD-007', 'Teh Celup Sariwangi 25s', 7500, 40, 'Minuman', 'Kotak 25 Kantong', '/images/products/teh-celup.jpg', false],
            ['PRD-008', 'Kecap Manis Bango 210ml', 12000, 24, 'Sembako', 'Pouch 210ml', '/images/products/kecap-manis.jpg', false],
            ['PRD-009', 'Air Mineral 600ml', 3500, 48, 'Minuman', 'Botol 600ml', '/images/products/air-mineral.jpg', true],
            ['PRD-010', 'Sabun Mandi Lifebuoy', 5000, 16, 'Kebutuhan', 'Batang 70g', '/images/products/sabun-mandi.jpg', false],
            ['PRD-011', 'Susu Kental Manis 370g', 12500, 20, 'Minuman', 'Kaleng 370g', '/images/products/susu-kental-manis.jpg', false],
            ['PRD-012', 'Garam Dapur 250g', 3000, 32, 'Sembako', 'Bungkus 250g', '/images/products/garam-dapur.jpg', false],
        ];

        foreach ($rows as [$code, $name, $price, $stock, $category, $unit, $image, $popular]) {
            Product::create([
                'code' => $code,
                'name' => $name,
                'price' => $price,
                'stock' => $stock,
                'category' => $category,
                'unit' => $unit,
                'image_url' => $image,
                'is_popular' => $popular,
                'is_active' => true,
                'created_at' => $now,
                'updated_at' => $now,
            ]);
        }
    }
}
