<?php

namespace App\Services;

use App\Models\Customer;
use App\Models\Order;
use App\Models\Product;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;

class DashboardService
{
    private const STATUSES = [
        'draft',
        'pending',
        'confirmed',
        'processing',
        'ready',
        'completed',
        'cancelled',
    ];

    public function getDashboard(string $period = 'daily'): array
    {
        $orders = Order::query();

        $totalOrders = (clone $orders)->count();

        $statusCounts = (clone $orders)
            ->select('status', DB::raw('COUNT(*) as total'))
            ->groupBy('status')
            ->pluck('total', 'status');

        $completedOrders = (clone $orders)
            ->where('status', 'completed');

        $completedCount = (clone $completedOrders)->count();

        $totalRevenue = (clone $completedOrders)->sum('total');

        $averageOrderValue = $completedCount > 0
            ? $totalRevenue / $completedCount
            : 0;

        $statusDistribution = collect(self::STATUSES)
            ->map(fn($status) => [
                'status' => $status,
                'count' => (int) ($statusCounts[$status] ?? 0),
            ])
            ->values()
            ->all();

        return [
            'metrics' => [
                'total_orders' => $totalOrders,
                'pending_orders' => (int) ($statusCounts['pending'] ?? 0),
                'confirmed_orders' => (int) ($statusCounts['confirmed'] ?? 0),
                'processing_orders' => (int) ($statusCounts['processing'] ?? 0),
                'completed_orders' => $completedCount,
                'cancelled_orders' => (int) ($statusCounts['cancelled'] ?? 0),
                'total_revenue' => $this->toDecimal($totalRevenue),
                'average_order_value' => $this->toDecimal($averageOrderValue),
                'total_customers' => Customer::count(),
                'total_products' => Product::count(),
            ],

            'order_status_distribution' => $statusDistribution,

            'revenue_trend' => $this->getRevenueTrend($period),
        ];
    }


    private function getRevenueTrend(string $period): array
    {
        $today = CarbonImmutable::now()->startOfDay();

        if ($period === 'weekly') {
            $start = $today->startOfWeek()->subWeeks(7);
            $interval = 'week';
            $bucketCount = 8;
        } elseif ($period === 'monthly') {
            $start = $today->startOfMonth()->subMonths(5);
            $interval = 'month';
            $bucketCount = 6;
        } else {
            $start = $today->subDays(6);
            $interval = 'day';
            $bucketCount = 7;
        }

        // Fetch only the required completed orders.
        // Date grouping is handled in PHP to support both MySQL and SQLite.
        $orders = Order::query()
            ->where('status', 'completed')
            ->whereBetween('order_date', [
                $start->toDateString(),
                $today->toDateString(),
            ])
            ->get(['order_date', 'total']);

        $revenueByPeriod = [];

        // Initialize all buckets so periods without revenue return zero.
        for ($i = 0; $i < $bucketCount; $i++) {
            $date = match ($interval) {
                'week' => $start->addWeeks($i),
                'month' => $start->addMonths($i),
                default => $start->addDays($i),
            };

            $key = match ($interval) {
                'week' => $date->format('o-W'),
                'month' => $date->format('Y-m'),
                default => $date->format('Y-m-d'),
            };

            $revenueByPeriod[$key] = 0;
        }

        // Accumulate revenue in integer cents to avoid float precision issues.
        foreach ($orders as $order) {
            $orderDate = CarbonImmutable::parse($order->order_date);

            $key = match ($interval) {
                'week' => $orderDate->format('o-W'),
                'month' => $orderDate->format('Y-m'),
                default => $orderDate->format('Y-m-d'),
            };

            if (array_key_exists($key, $revenueByPeriod)) {
                $revenueByPeriod[$key] += (int) round(
                    (float) $order->total * 100
                );
            }
        }

        $trend = [];

        for ($i = 0; $i < $bucketCount; $i++) {
            $date = match ($interval) {
                'week' => $start->addWeeks($i),
                'month' => $start->addMonths($i),
                default => $start->addDays($i),
            };

            $key = match ($interval) {
                'week' => $date->format('o-W'),
                'month' => $date->format('Y-m'),
                default => $date->format('Y-m-d'),
            };

            $trend[] = [
                'period' => $key,
                'label' => $interval === 'month'
                    ? $date->format('M Y')
                    : $date->format('d M'),
                'revenue' => $this->toDecimal(
                    ($revenueByPeriod[$key] ?? 0) / 100
                ),
            ];
        }

        return $trend;
    }


    private function toDecimal(float|int|string $amount): string
    {
        return number_format((float) $amount, 2, '.', '');
    }
}