<?php

namespace Database\Seeders;

use App\Models\Permission;
use Illuminate\Database\Seeder;

class PermissionSeeder extends Seeder
{
    public function run(): void
    {
        $permissions = [
            // User and access management
            'users.view' => 'View system users',
            'users.manage' => 'Create, update and manage users',
            'roles.manage' => 'Manage system roles',
            'permissions.manage' => 'Manage role permissions',

            // Customer management
            'customers.view' => 'View customers',
            'customers.create' => 'Create customers',
            'customers.update' => 'Update customers',
            'customers.delete' => 'Delete or deactivate customers',

            // Product management
            'products.view' => 'View products',
            'products.create' => 'Create products',
            'products.update' => 'Update products',
            'products.delete' => 'Delete or deactivate products',

            // Inventory
            'inventory.view' => 'View inventory information',
            'inventory.adjust' => 'Manually adjust product stock',

            // Order management
            'orders.view_all' => 'View all orders',
            'orders.view_assigned' => 'View assigned orders',
            'orders.create' => 'Create orders',
            'orders.update' => 'Update orders',
            'orders.delete' => 'Delete orders',
            'orders.assign' => 'Assign orders to employees',
            'orders.change_status' => 'Change order status',
            'orders.add_note' => 'Add notes to orders',
            'orders.view_activity' => 'View order activity',
            'orders.view_history' => 'View complete order history',

            // Dashboard and reporting
            'dashboard.view' => 'View dashboard',
            'reports.view' => 'View business reports',

            // Audit
            'audit_logs.view' => 'View audit logs',

            // Notifications
            'notifications.view' => 'View notifications',
            'notifications.mark_read' => 'Mark notifications as read',
        ];

        foreach ($permissions as $slug => $name) {
            Permission::updateOrCreate(
                ['slug' => $slug],
                [
                    'name' => $name,
                    'description' => $name,
                ]
            );
        }
    }
}