<?php

namespace App\Models;

use App\Observers\BlockObserver;
use Illuminate\Database\Eloquent\Attributes\ObservedBy;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;

#[ObservedBy(BlockObserver::class)]
class Block extends Model
{
    /** @use HasFactory<\Database\Factories\BlockFactory> */
    use HasFactory;

    /**
     * @var list<string>
     */
    protected $fillable = [
        'workflow_id',
        'uuid',
        'type',
        'label',
        'position_x',
        'position_y',
        'attributes',
    ];

    protected static function booted(): void
    {
        static::creating(function (Block $block): void {
            if (empty($block->uuid)) {
                $block->uuid = (string) Str::uuid();
            }
        });
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'position_x' => 'float',
            'position_y' => 'float',
            'attributes' => 'array',
        ];
    }

    /**
     * @return BelongsTo<Workflow, $this>
     */
    public function workflow(): BelongsTo
    {
        return $this->belongsTo(Workflow::class);
    }

    /**
     * @return HasMany<BlockReference, $this>
     */
    public function references(): HasMany
    {
        return $this->hasMany(BlockReference::class);
    }

    /**
     * Connections where this block is the source.
     *
     * @return HasMany<Connection, $this>
     */
    public function outgoingConnections(): HasMany
    {
        return $this->hasMany(Connection::class, 'source_block_id');
    }

    /**
     * Connections where this block is the target.
     *
     * @return HasMany<Connection, $this>
     */
    public function incomingConnections(): HasMany
    {
        return $this->hasMany(Connection::class, 'target_block_id');
    }
}
