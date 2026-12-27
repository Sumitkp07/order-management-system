<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CustomerController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\EmployeeController;
use App\Http\Controllers\Api\OrderController;
use App\Http\Controllers\Api\ProductController;
use Illuminate\Support\Facades\Route;

#########################################################
## Public Routes ##
#########################################################

Route::prefix('auth')
    ->controller(AuthController::class)
    ->group(function () {

        Route::post('/login', 'login')
            ->middleware('throttle:5,1');

    });

#########################################################
## Protected Routes ##
#########################################################

Route::middleware('auth:sanctum')->group(function () {


    #########################################################
    ## Authentication Routes ##
    #########################################################

    Route::prefix('auth')
        ->controller(AuthController::class)
        ->group(function () {

            Route::get('/me', 'me');
            Route::post('/logout', 'logout');

        });

    #########################################################
    ## Customer Management ##
    #########################################################
    Route::get('/customers/statistics', [CustomerController::class, 'statistics']);
    Route::apiResource('customers', CustomerController::class);

    #########################################################
    ## Product Management ##
    #########################################################

    Route::apiResource('products', ProductController::class);

    #########################################################
    ## Order Management ##
    #########################################################

    Route::post('/orders/{order}/notes', [OrderController::class, 'addNote']);

    Route::get('/orders/{order}/activities', [OrderController::class, 'activities']);

    Route::patch('/orders/{order}/status', [OrderController::class, 'changeStatus']);

    Route::apiResource('orders', OrderController::class);

    #########################################################
    ## Dashboard Api's ##
    #########################################################
    Route::get('/dashboard', DashboardController::class);

    Route::get('/employees', [EmployeeController::class, 'index']);

});