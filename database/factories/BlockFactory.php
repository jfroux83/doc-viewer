<?php

namespace Database\Factories;

use App\Models\Block;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Block>
 */
class BlockFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'workflow_id' => \App\Models\Workflow::factory(),
            'type' => fake()->randomElement(['route', 'controller', 'reactPage', 'component', 'service', 'model']),
            'label' => fake()->words(2, true),
            'position_x' => fake()->numberBetween(0, 800),
            'position_y' => fake()->numberBetween(0, 600),
            'attributes' => [],
        ];
    }
}
