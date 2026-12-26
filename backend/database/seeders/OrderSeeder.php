<?php

namespace Database\Seeders;

use App\Models\Customer;
use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use App\Services\OrderService;
use Illuminate\Database\Seeder;
use RuntimeException;

class OrderSeeder extends Seeder
{
    public function run(): void
    {
        $targetCount = 500;
        $existingCount = Order::query()->count();

        if ($existingCount >= $targetCount) {
            $this->command->info(
                "Order seeding skipped. Existing orders: {$existingCount}"
            );

            return;
        }

        $customers = Customer::query()
            ->where('is_active', true)
            ->pluck('id');

        $staffIds = User::query()
            ->whereHas('role', function ($query) {
                $query->where('slug', 'staff');
            })
            ->pluck('id');

        $creator = User::query()
            ->whereHas('role', function ($query) {
                $query->where('slug', 'admin');
            })
            ->first();

        $creator ??= User::query()->first();

        if ($customers->isEmpty()) {
            throw new RuntimeException(
                'No active customers available for order seeding.'
            );
        }

        if (!$creator) {
            throw new RuntimeException(
                'No users available for order creation.'
            );
        }

        $orderService = app(OrderService::class);

        $remaining = $targetCount - $existingCount;

        for ($i = 0; $i < $remaining; $i++) {
            $position = $existingCount + $i;

            $status = $this->getTargetStatus($position);

            // Fetch currently active products with available stock.
            $itemCount = fake()->numberBetween(1, 2);

            $products = Product::query()
                ->where('is_active', true)
                ->where('stock_quantity', '>', 0)
                ->inRandomOrder()
                ->limit($itemCount)
                ->get();

            if ($products->isEmpty()) {
                throw new RuntimeException(
                    'No active products with available stock.'
                );
            }

            $items = $products->map(function ($product) {
                return [
                    'product_id' => $product->id,
                    'quantity' => 1,
                ];
            })->values()->all();

            $assignedTo = $staffIds->isNotEmpty()
                && fake()->boolean(85)
                    ? $staffIds->random()
                    : null;

            // Create through the existing business service.
            $order = $orderService->create([
                'customer_id' => $customers->random(),
                'assigned_to' => $assignedTo,
                'order_date' => fake()
                    ->dateTimeBetween('-180 days', 'now')
                    ->format('Y-m-d'),
                'priority' => fake()->randomElement([
                    'low',
                    'normal',
                    'high',
                ]),
                'notes' => fake()->sentence(12),
                'discount_amount' => 0,
                'tax_rate' => fake()->randomElement([
                    0,
                    5,
                    12,
                    18,
                ]),
                'items' => $items,
            ], $creator);

            // Apply valid lifecycle transitions.
            foreach ($this->getStatusTransitions($status, $position) as $nextStatus) {
                $order = $orderService->changeStatus(
                    $order,
                    $nextStatus,
                    $creator,
                    "Seeded status transition to {$nextStatus}."
                );
            }
        }

        $this->command->info(
            "Order seeding completed. Total orders: "
            . Order::query()->count()
        );
    }

    private function getTargetStatus(int $position): string
    {
        return match (true) {
            $position < 60 => 'draft',
            $position < 130 => 'pending',
            $position < 210 => 'confirmed',
            $position < 290 => 'processing',
            $position < 360 => 'ready',
            $position < 450 => 'completed',
            default => 'cancelled',
        };
    }

    private function getStatusTransitions(
        string $status,
        int $position
    ): array {
        return match ($status) {
            'draft' => [],

            'pending' => [
                'pending',
            ],

            'confirmed' => [
                'pending',
                'confirmed',
            ],

            'processing' => [
                'pending',
                'confirmed',
                'processing',
            ],

            'ready' => [
                'pending',
                'confirmed',
                'processing',
                'ready',
            ],

            'completed' => [
                'pending',
                'confirmed',
                'processing',
                'ready',
                'completed',
            ],

            'cancelled' => $position % 2 === 0
                ? ['cancelled']
                : [
                    'pending',
                    'confirmed',
                    'cancelled',
                ],

            default => [],
        };
    }
}
