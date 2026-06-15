<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Connection extends Model
{
    /**
     * @var list<string>
     */
    protected $fillable = [
        'workflow_id',
        'source_block_id',
        'target_block_id',
        'source_handle',
        'target_handle',
        'label',
    ];

    /**
     * @return BelongsTo<Workflow, $this>
     */
    public function workflow(): BelongsTo
    {
        return $this->belongsTo(Workflow::class);
    }

    /**
     * @return BelongsTo<Block, $this>
     */
    public function sourceBlock(): BelongsTo
    {
        return $this->belongsTo(Block::class, 'source_block_id');
    }

    /**
     * @return BelongsTo<Block, $this>
     */
    public function targetBlock(): BelongsTo
    {
        return $this->belongsTo(Block::class, 'target_block_id');
    }
}
