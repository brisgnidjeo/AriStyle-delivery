<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Driver;

class DriverSeeder extends Seeder
{
    /**
     * Run the database seeds.
     *
     * @return void
     */
    public function run()
    {
        Driver::create([
            'first_name' => 'Ahmed',
            'last_name' => 'Ben Ali',
            'email' => 'ahmed.driver@example.com',
            'phone' => '0611223344',
            'status' => 'active',
            'rating' => 4.8,
            'deliveries_completed' => 150
        ]);
        
        Driver::create([
            'first_name' => 'Karim',
            'last_name' => 'Benzema',
            'email' => 'kb9@example.com',
            'phone' => '0699887766',
            'status' => 'busy',
            'rating' => 5.0,
            'deliveries_completed' => 300
        ]);
    }
}
