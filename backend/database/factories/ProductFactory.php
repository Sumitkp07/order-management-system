<?php

namespace Database\Factories;

use App\Models\Product;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Product>
 */
class ProductFactory extends Factory
{
    protected $model = Product::class;

    public function definition(): array
    {
        $name = fake()->unique()->words(3, true);

        return [
            'name' => Str::title($name),
            'sku' => 'SKU-' . strtoupper(fake()->unique()->bothify('????-####')),
            'description' => fake()->sentence(12),
            'price' => fake()->randomFloat(2, 100, 50000),
            'stock_quantity' => fake()->numberBetween(50, 500),
            'is_active' => fake()->boolean(90),
        ];
    }
}