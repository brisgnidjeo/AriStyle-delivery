<?php

namespace App\Http\Controllers;

use App\Models\Delivery;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class DeliveryController extends Controller
{
    /**
     * Display a listing of the resource.
     * Can be filtered by driver_id via query param ?driver_id=1
     */
    public function index(Request $request)
    {
        $query = Delivery::with('driver');

        if ($request->has('driver_id')) {
            $query->where('driver_id', $request->driver_id);
        }
        
        // Filter by status if needed
        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        return $query->latest()->get();
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'customer_name' => 'required|string|max:255',
            'address' => 'required|string|max:255',
            'lat' => 'nullable|numeric',
            'lng' => 'nullable|numeric',
        ]);

        if ($validator->fails()) {
            return response()->json($validator->errors(), 422);
        }

        $delivery = Delivery::create($request->all());

        return response()->json($delivery, 201);
    }

    /**
     * Display the specified resource.
     */
    public function show($id)
    {
        return Delivery::with('driver')->findOrFail($id);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, $id)
    {
        $delivery = Delivery::findOrFail($id);
        
        $validator = Validator::make($request->all(), [
            'status' => 'in:pending,assigned,picked_up,delivered,cancelled',
            'driver_id' => 'nullable|exists:drivers,id',
            'proof_photo' => 'nullable|string',
            'proof_signature' => 'nullable|string',
            'proof_qr' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return response()->json($validator->errors(), 422);
        }

        $delivery->update($request->all());

        // Update Driver Status logic
        if ($delivery->driver_id) {
            $driver = \App\Models\Driver::find($delivery->driver_id);
            if ($driver) {
                if (in_array($request->status, ['assigned', 'picked_up'])) {
                    $driver->update(['status' => 'busy']);
                } elseif (in_array($request->status, ['delivered', 'cancelled'])) {
                    $driver->update(['status' => 'active']);
                }
            }
        }

        return response()->json($delivery);
    }

    public function destroy($id)
    {
        Delivery::destroy($id);
        return response()->json(null, 204);
    }

    /**
     * Get summary statistics for the dashboard
     */
    public function stats()
    {
        return response()->json([
            'total_deliveries' => Delivery::count(),
            'pending_deliveries' => Delivery::where('status', 'pending')->count(),
            'active_deliveries' => Delivery::whereIn('status', ['assigned', 'picked_up'])->count(),
            'completed_deliveries' => Delivery::where('status', 'delivered')->count(),
            'total_drivers' => \App\Models\Driver::count(),
            'active_drivers' => \App\Models\Driver::where('status', 'active')->count(),
            'recent_deliveries' => Delivery::with('driver')->latest()->take(5)->get(),
            'total_revenue' => Delivery::where('status', 'delivered')->count() * 25 // Simulé 25€ par course
        ]);
    }
}
