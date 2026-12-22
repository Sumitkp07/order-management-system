<?php

namespace Database\Seeders;

use App\Models\Role;
use App\Models\User;
use Illuminate\Database\Seeder;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        $users = [
            [
                'name' => 'System Admin',
                'email' => 'admin@oms.test',
                'role' => 'admin',
            ],
            [
                'name' => 'Sales Manager',
                'email' => 'manager@oms.test',
                'role' => 'manager',
            ],
            [
                'name' => 'Staff One',
                'email' => 'staff1@oms.test',
                'role' => 'staff',
            ],
            [
                'name' => 'Staff Two',
                'email' => 'staff2@oms.test',
                'role' => 'staff',
            ],
            [
                'name' => 'Staff Three',
                'email' => 'staff3@oms.test',
                'role' => 'staff',
            ],
        ];

        foreach ($users as $userData) {
            $role = Role::where('slug', $userData['role'])->firstOrFail();

            User::updateOrCreate(
                ['email' => $userData['email']],
                [
                    'name' => $userData['name'],
                    'role_id' => $role->id,
                    'password' => 'Password@123',
                ]
            );
        }
    }
}