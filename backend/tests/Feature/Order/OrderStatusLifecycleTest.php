<?php

namespace Tests\Feature\Order;

use App\Models\Customer;
use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use App\Services\OrderService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Validation\ValidationException;
use Tests\TestCase;

class OrderStatusLifecycleTest extends TestCase
{
    use RefreshDatabase;

    public function test_it_deducts_inventory_when_order_is_confirmed(): void
    {
        $user = User::factory()->create();
        $product = $this->createProduct(stock: 10);

        $order = $this->createOrder($user, $product, quantity: 3);

        $service = app(OrderService::class);

        $service->changeStatus($order, 'pending', $user);
        $updatedOrder = $service->changeStatus($order, 'confirmed', $user);

        $this->assertSame('confirmed', $updatedOrder->status);
        $this->assertDatabaseHas('products', [
            'id' => $product->id,
            'stock_quantity' => 7,
        ]);

        $this->assertNotNull($updatedOrder->inventory_deducted_at);
    }

    public function test_it_rejects_invalid_status_transition(): void
    {
        $user = User::factory()->create();
        $product = $this->createProduct(stock: 10);

        $order = $this->createOrder($user, $product, quantity: 3);

        try {
            app(OrderService::class)->changeStatus(
                $order,
                'confirmed',
                $user
            );

            $this->fail('Expected a validation exception.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey('status', $exception->errors());
        }

        $this->assertDatabaseHas('orders', [
            'id' => $order->id,
            'status' => 'draft',
        ]);

        $this->assertDatabaseHas('products', [
            'id' => $product->id,
            'stock_quantity' => 10,
        ]);
    }

    public function test_it_rejects_confirmation_when_stock_is_insufficient(): void
    {
        $user = User::factory()->create();
        $product = $this->createProduct(stock: 1);

        $order = $this->createOrder($user, $product, quantity: 2);

        $service = app(OrderService::class);

        $service->changeStatus($order, 'pending', $user);

        try {
            $service->changeStatus($order, 'confirmed', $user);

            $this->fail('Expected a validation exception.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey('inventory', $exception->errors());
        }

        $this->assertDatabaseHas('orders', [
            'id' => $order->id,
            'status' => 'pending',
        ]);

        $this->assertDatabaseHas('products', [
            'id' => $product->id,
            'stock_quantity' => 1,
        ]);
    }

    public function test_it_restores_inventory_when_confirmed_order_is_cancelled(): void
    {
        $user = User::factory()->create();
        $product = $this->createProduct(stock: 10);

        $order = $this->createOrder($user, $product, quantity: 3);

        $service = app(OrderService::class);

        $service->changeStatus($order, 'pending', $user);
        $service->changeStatus($order, 'confirmed', $user);

        $service->changeStatus($order, 'cancelled', $user);

        $this->assertDatabaseHas('products', [
            'id' => $product->id,
            'stock_quantity' => 10,
        ]);

        $cancelledOrder = $order->fresh();

        $this->assertSame('cancelled', $cancelledOrder->status);
        $this->assertNotNull($cancelledOrder->inventory_deducted_at);
        $this->assertNotNull($cancelledOrder->inventory_restored_at);
    }

    public function test_it_does_not_restore_inventory_when_pending_order_is_cancelled(): void
    {
        $user = User::factory()->create();
        $product = $this->createProduct(stock: 10);

        $order = $this->createOrder($user, $product, quantity: 3);

        $service = app(OrderService::class);

        $service->changeStatus($order, 'pending', $user);
        $service->changeStatus($order, 'cancelled', $user);

        $this->assertDatabaseHas('products', [
            'id' => $product->id,
            'stock_quantity' => 10,
        ]);

        $cancelledOrder = $order->fresh();

        $this->assertNull($cancelledOrder->inventory_deducted_at);
        $this->assertNull($cancelledOrder->inventory_restored_at);
    }

    public function test_inventory_is_deducted_only_once_during_complete_lifecycle(): void
    {
        $user = User::factory()->create();
        $product = $this->createProduct(stock: 10);

        $order = $this->createOrder($user, $product, quantity: 3);

        $service = app(OrderService::class);

        $service->changeStatus($order, 'pending', $user);
        $service->changeStatus($order, 'confirmed', $user);

        $service->changeStatus($order, 'processing', $user);
        $service->changeStatus($order, 'ready', $user);
        $service->changeStatus($order, 'completed', $user);

        $this->assertDatabaseHas('products', [
            'id' => $product->id,
            'stock_quantity' => 7,
        ]);

        $this->assertDatabaseHas('orders', [
            'id' => $order->id,
            'status' => 'completed',
        ]);
    }

    public function test_completed_and_cancelled_orders_are_terminal_states(): void
    {
        $user = User::factory()->create();
        $product = $this->createProduct(stock: 20);

        $service = app(OrderService::class);

        // Complete the first order.
        $completedOrder = $this->createOrder($user, $product, quantity: 2);

        $service->changeStatus($completedOrder, 'pending', $user);
        $service->changeStatus($completedOrder, 'confirmed', $user);
        $service->changeStatus($completedOrder, 'processing', $user);
        $service->changeStatus($completedOrder, 'ready', $user);
        $service->changeStatus($completedOrder, 'completed', $user);

        try {
            $service->changeStatus($completedOrder, 'cancelled', $user);

            $this->fail('Completed orders should not allow further transitions.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey('status', $exception->errors());
        }

        // Cancel the second order.
        $cancelledOrder = $this->createOrder($user, $product, quantity: 2);

        $service->changeStatus($cancelledOrder, 'pending', $user);
        $service->changeStatus($cancelledOrder, 'cancelled', $user);

        try {
            $service->changeStatus($cancelledOrder, 'pending', $user);

            $this->fail('Cancelled orders should not allow further transitions.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey('status', $exception->errors());
        }
    }

    public function test_it_records_status_history_and_activity(): void
    {
        $user = User::factory()->create();
        $product = $this->createProduct(stock: 10);

        $order = $this->createOrder($user, $product, quantity: 2);

        app(OrderService::class)->changeStatus(
            $order,
            'pending',
            $user,
            'Order submitted for review.'
        );

        $this->assertDatabaseHas('order_status_histories', [
            'order_id' => $order->id,
            'previous_status' => 'draft',
            'new_status' => 'pending',
            'changed_by' => $user->id,
            'remarks' => 'Order submitted for review.',
        ]);

        $this->assertDatabaseHas('order_activities', [
            'order_id' => $order->id,
            'user_id' => $user->id,
            'action' => 'order.status_changed',
        ]);
    }

    private function createOrder(
        User $user,
        Product $product,
        int $quantity
    ): Order {
        $customer = Customer::create([
            'name' => fake()->name(),
            'email' => fake()->unique()->safeEmail(),
            'phone' => fake()->numerify('##########'),
            'is_active' => true,
        ]);

        return app(OrderService::class)->create([
            'customer_id' => $customer->id,
            'order_date' => now()->toDateString(),
            'priority' => 'normal',
            'items' => [
                [
                    'product_id' => $product->id,
                    'quantity' => $quantity,
                ],
            ],
        ], $user);
    }

    private function createProduct(int $stock): Product
    {
        return Product::create([
            'name' => fake()->words(2, true),
            'sku' => fake()->unique()->bothify('SKU-#####'),
            'price' => 100,
            'stock_quantity' => $stock,
            'is_active' => true,
        ]);
    }
}