<?php

use App\Http\Controllers\CategoryController;
use App\Http\Controllers\ProjectController;
use App\Http\Controllers\SearchController;
use App\Http\Controllers\WorkflowController;
use Illuminate\Support\Facades\Route;

Route::get('/', fn () => redirect()->route('projects.index'));

Route::get('search', [SearchController::class, 'index'])->name('search');

Route::resource('projects', ProjectController::class)->except(['create', 'edit']);

Route::resource('projects.workflows', WorkflowController::class)
    ->shallow()
    ->only(['store', 'show', 'update', 'destroy']);

Route::put('workflows/{workflow}/canvas', [WorkflowController::class, 'updateCanvas'])
    ->name('workflows.canvas.update');

Route::resource('projects.categories', CategoryController::class)
    ->shallow()
    ->only(['store', 'update', 'destroy']);
