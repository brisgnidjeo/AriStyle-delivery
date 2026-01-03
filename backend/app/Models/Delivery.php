<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Delivery extends Model
{
    use HasFactory;

    protected $fillable = [
        'customer_name',
        'address',
        'lat',
        'lng',
        'status',
        'driver_id'
    ];

    public function driver()
    {
        return $this->belongsTo(Driver::class);
    }
}
