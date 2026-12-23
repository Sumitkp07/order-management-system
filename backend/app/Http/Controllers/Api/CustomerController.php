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
            ->paginate(15)
            ->withQueryString();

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

        return response()->json([
            'success' => true,
            'message' => 'Customer retrieved successfully.',
            'data' => (new CustomerResource($customer))->resolve($request),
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
}