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

class OrderCreationTest extends TestCase
{
    use RefreshDatabase;

    public function test_it_creates_an_order_with_correct_financial_calculations(): void
    {
        $customer = $this->createCustomer();
        $product = $this->createProduct(['price' => 100]);

        $user = User::factory()->create();

        $order = app(OrderService::class)->create([
            'customer_id' => $customer->id,
            'order_date' => '2026-12-26',
            'priority' => 'normal',
            'discount_amount' => 10,
            'tax_rate' => 10,
            'items' => [
                [
                    'product_id' => $product->id,
                    'quantity' => 2,
                ],
            ],
        ], $user);

        $this->assertDatabaseHas('orders', [
            'id' => $order->id,
            'customer_id' => $customer->id,
            'created_by' => $user->id,
            'status' => 'draft',
            'subtotal' => '200.00',
            'discount_amount' => '10.00',
            'tax_amount' => '19.00',
            'total' => '209.00',
        ]);

        $this->assertDatabaseHas('order_items', [
            'order_id' => $order->id,
            'product_id' => $product->id,
            'product_name' => $product->name,
            'product_sku' => $product->sku,
            'quantity' => 2,
            'unit_price' => '100.00',
            'line_total' => '200.00',
        ]);

        $this->assertDatabaseHas('order_status_histories', [
            'order_id' => $order->id,
            'previous_status' => null,
            'new_status' => 'draft',
            'changed_by' => $user->id,
        ]);

        $this->assertDatabaseHas('order_activities', [
            'order_id' => $order->id,
            'user_id' => $user->id,
            'action' => 'order.created',
        ]);
    }

    public function test_it_creates_order_with_multiple_products(): void
    {
        $customer = $this->createCustomer();

        $firstProduct = $this->createProduct(['price' => 100]);
        $secondProduct = $this->createProduct(['price' => 50]);

        $user = User::factory()->create();

        $order = app(OrderService::class)->create([
            'customer_id' => $customer->id,
            'order_date' => '2026-12-26',
            'priority' => 'high',
            'items' => [
                [
                    'product_id' => $firstProduct->id,
                    'quantity' => 2,
                ],
                [
                    'product_id' => $secondProduct->id,
                    'quantity' => 3,
                ],
            ],
        ], $user);

        $this->assertSame('350.00', $order->subtotal);
        $this->assertSame('350.00', $order->total);

        $this->assertCount(2, $order->items);
    }

    public function test_it_rejects_an_inactive_customer(): void
    {
        $customer = $this->createCustomer(['is_active' => false]);
        $product = $this->createProduct();

        $user = User::factory()->create();

        try {
            app(OrderService::class)->create([
                'customer_id' => $customer->id,
                'order_date' => '2026-12-26',
                'priority' => 'normal',
                'items' => [
                    [
                        'product_id' => $product->id,
                        'quantity' => 1,
                    ],
                ],
            ], $user);

            $this->fail('Expected validation exception was not thrown.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey(
                'customer_id',
                $exception->errors()
            );
        }

        $this->assertDatabaseCount('orders', 0);
    }

    public function test_it_rejects_an_inactive_product(): void
    {
        $customer = $this->createCustomer();

        $product = $this->createProduct([
            'is_active' => false,
        ]);

        $user = User::factory()->create();

        try {
            app(OrderService::class)->create([
                'customer_id' => $customer->id,
                'order_date' => '2026-12-26',
                'priority' => 'normal',
                'items' => [
                    [
                        'product_id' => $product->id,
                        'quantity' => 1,
                    ],
                ],
            ], $user);

            $this->fail('Expected validation exception was not thrown.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey(
                'items',
                $exception->errors()
            );
        }

        $this->assertDatabaseCount('orders', 0);
    }

    public function test_it_rejects_discount_greater_than_subtotal(): void
    {
        $customer = $this->createCustomer();
        $product = $this->createProduct(['price' => 100]);

        $user = User::factory()->create();

        try {
            app(OrderService::class)->create([
                'customer_id' => $customer->id,
                'order_date' => '2026-12-26',
                'priority' => 'normal',
                'discount_amount' => 150,
                'items' => [
                    [
                        'product_id' => $product->id,
                        'quantity' => 1,
                    ],
                ],
            ], $user);

            $this->fail('Expected validation exception was not thrown.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey(
                'discount_amount',
                $exception->errors()
            );
        }

        $this->assertDatabaseCount('orders', 0);
    }

    public function test_it_does_not_change_inventory_when_creating_a_draft_order(): void
    {
        $customer = $this->createCustomer();

        $product = $this->createProduct([
            'stock_quantity' => 20,
        ]);

        $user = User::factory()->create();

        app(OrderService::class)->create([
            'customer_id' => $customer->id,
            'order_date' => '2026-12-26',
            'priority' => 'normal',
            'items' => [
                [
                    'product_id' => $product->id,
                    'quantity' => 5,
                ],
            ],
        ], $user);

        $this->assertDatabaseHas('products', [
            'id' => $product->id,
            'stock_quantity' => 20,
        ]);
    }

    private function createCustomer(array $overrides = []): Customer
    {
        return Customer::create(array_merge([
            'name' => 'Test Customer',
            'email' => fake()->unique()->safeEmail(),
            'phone' => '9876543210',
            'is_active' => true,
        ], $overrides));
    }

    private function createProduct(array $overrides = []): Product
    {
        return Product::create(array_merge([
            'name' => 'Test Product',
            'sku' => 'SKU-' . fake()->unique()->numerify('#####'),
            'description' => 'Test product description',
            'price' => 100,
            'stock_quantity' => 20,
            'is_active' => true,
        ], $overrides));
    }
}
