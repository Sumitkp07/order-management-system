<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class EmployeeController extends Controller
{
    /**
     * List employees for order assignment and filtering.
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();

        $canViewAllOrders = $user->role?->permissions()
            ->where('slug', 'orders.view_all')
            ->exists() ?? false;

        abort_unless($canViewAllOrders, 403);

        $employees = User::query()
            ->with('role:id,name,slug')
            ->whereHas('role', function ($query) {
                $query->whereIn('slug', [
                    'admin',
                    'manager',
                    'staff',
                ]);
            })
            ->orderBy('name')
            ->get(['id', 'name', 'role_id']);

        return response()->json([
            'success' => true,
            'message' => 'Employees retrieved successfully.',
            'data' => $employees->map(fn ($employee) => [
                'id' => $employee->id,
                'name' => $employee->name,
                'role' => $employee->role?->name,
            ]),
        ]);
    }
}