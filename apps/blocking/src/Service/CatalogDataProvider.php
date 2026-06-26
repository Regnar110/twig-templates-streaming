<?php

namespace App\Service;

final class CatalogDataProvider
{
    private const CATEGORIES = ['Elektronika', 'Dom', 'Ogród', 'Moda', 'Sport', 'Książki'];

    public function __construct(
        private readonly int $delayMs,
        private readonly int $productCount,
    ) {
    }

    /**
     * @return list<array{id: int, name: string, price: float, category: string}>
     */
    public function getHeavyCatalog(): array
    {
        $started = microtime(true);

        // Simulates slow DB/API fetch before React SSR can start.
        if ($this->delayMs > 0) {
            usleep($this->delayMs * 1000);
        }

        $products = [];
        for ($i = 1; $i <= $this->productCount; ++$i) {
            $category = self::CATEGORIES[$i % count(self::CATEGORIES)];
            $products[] = [
                'id' => $i,
                'name' => sprintf('Produkt #%d — %s premium', $i, $category),
                'price' => round(9.99 + ($i % 97) * 3.17, 2),
                'category' => $category,
                'manufacturerId' => 100 + ($i % 12),
                'manufacturerName' => sprintf('Producent %d', 100 + ($i % 12)),
            ];
        }

        return $products;
    }

    public function getDelayMs(): int
    {
        return $this->delayMs;
    }

    public static function elapsedMs(float $startedAt): float
    {
        return round((microtime(true) - $startedAt) * 1000, 2);
    }
}
