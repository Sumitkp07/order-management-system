<?php

namespace Tests\Feature\Order;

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

class OrderActivityTest extends TestCase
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
            'orders.add_note',
            'orders.view_activity',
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


    public function test_admin_can_add_order_note(): void
    {
        $order = $this->createOrder();

        $note = 'Customer confirmed the delivery requirements.';

        $response = $this->postJson(
            "/api/orders/{$order->id}/notes",
            ['note' => $note]
        );

        $response
            ->assertCreated()
            ->assertJsonPath('data.action', 'order.note_added')
            ->assertJsonPath('data.description', $note)
            ->assertJsonPath('data.user.id', $this->admin->id)
            ->assertJsonPath('data.user.name', $this->admin->name);

        $this->assertDatabaseHas('order_activities', [
            'order_id' => $order->id,
            'user_id' => $this->admin->id,
            'action' => 'order.note_added',
            'description' => $note,
        ]);
    }


    public function test_admin_can_view_order_activity_timeline(): void
    {
        $order = $this->createOrder();

        // Ensure the note is newer than the order creation activity.
        $this->travel(1)->seconds();

        $note = 'Customer requested priority delivery.';

        $this->postJson("/api/orders/{$order->id}/notes", [
            'note' => $note,
        ])->assertCreated();

        $response = $this->getJson(
            "/api/orders/{$order->id}/activities"
        );

        $response
            ->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('data.0.action', 'order.note_added')
            ->assertJsonPath('data.0.description', $note)
            ->assertJsonPath('data.1.action', 'order.created');
    }


    public function test_admin_cannot_add_empty_order_note(): void
    {
        $order = $this->createOrder();

        $response = $this->postJson(
            "/api/orders/{$order->id}/notes",
            ['note' => '']
        );

        $response
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['note']);

        $this->assertDatabaseMissing('order_activities', [
            'order_id' => $order->id,
            'action' => 'order.note_added',
        ]);
    }


    private function createOrder(?User $assignee = null): Order
    {
        $customer = Customer::create([
            'name' => fake()->name(),
            'email' => fake()->unique()->safeEmail(),
            'phone' => fake()->numerify('##########'),
            'is_active' => true,
        ]);

        $product = Product::create([
            'name' => fake()->words(2, true),
            'sku' => fake()->unique()->bothify('SKU-#####'),
            'price' => 100,
            'stock_quantity' => 20,
            'is_active' => true,
        ]);

        return app(OrderService::class)->create([
            'customer_id' => $customer->id,
            'order_date' => now()->toDateString(),
            'assigned_to' => $assignee?->id,
            'priority' => 'normal',
            'items' => [
                [
                    'product_id' => $product->id,
                    'quantity' => 2,
                ],
            ],
        ], $this->admin);
    }

    public function test_staff_can_add_note_to_assigned_order(): void
    {
        $staff = $this->createStaffUser();

        $order = $this->createOrder($staff);

        Sanctum::actingAs($staff);

        $response = $this->postJson(
            "/api/orders/{$order->id}/notes",
            ['note' => 'Staff verified the order details.']
        );

        $response
            ->assertCreated()
            ->assertJsonPath('data.action', 'order.note_added')
            ->assertJsonPath('data.user.id', $staff->id);

        $this->assertDatabaseHas('order_activities', [
            'order_id' => $order->id,
            'user_id' => $staff->id,
            'action' => 'order.note_added',
        ]);
    }



    public function test_staff_cannot_add_note_to_another_staff_order(): void
    {
        $staffA = $this->createStaffUser();
        $staffB = $this->createStaffUser();

        $order = $this->createOrder($staffB);

        Sanctum::actingAs($staffA);

        $response = $this->postJson(
            "/api/orders/{$order->id}/notes",
            ['note' => 'Trying to access another staff order.']
        );

        $response->assertForbidden();

        $this->assertDatabaseMissing('order_activities', [
            'order_id' => $order->id,
            'user_id' => $staffA->id,
            'action' => 'order.note_added',
        ]);
    }


    public function test_staff_can_view_activity_of_assigned_order(): void
    {
        $staff = $this->createStaffUser();

        $order = $this->createOrder($staff);

        Sanctum::actingAs($staff);

        $response = $this->getJson(
            "/api/orders/{$order->id}/activities"
        );

        $response
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.action', 'order.created');
    }

    public function test_staff_cannot_view_another_staff_order_activities(): void
    {
        $staffA = $this->createStaffUser();
        $staffB = $this->createStaffUser();

        $order = $this->createOrder($staffB);

        Sanctum::actingAs($staffA);

        $response = $this->getJson(
            "/api/orders/{$order->id}/activities"
        );

        $response->assertForbidden();
    }

    private function createStaffUser(): User
    {
        $role = Role::where('slug', 'staff')->first();

        if (!$role) {
            $role = new Role();
            $role->name = 'Staff';
            $role->slug = 'staff';
            $role->save();
        }

        $permissions = Permission::whereIn('slug', [
            'orders.view_assigned',
            'orders.add_note',
            'orders.view_activity',
        ])->get();

        $role->permissions()->syncWithoutDetaching(
            $permissions->pluck('id')
        );

        return User::factory()->create([
            'role_id' => $role->id,
        ]);
    }


}
