<?php

namespace App\Controller;

use App\Service\CatalogDataProvider;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\Routing\Attribute\Route;

final class DebugController extends AbstractController
{
    public function __construct(
        private readonly CatalogDataProvider $catalogDataProvider,
    ) {
    }

    #[Route('/debug/timing', name: 'debug_timing')]
    public function timing(): JsonResponse
    {
        $started = microtime(true);
        $catalog = $this->catalogDataProvider->getHeavyCatalog();
        $dataFetchMs = CatalogDataProvider::elapsedMs($started);

        $response = new JsonResponse([
            'mode' => $this->getParameter('demo.mode'),
            'catalog_delay_ms_configured' => $this->catalogDataProvider->getDelayMs(),
            'product_count' => count($catalog),
            'timings_ms' => [
                'data_fetch' => $dataFetchMs,
                'total' => CatalogDataProvider::elapsedMs($started),
            ],
            'note' => 'For streaming /catalog, TTFB reflects layout shell; this endpoint measures full data fetch.',
        ]);

        $response->headers->set('Server-Timing', sprintf('data-fetch;dur=%.2f, total;dur=%.2f', $dataFetchMs, CatalogDataProvider::elapsedMs($started)));

        return $response;
    }
}
