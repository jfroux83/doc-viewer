<?php

namespace App\Observers;

use App\Models\Block;
use App\Support\BlockIndexer;

class BlockObserver
{
    /**
     * Rebuild the search index whenever a block is created or updated.
     * (Deleting a block cascades its references at the DB level.)
     */
    public function saved(Block $block): void
    {
        BlockIndexer::sync($block);
    }
}
