<?php

namespace App\Http\Requests\Order;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateOrderRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'customer_id' => [
                'sometimes',
                'required',
                'integer',
                'exists:customers,id',
            ],

            'assigned_to' => [
                'sometimes',
                'nullable',
                'integer',
                'exists:users,id',
            ],

            'order_date' => [
                'sometimes',
                'required',
                'date',
            ],

            'priority' => [
                'sometimes',
                'required',
                Rule::in(['low', 'normal', 'high']),
            ],

            'notes' => [
                'sometimes',
                'nullable',
                'string',
            ],

            'discount_amount' => [
                'sometimes',
                'numeric',
                'min:0',
            ],

            'tax_rate' => [
                'sometimes',
                'numeric',
                'min:0',
                'max:100',
            ],

            'items' => [
                'sometimes',
                'required',
                'array',
                'min:1',
            ],

            'items.*.product_id' => [
                'required',
                'integer',
                'distinct',
                'exists:products,id',
            ],

            'items.*.quantity' => [
                'required',
                'integer',
                'min:1',
            ],
        ];
    }
}