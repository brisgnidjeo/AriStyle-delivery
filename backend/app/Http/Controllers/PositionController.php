<?php

namespace App\Http\Controllers;

use App\Models\Position;
use App\Models\Driver;
use Illuminate\Http\Request;

class PositionController extends Controller
{
    /**
     * Store a new position entry.
     */
    public function store(Request $request)
    {
        $request->validate([
            'driver_id' => 'required|exists:drivers,id',
            'latitude' => 'required|numeric',
            'longitude' => 'required|numeric',
            'accuracy' => 'nullable|numeric',
        ]);

        $position = Position::create($request->all());

        return response()->json($position, 201);
    }

    /**
     * Get the latest positions of all drivers.
     */
    public function latest()
    {
        // For each driver, get their most recent position
        $drivers = Driver::all();
        $positions = [];

        foreach ($drivers as $driver) {
            $latestPosition = Position::where('driver_id', $driver->id)
                ->latest()
                ->first();
            
            if ($latestPosition) {
                // Merge driver info with position
                $latestPosition->driver = $driver;
                $positions[] = $latestPosition;
            } else {
                // If no position history, provide a placeholder or skip
                // For this demo, we'll skip drivers without positions
            }
        }

        return response()->json($positions);
    }

    /**
     * Get the position history for a specific driver.
     */
    public function history($driverId)
    {
        $history = Position::where('driver_id', $driverId)
            ->latest()
            ->limit(50)
            ->get();

        return response()->json($history);
    }
}
