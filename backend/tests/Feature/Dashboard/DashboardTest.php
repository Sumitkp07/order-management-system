<?php

namespace Tests\Feature\Dashboard;

use App\Models\Permission;
use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class DashboardTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_access_dashboard(): void
    {
        $admin = $this->createDashboardUser('admin', true);

        Sanctum::actingAs($admin);

        $this->getJson('/api/dashboard')
            ->assertOk()
            ->assertJsonStructure([
                'data' => [
                    'metrics' => [
                        'total_orders',
                        'pending_orders',
                        'confirmed_orders',
                        'processing_orders',
                        'completed_orders',
                        'cancelled_orders',
                        'total_revenue',
                        'average_order_value',
                        'total_customers',
                        'total_products',
                    ],
                    'order_status_distribution',
                    'revenue_trend',
                ],
            ]);
    }

    public function test_manager_can_access_dashboard(): void
    {
        $manager = $this->createDashboardUser('manager', true);

        Sanctum::actingAs($manager);

        $this->getJson('/api/dashboard')
            ->assertOk();
    }

    public function test_staff_cannot_access_dashboard(): void
    {
        $staff = $this->createDashboardUser('staff', false);

        Sanctum::actingAs($staff);

        $this->getJson('/api/dashboard')
            ->assertForbidden();
    }

    public function test_dashboard_returns_zero_metrics_when_no_records_exist(): void
    {
        $admin = $this->createDashboardUser('admin', true);

        Sanctum::actingAs($admin);

        $this->getJson('/api/dashboard')
            ->assertOk()
            ->assertJsonPath('data.metrics.total_orders', 0)
            ->assertJsonPath('data.metrics.pending_orders', 0)
            ->assertJsonPath('data.metrics.confirmed_orders', 0)
            ->assertJsonPath('data.metrics.processing_orders', 0)
            ->assertJsonPath('data.metrics.completed_orders', 0)
            ->assertJsonPath('data.metrics.cancelled_orders', 0)
            ->assertJsonPath('data.metrics.total_revenue', '0.00')
            ->assertJsonPath('data.metrics.average_order_value', '0.00')
            ->assertJsonPath('data.metrics.total_customers', 0)
            ->assertJsonPath('data.metrics.total_products', 0)
            ->assertJsonCount(7, 'data.order_status_distribution')
            ->assertJsonCount(7, 'data.revenue_trend');
    }

    public function test_dashboard_rejects_invalid_revenue_period(): void
    {
        $admin = $this->createDashboardUser('admin', true);

        Sanctum::actingAs($admin);

        $this->getJson('/api/dashboard?period=yearly')
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['period']);
    }

    private function createDashboardUser(
        string $roleSlug,
        bool $canViewDashboard
    ): User {
        $role = new Role();
        $role->name = ucfirst($roleSlug);
        $role->slug = $roleSlug;
        $role->save();

        $permission = new Permission();
        $permission->name = 'View Dashboard';
        $permission->slug = 'dashboard.view';
        $permission->save();

        if ($canViewDashboard) {
            $role->permissions()->attach($permission->id);
        }

        return User::factory()->create([
            'role_id' => $role->id,
        ]);
    }
}
