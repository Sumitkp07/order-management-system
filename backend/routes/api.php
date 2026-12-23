
<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CustomerController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Authentication Routes
|--------------------------------------------------------------------------
*/

Route::prefix('auth')->group(function () {

    // Public routes
    Route::post('/login', [AuthController::class, 'login'])
        ->middleware('throttle:5,1');

    // Protected routes
    Route::middleware('auth:sanctum')->group(function () {

        Route::get('/me', [AuthController::class, 'me']);
        Route::post('/logout', [AuthController::class, 'logout']);

    });

});

/*
|--------------------------------------------------------------------------
| Customer Routes
|--------------------------------------------------------------------------
*/

Route::middleware('auth:sanctum')
    ->prefix('customers')
    ->controller(CustomerController::class)
    ->group(function () {

        Route::get('/', 'index');
        Route::post('/', 'store');

        Route::get('/{customer}', 'show');
        Route::put('/{customer}', 'update');
        Route::patch('/{customer}', 'update');

        Route::delete('/{customer}', 'destroy');

    });
