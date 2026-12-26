<?php

namespace Database\Factories;

use App\Models\Customer;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Customer>
 */
class CustomerFactory extends Factory
{
    protected $model = Customer::class;

    public function definition(): array
    {
        return [
            'name' => fake()->name(),
            'email' => fake()->unique()->safeEmail(),
            'phone' => fake()->numerify('9#########'),
            'company_name' => fake()->optional(0.7)->company(),
            'address' => fake()->streetAddress(),
            'city' => fake()->randomElement([
                'Ludhiana',
                'Chandigarh',
                'Mohali',
                'Delhi',
                'Jaipur',
                'Mumbai',
                'Pune',
                'Bengaluru',
                'Hyderabad',
                'Chennai',
            ]),
            'state' => fake()->randomElement([
                'Punjab',
                'Haryana',
                'Delhi',
                'Rajasthan',
                'Maharashtra',
                'Karnataka',
                'Telangana',
                'Tamil Nadu',
            ]),
            'postal_code' => fake()->numerify('######'),
            'country' => 'India',
            'is_active' => true,
        ];
    }
}
