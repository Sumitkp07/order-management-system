<?php

namespace Database\Seeders;

use App\Models\Permission;
use App\Models\Role;
use Illuminate\Database\Seeder;
use RuntimeException;

class RolePermissionSeeder extends Seeder
{
    public function run(): void
    {
        $allPermissions = Permission::pluck('id', 'slug');

        $adminPermissions = $allPermissions->keys()->all();

        $managerPermissions = [
            'customers.view',
            'products.view',
            'inventory.view',

            'orders.view_all',
            'orders.view_assigned',
            'orders.create',
            'orders.update',
            'orders.assign',
            'orders.change_status',
            'orders.add_note',
            'orders.view_activity',
            'orders.view_history',

            'dashboard.view',
            'reports.view',

            'notifications.view',
            'notifications.mark_read',
        ];

        $staffPermissions = [
            'customers.view',
            'products.view',

            'orders.view_assigned',
            'orders.change_status',
            'orders.add_note',
            'orders.view_activity',
            'orders.view_history',

            'notifications.view',
            'notifications.mark_read',
        ];

        $assignments = [
            'admin' => $adminPermissions,
            'manager' => $managerPermissions,
            'staff' => $staffPermissions,
        ];

        foreach ($assignments as $roleSlug => $permissionSlugs) {
            $role = Role::where('slug', $roleSlug)->firstOrFail();

            $permissionIds = [];

            foreach ($permissionSlugs as $permissionSlug) {
                if (!$allPermissions->has($permissionSlug)) {
                    throw new RuntimeException(
                        "Permission '{$permissionSlug}' not found."
                    );
                }

                $permissionIds[] = $allPermissions[$permissionSlug];
            }

            $role->permissions()->sync($permissionIds);
        }
    }
}