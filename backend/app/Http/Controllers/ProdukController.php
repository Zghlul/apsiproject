<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\TransactionDetail;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

/** UC-01 — Kelola Data Produk dan Harga (D1). */
class ProdukController extends Controller
{
    public function index()
    {
        return response()->json(Product::orderBy('id')->get()->map(fn (Product $p) => $p->front()));
    }

    public function store(Request $request)
    {
        $data = $this->validateProduct($request);
        $product = Product::create([
            'code' => 'PRD-'.str_pad((string) ((int) Product::max('id') + 1), 3, '0', STR_PAD_LEFT),
            'name' => $data['name'],
            'price' => $data['price'],
            'stock' => $data['stock'] ?? 0,
            'category' => $data['category'] ?? 'Sembako',
            'unit' => $data['unit'] ?? 'Satuan',
            'image_url' => $data['image'] ?? null,
            'is_popular' => $data['isPopular'] ?? false,
        ]);

        return response()->json($product->front(), 201);
    }

    public function update(Request $request, int $product)
    {
        $model = Product::findOrFail($product);
        $data = $this->validateProduct($request, $model->id);
        $model->update([
            'name' => $data['name'],
            'price' => $data['price'],
            'stock' => $data['stock'] ?? $model->stock,
            'category' => $data['category'] ?? $model->category,
            'unit' => $data['unit'] ?? $model->unit,
            'image_url' => array_key_exists('image', $data) ? $data['image'] : $model->image_url,
            'is_popular' => $data['isPopular'] ?? $model->is_popular,
        ]);

        return response()->json($model->front());
    }

    public function destroy(int $product)
    {
        $model = Product::findOrFail($product);

        // 3a UC-01: produk pernah terjual -> nonaktifkan agar D2 tetap utuh.
        if (TransactionDetail::where('product_id', $model->id)->exists()) {
            $model->update(['is_active' => false]);

            return response()->json(['deleted' => false, 'product' => $model->front()]);
        }

        $model->delete();

        return response()->json(['deleted' => true]);
    }

    public function activate(int $product)
    {
        $model = Product::findOrFail($product);
        $model->update(['is_active' => true]);

        return response()->json($model->front());
    }

    private function validateProduct(Request $request, ?int $ignoreId = null): array
    {
        $unique = Rule::unique('products', 'name')->where(fn ($query) => $query->where('is_active', 1));
        if ($ignoreId !== null) {
            $unique->ignore($ignoreId);
        }

        return $request->validate([
            'name' => ['required', 'string', 'max:255', $unique],
            'price' => ['required', 'integer', 'min:1'],
            'stock' => ['sometimes', 'integer', 'min:0'],
            'category' => ['sometimes', 'in:Sembako,Makanan,Minuman,Kebutuhan'],
            'unit' => ['sometimes', 'string', 'max:100'],
            'image' => ['sometimes', 'nullable', 'string', 'max:255'],
            'isPopular' => ['sometimes', 'boolean'],
        ]);
    }
}
