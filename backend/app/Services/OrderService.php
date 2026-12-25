<?php

namespace App\Services;

use App\Models\Customer;
use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;


class OrderService
{

    ##################################################
    ## Handle business logic for creating order ##
    ##################################################

    public function create(array $data, User $user): Order
    {
        return DB::transaction(function () use ($data, $user) {

            // 1. Verify customer is active.
            $customer = Customer::query()
                ->whereKey($data['customer_id'])
                ->where('is_active', true)
                ->first();

            if (!$customer) {
                throw ValidationException::withMessages([
                    'customer_id' => 'Selected customer is inactive or unavailable.',
                ]);
            }

            // 2. Lock products in consistent ID order.
            $productIds = collect($data['items'])
                ->pluck('product_id')
                ->sort()
                ->values();

            $products = Product::query()
                ->whereIn('id', $productIds)
                ->orderBy('id')
                ->lockForUpdate()
                ->get()
                ->keyBy('id');

            if ($products->count() !== $productIds->count()) {
                throw ValidationException::withMessages([
                    'items' => 'One or more selected products are unavailable.',
                ]);
            }

            // 3. Validate active products and calculate subtotal.
            $subtotalCents = 0;
            $preparedItems = [];

            foreach ($data['items'] as $item) {
                $product = $products->get($item['product_id']);

                if (!$product || !$product->is_active) {
                    throw ValidationException::withMessages([
                        'items' => 'One or more selected products are inactive.',
                    ]);
                }

                $quantity = (int) $item['quantity'];

                $unitPriceCents = (int) round(
                    (float) $product->price * 100
                );

                $lineTotalCents = $unitPriceCents * $quantity;

                $subtotalCents += $lineTotalCents;

                $preparedItems[] = [
                    'product_id' => $product->id,
                    'product_name' => $product->name,
                    'product_sku' => $product->sku,
                    'quantity' => $quantity,
                    'unit_price' => $this->toDecimal($unitPriceCents),
                    'line_total' => $this->toDecimal($lineTotalCents),
                ];
            }

            // 4. Calculate discount and tax on the backend.
            $discountCents = (int) round(
                (float) ($data['discount_amount'] ?? 0) * 100
            );

            if ($discountCents > $subtotalCents) {
                throw ValidationException::withMessages([
                    'discount_amount' => 'Discount cannot exceed the subtotal.',
                ]);
            }

            $taxRateBasisPoints = (int) round(
                (float) ($data['tax_rate'] ?? 0) * 100
            );

            $taxableCents = $subtotalCents - $discountCents;

            // Tax is rounded to the nearest paisa.
            $taxCents = intdiv(
                ($taxableCents * $taxRateBasisPoints) + 5000,
                10000
            );

            $totalCents = $taxableCents + $taxCents;

            // 5. Create the order.
            $order = Order::create([
                'order_number' => 'ORD-' . now()->format('Ymd') . '-' . Str::ulid(),
                'customer_id' => $customer->id,
                'assigned_to' => $data['assigned_to'] ?? null,
                'created_by' => $user->id,
                'order_date' => $data['order_date'],
                'status' => 'draft',
                'priority' => $data['priority'],
                'notes' => $data['notes'] ?? null,
                'subtotal' => $this->toDecimal($subtotalCents),
                'discount_amount' => $this->toDecimal($discountCents),
                'tax_rate' => $data['tax_rate'] ?? 0,
                'tax_amount' => $this->toDecimal($taxCents),
                'total' => $this->toDecimal($totalCents),
            ]);

            // 6. Save product snapshots.
            $order->items()->createMany($preparedItems);

            // 7. Record initial status history.
            $order->statusHistories()->create([
                'previous_status' => null,
                'new_status' => 'draft',
                'changed_by' => $user->id,
                'remarks' => 'Order created.',
            ]);

            // 8. Record order activity.
            $order->activities()->create([
                'user_id' => $user->id,
                'action' => 'order.created',
                'description' => 'Order created successfully.',
                'properties' => [
                    'order_number' => $order->order_number,
                    'status' => 'draft',
                    'total' => $order->total,
                ],
            ]);

            return $order->load([
                'customer',
                'assignedUser',
                'creator',
                'items',
            ]);

        }, 3);
    }

    ##################################################
    ## Handle business logic for update order ##
    ##################################################
    public function update(Order $order, array $data, User $user): Order
    {
        return DB::transaction(function () use ($order, $data, $user) {

            // Lock the order to prevent concurrent modifications.
            $order = Order::query()
                ->lockForUpdate()
                ->findOrFail($order->id);

            // Capture the previous assignment before updating the order.
            $previousAssignedTo = $order->assigned_to;

            $newAssignedTo = array_key_exists('assigned_to', $data)
                ? $data['assigned_to']
                : $previousAssignedTo;

            $assignmentChanged = $previousAssignedTo != $newAssignedTo;

            // Only Draft and Pending orders can be edited.
            if (!in_array($order->status, ['draft', 'pending'], true)) {
                throw ValidationException::withMessages([
                    'order' => 'Only draft or pending orders can be updated.',
                ]);
            }

            // Use existing values when fields are not provided.
            $customerId = $data['customer_id'] ?? $order->customer_id;

            $customer = Customer::query()
                ->whereKey($customerId)
                ->where('is_active', true)
                ->first();

            if (!$customer) {
                throw ValidationException::withMessages([
                    'customer_id' => 'Selected customer is inactive or unavailable.',
                ]);
            }

            $items = $data['items'] ?? $order->items
                ->map(fn($item) => [
                    'product_id' => $item->product_id,
                    'quantity' => $item->quantity,
                ])
                ->all();

            // Lock products in consistent ID order.
            $productIds = collect($items)
                ->pluck('product_id')
                ->sort()
                ->values();

            $products = Product::query()
                ->whereIn('id', $productIds)
                ->orderBy('id')
                ->lockForUpdate()
                ->get()
                ->keyBy('id');

            if ($products->count() !== $productIds->count()) {
                throw ValidationException::withMessages([
                    'items' => 'One or more selected products are unavailable.',
                ]);
            }

            $subtotalCents = 0;
            $preparedItems = [];

            foreach ($items as $item) {
                $product = $products->get($item['product_id']);

                if (!$product || !$product->is_active) {
                    throw ValidationException::withMessages([
                        'items' => 'One or more selected products are inactive.',
                    ]);
                }

                $quantity = (int) $item['quantity'];

                $unitPriceCents = (int) round(
                    (float) $product->price * 100
                );

                $lineTotalCents = $unitPriceCents * $quantity;

                $subtotalCents += $lineTotalCents;

                $preparedItems[] = [
                    'product_id' => $product->id,
                    'product_name' => $product->name,
                    'product_sku' => $product->sku,
                    'quantity' => $quantity,
                    'unit_price' => $this->toDecimal($unitPriceCents),
                    'line_total' => $this->toDecimal($lineTotalCents),
                ];
            }

            $discountCents = (int) round(
                (float) ($data['discount_amount'] ?? $order->discount_amount) * 100
            );

            if ($discountCents > $subtotalCents) {
                throw ValidationException::withMessages([
                    'discount_amount' => 'Discount cannot exceed the subtotal.',
                ]);
            }

            $taxRate = $data['tax_rate'] ?? $order->tax_rate;

            $taxRateBasisPoints = (int) round(
                (float) $taxRate * 100
            );

            $taxableCents = $subtotalCents - $discountCents;

            $taxCents = intdiv(
                ($taxableCents * $taxRateBasisPoints) + 5000,
                10000
            );

            $totalCents = $taxableCents + $taxCents;

            // Update order details and calculated amounts.
            $order->update([
                'customer_id' => $customer->id,
                'assigned_to' => array_key_exists('assigned_to', $data)
                    ? $data['assigned_to']
                    : $order->assigned_to,
                'order_date' => $data['order_date'] ?? $order->order_date,
                'priority' => $data['priority'] ?? $order->priority,
                'notes' => array_key_exists('notes', $data)
                    ? $data['notes']
                    : $order->notes,
                'subtotal' => $this->toDecimal($subtotalCents),
                'discount_amount' => $this->toDecimal($discountCents),
                'tax_rate' => $taxRate,
                'tax_amount' => $this->toDecimal($taxCents),
                'total' => $this->toDecimal($totalCents),
            ]);

            // Record assignment change separately.
            if ($assignmentChanged) {
                $order->activities()->create([
                    'user_id' => $user->id,
                    'action' => 'order.assigned',
                    'description' => 'Order assignment updated.',
                    'properties' => [
                        'old_assigned_to' => $previousAssignedTo,
                        'new_assigned_to' => $newAssignedTo,
                    ],
                ]);
            }

            // Replace existing order items.
            $order->items()->delete();
            $order->items()->createMany($preparedItems);

            // Record update activity.
            $order->activities()->create([
                'user_id' => $user->id,
                'action' => 'order.updated',
                'description' => 'Order details updated successfully.',
                'properties' => [
                    'subtotal' => $order->subtotal,
                    'discount_amount' => $order->discount_amount,
                    'tax_amount' => $order->tax_amount,
                    'total' => $order->total,
                ],
            ]);

            return $order->fresh([
                'customer',
                'assignedUser',
                'creator',
                'items',
            ]);

        }, 3);
    }

    ###################################################
    ## Handle business logic for update order status ##
    ###################################################
    public function changeStatus(Order $order, string $newStatus, User $user, ?string $remarks = null): Order
    {
        return DB::transaction(function () use ($order, $newStatus, $user, $remarks) {
            // Lock order to prevent concurrent status updates.
            $lockedOrder = Order::query()
                ->lockForUpdate()
                ->findOrFail($order->id);

            $transitions = [
                'draft' => ['pending', 'cancelled'],
                'pending' => ['confirmed', 'cancelled'],
                'confirmed' => ['processing', 'cancelled'],
                'processing' => ['ready', 'cancelled'],
                'ready' => ['completed', 'cancelled'],
                'completed' => [],
                'cancelled' => [],
            ];

            $allowedTransitions = $transitions[$lockedOrder->status] ?? [];

            if (!in_array($newStatus, $allowedTransitions, true)) {
                throw ValidationException::withMessages([
                    'status' => [
                        "Cannot change order status from {$lockedOrder->status} to {$newStatus}.",
                    ],
                ]);
            }

            $previousStatus = $lockedOrder->status;
            $inventoryAction = null;

            // Deduct inventory when order gets confirmed.
            if ($newStatus === 'confirmed') {
                $items = $lockedOrder->items()->get();

                $requiredQuantities = $items
                    ->groupBy('product_id')
                    ->map(fn($group) => $group->sum('quantity'));

                $products = Product::query()
                    ->whereIn('id', $requiredQuantities->keys())
                    ->orderBy('id')
                    ->lockForUpdate()
                    ->get()
                    ->keyBy('id');

                foreach ($requiredQuantities as $productId => $quantity) {
                    $product = $products->get($productId);

                    if (!$product || !$product->is_active) {
                        throw ValidationException::withMessages([
                            'inventory' => [
                                "Product ID {$productId} is unavailable.",
                            ],
                        ]);
                    }

                    if ($product->stock_quantity < $quantity) {
                        throw ValidationException::withMessages([
                            'inventory' => [
                                "Insufficient stock for product: {$product->name}.",
                            ],
                        ]);
                    }
                }

                foreach ($requiredQuantities as $productId => $quantity) {
                    $product = $products->get($productId);

                    $product->stock_quantity -= $quantity;
                    $product->save();
                }

                $lockedOrder->inventory_deducted_at = now();
                $lockedOrder->inventory_restored_at = null;

                $inventoryAction = 'deducted';
            }

            // Restore inventory when a confirmed order is cancelled.
            if (
                $newStatus === 'cancelled'
                && $lockedOrder->inventory_deducted_at !== null
                && $lockedOrder->inventory_restored_at === null
            ) {
                $items = $lockedOrder->items()->get();

                $requiredQuantities = $items
                    ->groupBy('product_id')
                    ->map(fn($group) => $group->sum('quantity'));

                $products = Product::query()
                    ->whereIn('id', $requiredQuantities->keys())
                    ->orderBy('id')
                    ->lockForUpdate()
                    ->get()
                    ->keyBy('id');

                foreach ($requiredQuantities as $productId => $quantity) {
                    $product = $products->get($productId);

                    if (!$product) {
                        throw ValidationException::withMessages([
                            'inventory' => [
                                "Product ID {$productId} could not be found for stock restoration.",
                            ],
                        ]);
                    }

                    $product->stock_quantity += $quantity;
                    $product->save();
                }

                $lockedOrder->inventory_restored_at = now();

                $inventoryAction = 'restored';
            }

            $lockedOrder->status = $newStatus;
            $lockedOrder->save();

            // Maintain complete status history.
            $lockedOrder->statusHistories()->create([
                'previous_status' => $previousStatus,
                'new_status' => $newStatus,
                'changed_by' => $user->id,
                'remarks' => $remarks,
            ]);

            // Maintain order activity log.
            $lockedOrder->activities()->create([
                'user_id' => $user->id,
                'action' => 'order.status_changed',
                'description' => "Order status changed from {$previousStatus} to {$newStatus}.",
                'properties' => [
                    'previous_status' => $previousStatus,
                    'new_status' => $newStatus,
                    'remarks' => $remarks,
                    'inventory_action' => $inventoryAction,
                ],
            ]);

            return $lockedOrder->fresh([
                'customer',
                'assignedUser',
                'creator',
                'items',
                'statusHistories',
            ]);
        }, 3);
    }

    ##################################################
    ## Helper ##
    ##################################################
    private function toDecimal(int $cents): string
    {
        return number_format($cents / 100, 2, '.', '');
    }
}
