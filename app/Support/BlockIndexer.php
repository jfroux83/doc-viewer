<?php

namespace App\Support;

use App\Models\Block;

class BlockIndexer
{
    /**
     * Maps a block attribute key to the reference type it produces in the
     * searchable index. Keys not listed here are not indexed.
     *
     * @var array<string, string>
     */
    private const KEY_TYPES = [
        'table' => 'table',
        'columns' => 'field',
        'fields' => 'field',
        'relations' => 'relation',
        'permissions' => 'permission',
        'class' => 'class',
        'method' => 'method',
        'methods' => 'method',
        'calls' => 'method',
        'model' => 'model',
        'event' => 'event',
        'name' => 'name',
        'uri' => 'uri',
        'props' => 'prop',
        'cases' => 'case',
        'functions' => 'function',
        'keys' => 'config_key',
        'queue' => 'queue',
        'command' => 'command',
        'signature' => 'command',
    ];

    /**
     * Rebuild a block's reference index from its current attributes + label.
     */
    public static function sync(Block $block): void
    {
        $block->references()->delete();

        $references = self::references($block);

        if ($references !== []) {
            $block->references()->createMany($references);
        }
    }

    /**
     * Flatten the searchable values for a block into reference rows.
     *
     * @return list<array{reference_type: string, value: string}>
     */
    public static function references(Block $block): array
    {
        $references = [];
        $seen = [];

        $add = function (string $type, mixed $value) use (&$references, &$seen): void {
            $value = is_string($value) ? trim($value) : (is_scalar($value) ? (string) $value : '');

            if ($value === '') {
                return;
            }

            $key = $type.'|'.$value;

            if (! isset($seen[$key])) {
                $seen[$key] = true;
                $references[] = ['reference_type' => $type, 'value' => $value];
            }
        };

        $add('label', (string) $block->label);

        $attributes = $block->attributes ?? [];

        foreach (self::KEY_TYPES as $attributeKey => $type) {
            if (! array_key_exists($attributeKey, $attributes)) {
                continue;
            }

            $value = $attributes[$attributeKey];

            foreach (is_array($value) ? $value : [$value] as $item) {
                $add($type, $item);
            }
        }

        return $references;
    }
}
