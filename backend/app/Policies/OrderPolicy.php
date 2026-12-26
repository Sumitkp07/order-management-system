<?php

namespace App\Policies;

use App\Models\Order;
use App\Models\User;

class OrderPolicy
{
    private function hasPermission(User $user, string $permission): bool
    {
        return $user->role?->permissions()
            ->where('slug', $permission)
            ->exists() ?? false;
    }

    /**
     * View order listing.
     */
    public function viewAny(User $user): bool
    {
        return $this->hasPermission($user, 'orders.view_all')
            || $this->hasPermission($user, 'orders.view_assigned');
    }

    /**
     * View a specific order.
     */
    public function view(User $user, Order $order): bool
    {
        if ($this->hasPermission($user, 'orders.view_all')) {
            return true;
        }

        return $this->hasPermission($user, 'orders.view_assigned')
            && (int) $order->assigned_to === (int) $user->id;
    }

    /**
     * Create an order.
     */
    public function create(User $user): bool
    {
        return $this->hasPermission($user, 'orders.create');
    }

    /**
     * Update order details.
     */
    public function update(User $user, Order $order): bool
    {
        return $this->hasPermission($user, 'orders.update')
            && $this->view($user, $order);
    }

    /**
     * Delete an order.
     */
    public function delete(User $user, Order $order): bool
    {
        return $this->hasPermission($user, 'orders.delete')
            && $this->view($user, $order)
            && $order->status === 'draft';
    }

    /**
     * Assign an order to an employee.
     */
    public function assign(User $user, Order $order): bool
    {
        return $this->hasPermission($user, 'orders.assign')
            && $this->view($user, $order);
    }

    /**
     * Change order status.
     */
    public function changeStatus(User $user, Order $order): bool
    {
        return $this->hasPermission($user, 'orders.change_status')
            && $this->view($user, $order);
    }

    /**
     * Add a note to an order.
     */
    public function addNote(User $user, Order $order): bool
    {
        return $this->hasPermission($user, 'orders.add_note')
            && $this->view($user, $order);
    }

    /**
     * View order activity.
     */
    public function viewActivity(User $user, Order $order): bool
    {
        return $this->hasPermission($user, 'orders.view_activity')
            && $this->view($user, $order);
    }

    /**
     * View order status history.
     */
    public function viewHistory(User $user, Order $order): bool
    {
        return $this->hasPermission($user, 'orders.view_history')
            && $this->view($user, $order);
    }
}