<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

#[Fillable([
    'name',
    'sku',
    'description',
    'price',
    'stock_quantity',
    'is_active',
])]
class Product extends Model
{
    //
    protected function casts(): array
    {
        return [
            'price' => 'decimal:2',
            'stock_quantitiy' => 'integer',
            'is_active' =>'boolean',
        ];
    } 


}
