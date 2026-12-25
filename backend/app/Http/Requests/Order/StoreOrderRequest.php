<?php

namespace App\Http\Requests\Order;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreOrderRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'customer_id' => [
                'required',
                'integer',
                'exists:customers,id',
            ],

            'assigned_to' => [
                'nullable',
                'integer',
                'exists:users,id',
            ],

            'order_date' => [
                'required',
                'date',
            ],

            'priority' => [
                'required',
                Rule::in(['low', 'normal', 'high']),
            ],

            'notes' => [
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