<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Customer\IndexCustomerRequest;
use App\Http\Requests\Customer\StoreCustomerRequest;
use App\Http\Requests\Customer\UpdateCustomerRequest;
use App\Http\Resources\CustomerResource;
use App\Models\Customer;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CustomerController extends Controller
{
    /**
     * List customers.
     *
     * @queryParam search string Search customers by name, email, phone or company name.
     * @queryParam is_active boolean Filter customers by active status. Example: true
     * @queryParam per_page integer Number of records per page. Example: 15
     */

    public function index(IndexCustomerRequest $request): JsonResponse
    {
        $this->authorize('viewAny', Customer::class);

        $query = Customer::query();

        if ($request->filled('search')) {
            $search = $request->string('search')->trim()->toString();

            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%")
                    ->orWhere('phone', 'like', "%{$search}%")
                    ->orWhere('company_name', 'like', "%{$search}%");
            });
        }

        if ($request->has('is_active')) {
            $query->where(
                'is_active',
                filter_var(
                    $request->input('is_active'),
                    FILTER_VALIDATE_BOOLEAN,
                    FILTER_NULL_ON_FAILURE
                ) ?? $request->input('is_active')
            );
        }

        $customers = $query
            ->latest()
            ->paginate($request->integer('per_page', 15))
            ->withQueryString();

        $stats = Customer::query()->selectRaw('
            COUNT(*) as total,
            SUM(CASE WHEN is_active = ? THEN 1 ELSE 0 END) as active,
            SUM(CASE WHEN is_active = ? THEN 1 ELSE 0 END) as inactive
        ', [true, false])
            ->first();

        return response()->json([
            'success' => true,
            'message' => 'Customers retrieved successfully.',
            'data' => CustomerResource::collection($customers)
                ->response()
                ->getData(true)['data'],
            'meta' => [
                'current_page' => $customers->currentPage(),
                'last_page' => $customers->lastPage(),
                'per_page' => $customers->perPage(),
                'total' => $customers->total(),
            ],
            'stats' => [
                'total' => (int) $stats->total,
                'active' => (int) $stats->active,
                'inactive' => (int) $stats->inactive,
            ],
        ]);
    }

    /**
     * Store a new customer.
     */
    public function store(StoreCustomerRequest $request): JsonResponse
    {
        $this->authorize('create', Customer::class);

        $customer = Customer::create($request->validated());

        return response()->json([
            'success' => true,
            'message' => 'Customer created successfully.',
            'data' => (new CustomerResource($customer))->resolve($request),
        ], 201);
    }

    /**
     * Display a specific customer.
     */
    public function show(Request $request, Customer $customer): JsonResponse
    {
        $this->authorize('view', $customer);

        $customer->loadCount([
            'orders',

            'orders as pending_orders_count' => function ($query) {
                $query->where('status', 'pending');
            },

            'orders as completed_orders_count' => function ($query) {
                $query->where('status', 'completed');
            },

            'orders as cancelled_orders_count' => function ($query) {
                $query->where('status', 'cancelled');
            },
        ]);

        $customer->loadSum('orders', 'total');

        $customer->load([
            'orders' => function ($query) {
                $query->with('assignedUser')
                    ->latest('order_date')
                    ->latest('id')
                    ->limit(5);
            },
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Customer retrieved successfully.',
            'data' => [
                ...(new CustomerResource($customer))->resolve($request),

                'statistics' => [
                    'total_orders' => $customer->orders_count,
                    'pending_orders' => $customer->pending_orders_count,
                    'completed_orders' => $customer->completed_orders_count,
                    'cancelled_orders' => $customer->cancelled_orders_count,
                    'total_order_value' => number_format(
                        (float) ($customer->orders_sum_total ?? 0),
                        2,
                        '.',
                        ''
                    ),
                ],

                'recent_orders' => $customer->orders->map(function ($order) {
                    return [
                        'id' => $order->id,
                        'order_number' => $order->order_number,
                        'order_date' => $order->order_date?->toDateString(),
                        'status' => $order->status,
                        'priority' => $order->priority,
                        'total' => $order->total,
                        'assigned_user' => $order->assignedUser
                            ? [
                                'id' => $order->assignedUser->id,
                                'name' => $order->assignedUser->name,
                            ]
                            : null,
                    ];
                })->values(),
            ],
        ]);
    }

    /**
     * Update an existing customer.
     */
    public function update(
        UpdateCustomerRequest $request,
        Customer $customer
    ): JsonResponse {
        $this->authorize('update', $customer);

        $customer->update($request->validated());

        return response()->json([
            'success' => true,
            'message' => 'Customer updated successfully.',
            'data' => (new CustomerResource($customer->refresh()))
                ->resolve($request),
        ]);
    }

    /**
     * Deactivate a customer instead of permanently deleting it.
     */
    public function destroy(Customer $customer): JsonResponse
    {
        $this->authorize('delete', $customer);

        if (!$customer->is_active) {
            return response()->json([
                'success' => false,
                'message' => 'Customer is already inactive.',
            ], 422);
        }

        $customer->update([
            'is_active' => false,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Customer deactivated successfully.',
        ]);
    }

    /**
     * Get customer statistics.
     */
    public function statistics(): JsonResponse
    {
        $this->authorize('viewAny', Customer::class);

        $stats = Customer::query()
            ->selectRaw('
            COUNT(*) as total,
            SUM(CASE WHEN is_active = 1 THEN 1 ELSE 0 END) as active,
            SUM(CASE WHEN is_active = 0 THEN 1 ELSE 0 END) as inactive
        ')
            ->first();

        return response()->json([
            'success' => true,
            'message' => 'Customer statistics retrieved successfully.',
            'data' => [
                'total' => (int) $stats->total,
                'active' => (int) $stats->active,
                'inactive' => (int) $stats->inactive,
            ],
        ]);
    }
}