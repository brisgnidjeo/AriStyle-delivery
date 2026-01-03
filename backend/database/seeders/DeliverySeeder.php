<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Delivery;
use App\Models\Driver;

class DeliverySeeder extends Seeder
{
    /**
     * Run the database seeds.
     *
     * @return void
     */
    public function run()
    {
        // Get the driver 'Ahmed' we created earlier
        $driver = Driver::where('email', 'ahmed.driver@example.com')->first();
        $driverId = $driver ? $driver->id : null;

        Delivery::create([
            'customer_name' => 'Sophie Martin',
            'address' => '10 Rue de la République, Paris',
            'lat' => 48.864716,
            'lng' => 2.349014,
            'status' => 'pending',
            'driver_id' => $driverId // Assigned to Ahmed
        ]);

        Delivery::create([
            'customer_name' => 'Pierre Durand',
            'address' => '25 Avenue des Champs-Élysées, Paris',
            'lat' => 48.869792,
            'lng' => 2.307824,
            'status' => 'delivered',
            'driver_id' => $driverId
        ]);

        Delivery::create([
            'customer_name' => 'Lucas Bernard',
            'address' => 'Tour Eiffel, Paris',
            'lat' => 48.858370,
            'lng' => 2.294481,
            'status' => 'pending',
            'driver_id' => null // Unassigned
        ]);
    }
}
