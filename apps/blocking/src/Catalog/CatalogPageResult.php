<?php

namespace App\Catalog;

use Symfony\Component\HttpFoundation\RedirectResponse;

final class CatalogPageResult
{
    /**
     * @param array<string, mixed> $attributes
     */
    public function __construct(
        public readonly array $attributes,
        public readonly ?RedirectResponse $redirect = null,
        public readonly float $dataFetchMs = 0.0,
    ) {
    }
}
