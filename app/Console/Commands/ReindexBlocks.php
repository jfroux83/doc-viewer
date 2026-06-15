<?php

namespace App\Console\Commands;

use App\Models\Block;
use App\Support\BlockIndexer;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;

#[Signature('blocks:reindex')]
#[Description('Rebuild the block_references search index from every block.')]
class ReindexBlocks extends Command
{
    public function handle(): int
    {
        $total = Block::count();

        if ($total === 0) {
            $this->info('No blocks to reindex.');

            return self::SUCCESS;
        }

        $bar = $this->output->createProgressBar($total);
        $bar->start();

        Block::query()->chunkById(200, function ($blocks) use ($bar): void {
            foreach ($blocks as $block) {
                BlockIndexer::sync($block);
                $bar->advance();
            }
        });

        $bar->finish();
        $this->newLine(2);
        $this->info("Reindexed {$total} block(s).");

        return self::SUCCESS;
    }
}
