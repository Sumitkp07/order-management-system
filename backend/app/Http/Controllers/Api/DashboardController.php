<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\DashboardResource;
use App\Services\DashboardService;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function __invoke(
        Request $request,
        DashboardService $dashboardService
    ) {
        $validated = $request->validate([
            'period' => [
                'sometimes',
                'required',
                'in:daily,weekly,monthly',
            ],
        ]);

        $user = $request->user();

        $canViewDashboard = $user->role?->permissions()
            ->where('slug', 'dashboard.view')
            ->exists() ?? false;

        abort_unless($canViewDashboard, 403, 'Unauthorized.');

        $data = $dashboardService->getDashboard(
            $validated['period'] ?? 'daily'
        );

        return DashboardResource::make($data);
    }
}