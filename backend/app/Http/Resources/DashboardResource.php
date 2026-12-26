<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class DashboardResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'metrics' => $this->resource['metrics'],

            'order_status_distribution' =>
                $this->resource['order_status_distribution'],

            'revenue_trend' =>
                $this->resource['revenue_trend'],
        ];
    }
}