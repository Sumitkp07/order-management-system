<?php

namespace Database\Seeders;

use App\Models\Product;
use Illuminate\Database\Seeder;

class ProductSeeder extends Seeder
{
    public function run(): void
    {
        for ($i = 1; $i <= 50; $i++) {
            $sku = sprintf('OMS-SKU-%03d', $i);

            $attributes = Product::factory()
                ->make(['sku' => $sku])
                ->getAttributes();

            Product::firstOrCreate(
                ['sku' => $sku],
                $attributes
            );
        }
    }
}
