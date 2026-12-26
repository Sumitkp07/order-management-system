<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Order\AddOrderNoteRequest;
use App\Http\Requests\Order\IndexOrderRequest;
use App\Http\Requests\Order\StoreOrderRequest;
use App\Http\Requests\Order\UpdateOrderRequest;
use App\Http\Requests\Order\UpdateOrderStatusRequest;
use App\Http\Resources\OrderActivityResource;
use App\Http\Resources\OrderResource;
use App\Models\Order;
use App\Services\OrderService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class OrderController extends Controller
{
    public function __construct(
        private readonly OrderService $orderService
    ) {
    }

    /**
     * Display a listing of orders.
     */
    public function index(IndexOrderRequest $request)
    {
        $this->authorize('viewAny', Order::class);

        $user = $request->user();
        $filters = $request->validated();

        $canViewAll = $user->role
                ?->permissions()
            ->where('slug', 'orders.view_all')
            ->exists() ?? false;

        $query = Order::query()
            ->with([
                'customer',
                'assignedUser',
                'creator',
                'items',
            ]);

        // Staff and assigned-only users see their own orders.
        if (!$canViewAll) {
            $query->where('assigned_to', $user->id);
        }

        if (!empty($filters['search'])) {
            $search = $filters['search'];

            $query->where(function ($q) use ($search) {
                $q->where('order_number', 'like', "%{$search}%")
                    ->orWhereHas('customer', function ($customerQuery) use ($search) {
                        $customerQuery
                            ->where('name', 'like', "%{$search}%")
                            ->orWhere('email', 'like', "%{$search}%");
                    });
            });
        }

        if (!empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        if (!empty($filters['priority'])) {
            $query->where('priority', $filters['priority']);
        }

        if (!empty($filters['customer_id'])) {
            $query->where('customer_id', $filters['customer_id']);
        }

        // Only users with view-all permission can filter by another assignee.
        if ($canViewAll && !empty($filters['assigned_to'])) {
            $query->where('assigned_to', $filters['assigned_to']);
        }

        if (!empty($filters['date_from'])) {
            $query->whereDate('order_date', '>=', $filters['date_from']);
        }

        if (!empty($filters['date_to'])) {
            $query->whereDate('order_date', '<=', $filters['date_to']);
        }

        $orders = $query
            ->latest()
            ->paginate($filters['per_page'] ?? 15)
            ->withQueryString();

        return OrderResource::collection($orders);
    }

    /**
     * Store a newly created order.
     */
    public function store(StoreOrderRequest $request)
    {
        $this->authorize('create', Order::class);

        $order = $this->orderService->create(
            $request->validated(),
            $request->user()
        );

        return OrderResource::make($order)
            ->response()
            ->setStatusCode(201);
    }

    /**
     * Display the specified order.
     */
    public function show(Order $order)
    {
        $this->authorize('view', $order);

        $order->load([
            'customer',
            'assignedUser',
            'creator',
            'items',
        ]);

        return new OrderResource($order);
    }

    /**
     * Update the specified order.
     */
    public function update(UpdateOrderRequest $request, Order $order)
    {
        $this->authorize('update', $order);

        $data = $request->validated();

        // Assignment has a separate permission.
        if (
            array_key_exists('assigned_to', $data)
            && (int) $data['assigned_to'] !== (int) $order->assigned_to
        ) {
            $this->authorize('assign', $order);
        }

        $updatedOrder = $this->orderService->update(
            $order,
            $data,
            $request->user()
        );

        return new OrderResource($updatedOrder);
    }

    ################################################
    ## Soft delete the specified order.##
    ################################################

    public function destroy(Order $order)
    {
        $this->authorize('delete', $order);

        $user = request()->user();

        DB::transaction(function () use ($order, $user) {
            $lockedOrder = Order::query()
                ->lockForUpdate()
                ->findOrFail($order->id);

            $lockedOrder->activities()->create([
                'user_id' => $user->id,
                'action' => 'order.deleted',
                'description' => 'Order was deleted.',
                'properties' => [
                    'order_number' => $lockedOrder->order_number,
                ],
            ]);

            $lockedOrder->delete();
        });

        return response()->json([
            'message' => 'Order deleted successfully.',
        ]);
    }

    ################################################
    ## Change order status. ##
    ################################################
    public function changeStatus(UpdateOrderStatusRequest $request, Order $order)
    {
        $this->authorize('changeStatus', $order);

        $updatedOrder = $this->orderService->changeStatus(
            $order,
            $request->validated('status'),
            $request->user(),
            $request->validated('remarks')
        );

        return new OrderResource($updatedOrder);
    }

    ################################################
    ## Add a note to the specified order. ##
    ################################################
    public function addNote(AddOrderNoteRequest $request, Order $order)
    {
        $this->authorize('addNote', $order);

        $activity = $order->activities()->create([
            'user_id' => $request->user()->id,
            'action' => 'order.note_added',
            'description' => $request->validated('note'),
        ]);

        $activity->load('user');

        return (new OrderActivityResource($activity))
            ->response()
            ->setStatusCode(201);
    }

    ###########################################################
    ## Display the activity timeline of the specified order. ## 
    ###########################################################
    public function activities(Order $order)
    {
        $this->authorize('viewActivity', $order);

        $activities = $order->activities()
            ->with('user')
            ->latest()
            ->paginate(20);

        return OrderActivityResource::collection($activities);
    }
}