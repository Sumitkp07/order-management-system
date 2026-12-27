<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class OrderResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'order_number' => $this->order_number,

            'customer_id' => $this->customer_id,
            'customer' => CustomerResource::make(
                $this->whenLoaded('customer')
            ),

            'assigned_to' => $this->assigned_to,
            'assigned_user' => $this->whenLoaded('assignedUser', function () {
                return [
                    'id' => $this->assignedUser->id,
                    'name' => $this->assignedUser->name,
                    'email' => $this->assignedUser->email,
                ];
            }),

            'created_by' => $this->created_by,
            'creator' => $this->whenLoaded('creator', function () {
                return [
                    'id' => $this->creator->id,
                    'name' => $this->creator->name,
                ];
            }),

            'order_date' => $this->order_date?->toDateString(),
            'status' => $this->status,
            'priority' => $this->priority,
            'notes' => $this->notes,

            'subtotal' => $this->subtotal,
            'discount_amount' => $this->discount_amount,
            'tax_rate' => $this->tax_rate,
            'tax_amount' => $this->tax_amount,
            'total' => $this->total,

            'inventory_deducted_at' => $this->inventory_deducted_at,
            'inventory_restored_at' => $this->inventory_restored_at,

            'items' => OrderItemResource::collection(
                $this->whenLoaded('items')
            ),

            'status_histories' => OrderStatusHistoryResource::collection(
                $this->whenLoaded('statusHistories')
            ),
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}