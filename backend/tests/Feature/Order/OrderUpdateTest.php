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

class OrderUpdateTest extends TestCase
{
    use RefreshDatabase;

    public function test_it_updates_order_details_and_financial_values(): void
    {
        [$order, $user, $product] = $this->createDraftOrder();

        $updatedOrder = app(OrderService::class)->update($order, [
            'priority' => 'high',
            'discount_amount' => 20,
            'tax_rate' => 10,
        ], $user);

        $this->assertSame('high', $updatedOrder->priority);
        $this->assertSame('100.00', $updatedOrder->subtotal);
        $this->assertSame('20.00', $updatedOrder->discount_amount);
        $this->assertSame('8.00', $updatedOrder->tax_amount);
        $this->assertSame('88.00', $updatedOrder->total);

        $this->assertDatabaseHas('orders', [
            'id' => $order->id,
            'priority' => 'high',
            'total' => '88.00',
        ]);
    }

    public function test_it_replaces_existing_order_items(): void
    {

        [$order, $user] = $this->createDraftOrder();

        $oldProductId = $order->items->first()->product_id;

        $newProduct = $this->createProduct([
            'name' => 'Updated Product',
            'price' => 50,
        ]);

        $updatedOrder = app(OrderService::class)->update($order, [
            'items' => [
                [
                    'product_id' => $newProduct->id,
                    'quantity' => 3,
                ],
            ],
        ], $user);

        $this->assertCount(1, $updatedOrder->items);

        $this->assertSame(
            $newProduct->id,
            $updatedOrder->items->first()->product_id
        );

        $this->assertSame('150.00', $updatedOrder->subtotal);
        $this->assertSame('150.00', $updatedOrder->total);

        $this->assertDatabaseMissing('order_items', [
            'order_id' => $order->id,
            'product_id' => $oldProductId,
        ]);
    }

    public function test_it_preserves_existing_items_when_only_notes_are_updated(): void
    {
        [$order, $user] = $this->createDraftOrder();

        $originalItemCount = $order->items()->count();
        $originalTotal = $order->total;

        $updatedOrder = app(OrderService::class)->update($order, [
            'notes' => 'Please deliver carefully.',
        ], $user);

        $this->assertSame(
            'Please deliver carefully.',
            $updatedOrder->notes
        );

        $this->assertCount($originalItemCount, $updatedOrder->items);
        $this->assertSame($originalTotal, $updatedOrder->total);
    }

    public function test_it_rejects_an_inactive_customer(): void
    {
        [$order, $user] = $this->createDraftOrder();

        $inactiveCustomer = $this->createCustomer([
            'is_active' => false,
        ]);

        try {
            app(OrderService::class)->update($order, [
                'customer_id' => $inactiveCustomer->id,
            ], $user);

            $this->fail('Expected validation exception was not thrown.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey(
                'customer_id',
                $exception->errors()
            );
        }

        $this->assertDatabaseHas('orders', [
            'id' => $order->id,
            'customer_id' => $order->customer_id,
        ]);
    }

    public function test_it_rejects_an_inactive_product(): void
    {
        [$order, $user] = $this->createDraftOrder();

        $inactiveProduct = $this->createProduct([
            'is_active' => false,
        ]);

        try {
            app(OrderService::class)->update($order, [
                'items' => [
                    [
                        'product_id' => $inactiveProduct->id,
                        'quantity' => 2,
                    ],
                ],
            ], $user);

            $this->fail('Expected validation exception was not thrown.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey('items', $exception->errors());
        }

        $this->assertDatabaseHas('order_items', [
            'order_id' => $order->id,
            'product_id' => $order->items()->first()->product_id,
        ]);
    }

    public function test_it_rejects_discount_greater_than_updated_subtotal(): void
    {
        [$order, $user] = $this->createDraftOrder();

        try {
            app(OrderService::class)->update($order, [
                'discount_amount' => 500,
            ], $user);

            $this->fail('Expected validation exception was not thrown.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey(
                'discount_amount',
                $exception->errors()
            );
        }

        $this->assertDatabaseHas('orders', [
            'id' => $order->id,
            'total' => $order->total,
        ]);
    }

    public function test_it_rejects_updates_to_confirmed_orders(): void
    {
        [$order, $user] = $this->createDraftOrder();

        $order->update([
            'status' => 'confirmed',
        ]);

        try {
            app(OrderService::class)->update($order, [
                'notes' => 'This update should fail.',
            ], $user);

            $this->fail('Expected validation exception was not thrown.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey('order', $exception->errors());
        }

        $this->assertDatabaseMissing('orders', [
            'id' => $order->id,
            'notes' => 'This update should fail.',
        ]);
    }

    public function test_it_records_order_update_activity(): void
    {
        [$order, $user] = $this->createDraftOrder();

        app(OrderService::class)->update($order, [
            'notes' => 'Updated order notes.',
        ], $user);

        $this->assertDatabaseHas('order_activities', [
            'order_id' => $order->id,
            'user_id' => $user->id,
            'action' => 'order.updated',
        ]);
    }

    public function test_failed_update_does_not_create_partial_changes(): void
    {
        [$order, $user] = $this->createDraftOrder();

        $originalNotes = $order->notes;
        $originalTotal = $order->total;
        $originalItemCount = $order->items()->count();

        try {
            app(OrderService::class)->update($order, [
                'notes' => 'This should not be saved.',
                'discount_amount' => 500,
            ], $user);

            $this->fail('Expected validation exception was not thrown.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey(
                'discount_amount',
                $exception->errors()
            );
        }

        $order->refresh();

        $this->assertSame($originalNotes, $order->notes);
        $this->assertSame($originalTotal, $order->total);
        $this->assertSame(
            $originalItemCount,
            $order->items()->count()
        );
    }

    public function test_it_records_assignment_change_activity(): void
    {
        [$order, $user] = $this->createDraftOrder();

        $assignee = User::factory()->create();

        app(OrderService::class)->update($order, [
            'assigned_to' => $assignee->id,
        ], $user);

        $activity = $order->activities()
            ->where('action', 'order.assigned')
            ->first();

        $this->assertNotNull($activity);

        $this->assertSame(
            $user->id,
            $activity->user_id
        );

        $this->assertSame(
            null,
            $activity->properties['old_assigned_to']
        );

        $this->assertSame(
            $assignee->id,
            $activity->properties['new_assigned_to']
        );

        $this->assertDatabaseHas('orders', [
            'id' => $order->id,
            'assigned_to' => $assignee->id,
        ]);
    }

    public function test_it_does_not_record_assignment_activity_when_assignee_is_unchanged(): void
    {
        [$order, $user] = $this->createDraftOrder();

        $assignee = User::factory()->create();

        // First assignment.
        app(OrderService::class)->update($order, [
            'assigned_to' => $assignee->id,
        ], $user);

        // Same assignee again.
        app(OrderService::class)->update($order->fresh(), [
            'assigned_to' => $assignee->id,
        ], $user);

        $this->assertSame(
            1,
            $order->activities()
                ->where('action', 'order.assigned')
                ->count()
        );
    }

    public function test_failed_update_does_not_record_assignment_activity(): void
    {
        [$order, $user] = $this->createDraftOrder();

        $assignee = User::factory()->create();

        try {
            app(OrderService::class)->update($order, [
                'assigned_to' => $assignee->id,
                'discount_amount' => 500,
            ], $user);

            $this->fail('Expected validation exception was not thrown.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey(
                'discount_amount',
                $exception->errors()
            );
        }

        $order->refresh();

        $this->assertNull($order->assigned_to);

        $this->assertDatabaseMissing('order_activities', [
            'order_id' => $order->id,
            'action' => 'order.assigned',
        ]);
    }

    private function createDraftOrder(): array
    {
        $customer = $this->createCustomer();
        $product = $this->createProduct(['price' => 100]);
        $user = User::factory()->create();

        $order = app(OrderService::class)->create([
            'customer_id' => $customer->id,
            'order_date' => '2026-12-26',
            'priority' => 'normal',
            'notes' => 'Original notes.',
            'items' => [
                [
                    'product_id' => $product->id,
                    'quantity' => 1,
                ],
            ],
        ], $user);

        return [$order, $user, $product];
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
