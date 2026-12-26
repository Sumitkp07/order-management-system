<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

#[Fillable([
    'name',
    'email',
    'phone',
    'company_name',
    'address',
    'city',
    'state',
    'postal_code',
    'country',
    'is_active',
])]
class Customer extends Model
{
    use HasFactory;
    
    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
        ];
    }
}