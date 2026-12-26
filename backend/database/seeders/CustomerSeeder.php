<?php

namespace Database\Seeders;

use App\Models\Customer;
use Illuminate\Database\Seeder;

class CustomerSeeder extends Seeder
{
    public function run(): void
    {
        for ($i = 1; $i <= 100; $i++) {
            $email = sprintf('customer%03d@oms.test', $i);

            $attributes = Customer::factory()
                ->make(['email' => $email])
                ->getAttributes();

            Customer::firstOrCreate(
                ['email' => $email],
                $attributes
            );
        }
    }
}
