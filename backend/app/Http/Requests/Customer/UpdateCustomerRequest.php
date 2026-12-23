<?php

namespace App\Http\Requests\Customer;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateCustomerRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $customer = $this->route('customer');

        return [
            'name' => ['sometimes', 'required', 'string', 'max:150'],

            'email' => [
                'sometimes',
                'nullable',
                'email',
                'max:255',
                Rule::unique('customers', 'email')->ignore($customer?->id),
            ],

            'phone' => ['sometimes', 'nullable', 'string', 'max:20'],

            'company_name' => ['sometimes', 'nullable', 'string', 'max:150'],

            'address' => ['sometimes', 'nullable', 'string'],

            'city' => ['sometimes', 'nullable', 'string', 'max:100'],

            'state' => ['sometimes', 'nullable', 'string', 'max:100'],

            'postal_code' => ['sometimes', 'nullable', 'string', 'max:20'],

            'country' => ['sometimes', 'nullable', 'string', 'max:100'],
            
            'is_active' => ['sometimes', 'boolean'],
        ];
    }
}
