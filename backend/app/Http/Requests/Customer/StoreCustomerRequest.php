<?php

namespace App\Http\Requests\Customer;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class StoreCustomerRequest extends FormRequest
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
        return [
            'name' => ['required', 'string', 'max:150'],

            'email' => ['nullable', 'email', 'max:255', 'unique:customers,email'],

            'phone' => ['nullable', 'string', 'max:20'],

            'company_name' => ['nullable', 'string', 'max:150'],

            'address' => ['nullable', 'string'],

            'city' => ['nullable', 'string', 'max:100'],

            'state' => ['nullable', 'string', 'max:100'],

            'postal_code' => ['nullable', 'string', 'max:20'],

            'country' => ['nullable', 'string', 'max:100'],

            'is_active' => ['sometimes', 'boolean'],
        ];
    }
}
