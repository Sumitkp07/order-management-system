<?php

namespace Tests\Feature\Customer;

use App\Models\Customer;
use App\Models\Order;
use App\Models\Permission;
use App\Models\Product;
use App\Models\Role;
use App\Models\User;
use App\Services\OrderService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class CustomerDetailTest extends TestCase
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

        $permission = new Permission();
        $permission->name = 'View Customers';
        $permission->slug = 'customers.view';
        $permission->save();

        $role->permissions()->attach($permission->id);

        $this->admin = User::factory()->create([
            'role_id' => $role->id,
        ]);

        Sanctum::actingAs($this->admin);
    }

    public function test_unauthenticated_user_cannot_view_customer_details(): void
    {
        $customer = $this->createCustomer();

        $this->app['auth']->forgetGuards();

        $this->getJson("/api/customers/{$customer->id}")
            ->assertUnauthorized();
    }

    public function test_admin_can_view_customer_details_and_statistics(): void
    {
        $customer = $this->createCustomer();

        $statuses = [
            'draft',
            'pending',
            'completed',
            'cancelled',
        ];

        foreach ($statuses as $status) {
            $order = $this->createOrder($customer);

            // Direct status update is only for preparing test data.
            $order->update(['status' => $status]);
        }

        $expectedTotalValue = number_format(
            (float) $customer->orders()->sum('total'),
            2,
            '.',
            ''
        );

        $this->getJson("/api/customers/{$customer->id}")
            ->assertOk()
            ->assertJsonPath('data.id', $customer->id)
            ->assertJsonPath('data.name', $customer->name)
            ->assertJsonPath('data.statistics.total_orders', 4)
            ->assertJsonPath('data.statistics.pending_orders', 1)
            ->assertJsonPath('data.statistics.completed_orders', 1)
            ->assertJsonPath('data.statistics.cancelled_orders', 1)
            ->assertJsonPath(
                'data.statistics.total_order_value',
                $expectedTotalValue
            )
            ->assertJsonStructure([
                'success',
                'message',
                'data' => [
                    'id',
                    'name',
                    'email',
                    'statistics' => [
                        'total_orders',
                        'pending_orders',
                        'completed_orders',
                        'cancelled_orders',
                        'total_order_value',
                    ],
                    'recent_orders' => [
                        '*' => [
                            'id',
                            'order_number',
                            'order_date',
                            'status',
                            'priority',
                            'total',
                            'assigned_user',
                        ],
                    ],
                ],
            ]);
    }

    public function test_customer_detail_returns_only_five_recent_orders(): void
    {
        $customer = $this->createCustomer();

        $orders = [];

        for ($i = 1; $i <= 6; $i++) {
            $orders[] = $this->createOrder(
                $customer,
                now()->subDays($i)->toDateString()
            );
        }

        $response = $this->getJson("/api/customers/{$customer->id}");

        $response
            ->assertOk()
            ->assertJsonCount(5, 'data.recent_orders');

        // Newest order should appear first.
        $response->assertJsonPath(
            'data.recent_orders.0.id',
            $orders[0]->id
        );

        // Oldest of the six should not appear.
        $response->assertJsonMissing([
            'id' => $orders[5]->id,
        ]);
    }

    public function test_user_without_customer_view_permission_is_forbidden(): void
    {
        $customer = $this->createCustomer();

        $role = new Role();
        $role->name = 'Restricted';
        $role->slug = 'restricted';
        $role->save();

        $user = User::factory()->create([
            'role_id' => $role->id,
        ]);

        Sanctum::actingAs($user);

        $this->getJson("/api/customers/{$customer->id}")
            ->assertForbidden();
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

    private function createOrder(
        Customer $customer,
        ?string $orderDate = null
    ): Order {
        $product = Product::create([
            'name' => fake()->words(2, true),
            'sku' => fake()->unique()->bothify('SKU-#####'),
            'price' => 100,
            'stock_quantity' => 100,
            'is_active' => true,
        ]);

        return app(OrderService::class)->create([
            'customer_id' => $customer->id,
            'order_date' => $orderDate ?? now()->toDateString(),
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
