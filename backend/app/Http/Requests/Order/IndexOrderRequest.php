<?php

namespace App\Http\Requests\Order;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class IndexOrderRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'search' => ['nullable', 'string', 'max:255'],

            'status' => [
                'sometimes',
                Rule::in([
                    'draft',
                    'pending',
                    'confirmed',
                    'processing',
                    'ready',
                    'completed',
                    'cancelled',
                ]),
            ],

            'priority' => [
                'sometimes',
                Rule::in(['low', 'normal', 'high']),
            ],

            'customer_id' => [
                'sometimes',
                'integer',
                'exists:customers,id',
            ],

            'assigned_to' => [
                'sometimes',
                'integer',
                'exists:users,id',
            ],

            'date_from' => ['sometimes', 'date'],
            'date_to' => ['sometimes', 'date', 'after_or_equal:date_from'],

            'sort_by' => [
                'sometimes',
                Rule::in([
                    'order_date',
                    'total',
                    'status',
                    'priority',
                    'customer',
                ]),
            ],

            'sort_direction' => [
                'sometimes',
                Rule::in(['asc', 'desc']),
            ],

            'per_page' => ['sometimes', 'integer', 'min:1', 'max:100'],
        ];
    }
}