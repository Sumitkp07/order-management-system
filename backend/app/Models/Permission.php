<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Permission extends Model
{
    #[Fillable(['name','slug','description'])]

    ##############################################
    ## Relationships ##
    ##############################################

    public function roles(): BelongsToMany 
    {
        return $this->belongsToMany(Role::class);
    }
    
}
