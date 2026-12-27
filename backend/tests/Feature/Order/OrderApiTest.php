<?php

namespace Tests\Feature\Order;

use App\Models\Customer;
use App\Models\Order;
use App\Models\Permission;
use App\Models\Product;
use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Auth;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class OrderApiTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    protected function setUp(): void
    {
        parent::setUp();

        $role = new Role();
        $role->name = 'Administrator';
        $role->slug = 'admin';
        $role->save();

        $permissions = collect([
            'orders.view_all',
            'orders.view_assigned',
            'orders.create',
            'orders.update',
            'orders.delete',
            'orders.assign',
            'orders.change_status',
            'orders.view_activity',
            'orders.view_history',
        ])->map(function ($slug) {
            $permission = new Permission();
            $permission->name = $slug;
            $permission->slug = $slug;
            $permission->save();

            return $permission;
        });

        $role->permissions()->attach($permissions->pluck('id'));

        $this->admin = User::factory()->create([
            'role_id' => $role->id,
        ]);

        Sanctum::actingAs($this->admin);
    }

    public function test_unauthenticated_user_cannot_access_orders(): void
    {
        $this->app['auth']->forgetGuards();

        $this->getJson('/api/orders')
            ->assertUnauthorized();
    }

    public function test_admin_can_create_an_order(): void
    {
        $customer = $this->createCustomer();
        $product = $this->createProduct();

        $response = $this->postJson('/api/orders', [
            'customer_id' => $customer->id,
            'order_date' => now()->toDateString(),
            'priority' => 'normal',
            'items' => [
                [
                    'product_id' => $product->id,
                    'quantity' => 2,
                ],
            ],
        ]);

        $response
            ->assertCreated()
            ->assertJsonPath('data.status', 'draft')
            ->assertJsonPath('data.customer_id', $customer->id)
            ->assertJsonPath('data.items.0.quantity', 2);

        $this->assertDatabaseCount('orders', 1);
    }

    public function test_admin_can_list_orders(): void
    {
        $customer = $this->createCustomer();
        $product = $this->createProduct();

        $order = app(\App\Services\OrderService::class)->create([
            'customer_id' => $customer->id,
            'order_date' => now()->toDateString(),
            'priority' => 'normal',
            'items' => [
                [
                    'product_id' => $product->id,
                    'quantity' => 1,
                ],
            ],
        ], $this->admin);

        $this->getJson('/api/orders')
            ->assertOk()
            ->assertJsonPath('data.0.id', $order->id)
            ->assertJsonPath('data.0.order_number', $order->order_number);
    }

    public function test_admin_can_view_order_details(): void
    {
        $order = $this->createOrder();

        $this->getJson("/api/orders/{$order->id}")
            ->assertOk()
            ->assertJsonPath('data.id', $order->id)
            ->assertJsonPath('data.customer.id', $order->customer_id)
            ->assertJsonStructure([
                'data' => [
                    'items',
                    'customer',
                    'assigned_user',
                ],
            ]);
    }

    public function test_admin_can_update_order_notes(): void
    {
        $order = $this->createOrder();

        $this->putJson("/api/orders/{$order->id}", [
            'notes' => 'Updated through API',
        ])
            ->assertOk()
            ->assertJsonPath('data.notes', 'Updated through API');

        $this->assertDatabaseHas('orders', [
            'id' => $order->id,
            'notes' => 'Updated through API',
        ]);
    }

    public function test_admin_can_change_order_status(): void
    {
        $order = $this->createOrder();

        $this->patchJson("/api/orders/{$order->id}/status", [
            'status' => 'pending',
            'remarks' => 'Submitted for review',
        ])
            ->assertOk()
            ->assertJsonPath('data.status', 'pending');

        $this->assertDatabaseHas('order_status_histories', [
            'order_id' => $order->id,
            'previous_status' => 'draft',
            'new_status' => 'pending',
            'changed_by' => $this->admin->id,
        ]);
    }

    public function test_admin_can_soft_delete_an_order(): void
    {
        $order = $this->createOrder();

        $this->deleteJson("/api/orders/{$order->id}")
            ->assertOk()
            ->assertJson([
                'message' => 'Order deleted successfully.',
            ]);

        $this->assertSoftDeleted('orders', [
            'id' => $order->id,
        ]);

        $this->assertDatabaseHas('order_activities', [
            'order_id' => $order->id,
            'action' => 'order.deleted',
        ]);
    }

    private function createOrder(): Order
    {
        $customer = $this->createCustomer();
        $product = $this->createProduct();

        return app(\App\Services\OrderService::class)->create([
            'customer_id' => $customer->id,
            'order_date' => now()->toDateString(),
            'priority' => 'normal',
            'items' => [
                [
                    'product_id' => $product->id,
                    'quantity' => 2,
                ],
            ],
        ], $this->admin);
    }

    private function createCustomer(): Customer
    {
        return Customer::create([
            'name' => fake()->name(),
            'email' => fake()->unique()->safeEmail(),
            'phone' => fake()->numerify('##########'),
            'is_active' => true,
        ]);
    }

    private function createProduct(): Product
    {
        return Product::create([
            'name' => fake()->words(2, true),
            'sku' => fake()->unique()->bothify('SKU-#####'),
            'price' => 100,
            'stock_quantity' => 20,
            'is_active' => true,
        ]);
    }

    private function createStaffUsers(): array
    {
        $role = new Role();
        $role->name = 'Staff';
        $role->slug = 'staff';
        $role->save();

        $permissions = Permission::whereIn('slug', [
            'orders.view_assigned',
            'orders.change_status',
        ])->pluck('id');

        $role->permissions()->attach($permissions);

        $staffOne = User::factory()->create([
            'role_id' => $role->id,
        ]);

        $staffTwo = User::factory()->create([
            'role_id' => $role->id,
        ]);

        return [$staffOne, $staffTwo];
    }

    public function test_staff_can_only_list_their_assigned_orders(): void
    {
        [$staffOne, $staffTwo] = $this->createStaffUsers();

        $staffOneOrder = $this->createAssignedOrder($staffOne);
        $staffTwoOrder = $this->createAssignedOrder($staffTwo);

        Sanctum::actingAs($staffOne);

        $this->getJson('/api/orders')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $staffOneOrder->id)
            ->assertJsonPath('data.0.assigned_to', $staffOne->id);
    }

    public function test_staff_cannot_view_another_staff_order(): void
    {
        [$staffOne, $staffTwo] = $this->createStaffUsers();

        $staffTwoOrder = $this->createAssignedOrder($staffTwo);

        Sanctum::actingAs($staffOne);

        $this->getJson("/api/orders/{$staffTwoOrder->id}")
            ->assertForbidden();
    }

    public function test_staff_can_change_status_of_their_assigned_order(): void
    {
        [$staffOne] = $this->createStaffUsers();

        $order = $this->createAssignedOrder($staffOne);

        Sanctum::actingAs($staffOne);

        $this->patchJson("/api/orders/{$order->id}/status", [
            'status' => 'pending',
            'remarks' => 'Staff submitted order for review',
        ])
            ->assertOk()
            ->assertJsonPath('data.status', 'pending');

        $this->assertDatabaseHas('order_status_histories', [
            'order_id' => $order->id,
            'previous_status' => 'draft',
            'new_status' => 'pending',
            'changed_by' => $staffOne->id,
        ]);
    }

    public function test_admin_can_search_orders_by_product_name(): void
    {
        $customer = $this->createCustomer();

        $product = Product::create([
            'name' => 'Searchable Laptop',
            'sku' => 'SEARCH-LAPTOP-001',
            'price' => 100,
            'stock_quantity' => 20,
            'is_active' => true,
        ]);

        $order = app(\App\Services\OrderService::class)->create([
            'customer_id' => $customer->id,
            'order_date' => now()->toDateString(),
            'priority' => 'normal',
            'items' => [
                [
                    'product_id' => $product->id,
                    'quantity' => 1,
                ],
            ],
        ], $this->admin);

        $this->getJson('/api/orders?search=Searchable%20Laptop')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $order->id);
    }

    public function test_admin_can_search_orders_by_assigned_employee_name(): void
    {
        [$staffOne] = $this->createStaffUsers();

        $order = $this->createAssignedOrder($staffOne);

        $this->getJson('/api/orders?search=' . urlencode($staffOne->name))
            ->assertOk()
            ->assertJsonFragment([
                'id' => $order->id,
                'assigned_to' => $staffOne->id,
            ]);
    }

    public function test_admin_can_sort_orders_by_total_descending(): void
    {
        $customer = $this->createCustomer();
        $product = $this->createProduct();

        $createOrder = function (int $quantity) use ($customer, $product) {
            return app(\App\Services\OrderService::class)->create([
                'customer_id' => $customer->id,
                'order_date' => now()->toDateString(),
                'priority' => 'normal',
                'items' => [
                    [
                        'product_id' => $product->id,
                        'quantity' => $quantity,
                    ],
                ],
            ], $this->admin);
        };

        $lowerValueOrder = $createOrder(1);
        $higherValueOrder = $createOrder(3);

        $this->getJson('/api/orders?sort_by=total&sort_direction=desc')
            ->assertOk()
            ->assertJsonPath('data.0.id', $higherValueOrder->id)
            ->assertJsonPath('data.1.id', $lowerValueOrder->id);
    }
    private function createAssignedOrder(User $staff): Order
    {
        $customer = $this->createCustomer();
        $product = $this->createProduct();

        return app(\App\Services\OrderService::class)->create([
            'customer_id' => $customer->id,
            'assigned_to' => $staff->id,
            'order_date' => now()->toDateString(),
            'priority' => 'normal',
            'items' => [
                [
                    'product_id' => $product->id,
                    'quantity' => 1,
                ],
            ],
        ], $this->admin);
    }
}