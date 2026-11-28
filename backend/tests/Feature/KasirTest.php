<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class KasirTest extends TestCase
{
    use RefreshDatabase;

    public function test_pembayaran_kurang_tidak_menulis_d2_dan_d3_tetap_ada(): void
    {
        $this->seed();
        $this->postJson('/api/transaksi/item', ['productId' => 1, 'qty' => 2])->assertOk();

        $this->postJson('/api/transaksi/bayar', ['amountPaid' => 1000])->assertStatus(422);

        $this->assertDatabaseCount('transactions', 0);
        $this->assertDatabaseCount('draft_transaction_items', 1);
    }

    public function test_pembayaran_berhasil_menulis_d2_dan_mengosongkan_d3(): void
    {
        $this->seed();
        $this->postJson('/api/transaksi/item', ['productId' => 1, 'qty' => 2])->assertOk();

        $response = $this->postJson('/api/transaksi/bayar', ['amountPaid' => 50000]);
        $response->assertCreated()
            ->assertJsonPath('code', 'TRX-001')
            ->assertJsonPath('total', 37000)
            ->assertJsonPath('change', 13000);

        $this->assertDatabaseCount('transactions', 1);
        $this->assertDatabaseCount('transaction_details', 1);
        $this->assertDatabaseCount('draft_transaction_items', 0);

        $this->getJson('/api/rekap')->assertOk()->assertJsonPath('recap.0.qty', 2);
        $this->getJson('/api/riwayat')->assertOk()->assertJsonPath('summary.totalIncome', 37000);
    }

    public function test_produk_pernah_terjual_dinonaktifkan_bukan_dihapus(): void
    {
        $this->seed();
        $this->postJson('/api/transaksi/item', ['productId' => 1, 'qty' => 1])->assertOk();
        $this->postJson('/api/transaksi/bayar', ['amountPaid' => 18500])->assertCreated();

        $this->deleteJson('/api/produk/1')->assertOk()->assertJsonPath('deleted', false);

        $this->assertDatabaseHas('products', ['id' => 1, 'is_active' => 0]);
        $this->postJson('/api/transaksi/item', ['productId' => 1, 'qty' => 1])->assertStatus(422);
    }

    public function test_periode_akhir_sebelum_awal_ditolak(): void
    {
        $this->getJson('/api/rekap?startDate=2026-11-10&endDate=2026-11-01')->assertStatus(422);
        $this->getJson('/api/riwayat?startDate=2026-11-10&endDate=2026-11-01')->assertStatus(422);
    }

    public function test_stok_berkurang_setelah_pembayaran_berhasil(): void
    {
        $this->seed();
        $this->postJson('/api/transaksi/item', ['productId' => 1, 'qty' => 2])->assertOk();
        $this->postJson('/api/transaksi/bayar', ['amountPaid' => 50000])->assertCreated();

        $this->assertDatabaseHas('products', ['id' => 1, 'stock' => 22]);
    }

    public function test_stok_tidak_cukup_ditolak_saat_menambah_item(): void
    {
        $this->seed();
        $this->postJson('/api/transaksi/item', ['productId' => 1, 'qty' => 25])
            ->assertStatus(422)
            ->assertJsonPath('errors.qty.0', 'Stok Minyak Goreng 1L hanya tersisa 24.');

        $this->assertDatabaseCount('draft_transaction_items', 0);
    }
}
