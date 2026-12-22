<?php

namespace Database\Seeders;

use App\Models\Role;
use Illuminate\Database\Seeder;

class RoleSeeder extends Seeder
{
    public function run(): void
    {
        $roles = [
            [
                'name' => 'Administrator',
                'slug' => 'admin',
                'description' => 'Full system access and management.',
            ],
            [
                'name' => 'Manager',
                'slug' => 'manager',
                'description' => 'Manage customers, products and orders.',
            ],
            [
                'name' => 'Staff',
                'slug' => 'staff',
                'description' => 'Manage assigned orders and add notes.',
            ],
        ];

        foreach ($roles as $role) {
            Role::updateOrCreate(
                ['slug' => $role['slug']],
                [
                    'name' => $role['name'],
                    'description' => $role['description'],
                ]
            );
        }
    }
}