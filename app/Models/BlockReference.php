<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class BlockReference extends Model
{
    /**
     * @var list<string>
     */
    protected $fillable = [
        'block_id',
        'reference_type',
        'value',
    ];

    /**
     * @return BelongsTo<Block, $this>
     */
    public function block(): BelongsTo
    {
        return $this->belongsTo(Block::class);
    }
}
