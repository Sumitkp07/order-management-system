<?php

namespace App\Policies;

use App\Models\Product;
use App\Models\User;

class ProductPolicy
{
    private function hasPermission(User $user, string $permission): bool
    {
        return $user->role?->permissions()
            ->where('slug', $permission)
            ->exists() ?? false;
    }

    public function viewAny(User $user): bool
    {
        return $this->hasPermission($user, 'products.view');
    }

    public function view(User $user, Product $product): bool
    {
        return $this->hasPermission($user, 'products.view');
    }

    public function create(User $user): bool
    {
        return $this->hasPermission($user, 'products.create');
    }

    public function update(User $user, Product $product): bool
    {
        return $this->hasPermission($user, 'products.update');
    }

    public function delete(User $user, Product $product): bool
    {
        return $this->hasPermission($user, 'products.delete');
    }
}