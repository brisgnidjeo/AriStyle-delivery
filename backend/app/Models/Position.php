<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Position extends Model
{
    use HasFactory;

    protected $fillable = ['driver_id', 'latitude', 'longitude', 'accuracy'];

    public function driver()
    {
        return $this->belongsTo(Driver::class);
    }
}
