<?php

namespace App\Controller;

use App\Service\CatalogDataProvider;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\StreamedResponse;
use Symfony\Component\Routing\Attribute\Route;
use Twig\Environment;

final class CatalogController extends AbstractController
{
    public function __construct(
        private readonly CatalogDataProvider $catalogDataProvider,
        private readonly Environment $twig,
    ) {
    }

    #[Route('/', name: 'home')]
    #[Route('/catalog', name: 'catalog')]
    public function index(): StreamedResponse
    {
        $started = microtime(true);

        $response = new StreamedResponse(function (): void {
            $this->disableOutputBuffering();

            // Phase 1: layout shell (header + footer)
            foreach ($this->twig->load('catalog/streaming_shell.html.twig')->stream([
                'mode' => 'streaming',
            ]) as $chunk) {
                echo $chunk;
            }

            // Padding defeats FPM/nginx buffer thresholds (~4KB).
            echo str_repeat(' ', 4096);
            StreamedResponse::closeOutputBuffers(0, true);
            flush();

            // Phase 2: heavy data fetch + React SSR body
            $dataStarted = microtime(true);
            $catalog = $this->catalogDataProvider->getHeavyCatalog();
            $dataFetchMs = CatalogDataProvider::elapsedMs($dataStarted);

            foreach ($this->twig->load('catalog/streaming_body.html.twig')->stream([
                'catalog' => $catalog,
                'react_props' => ['products' => $catalog],
                'data_fetch_ms' => $dataFetchMs,
            ]) as $chunk) {
                echo $chunk;
                flush();
            }
        });

        $response->headers->set('X-Accel-Buffering', 'no');
        $response->headers->set('Cache-Control', 'no-cache, must-revalidate');
        $response->headers->set('X-Demo-Mode', 'streaming');
        $response->headers->set('Server-Timing', sprintf('shell;desc="layout-first", total;dur=%.2f', CatalogDataProvider::elapsedMs($started)));

        return $response;
    }

    private function disableOutputBuffering(): void
    {
        while (ob_get_level() > 0) {
            ob_end_flush();
        }
        @ini_set('output_buffering', '0');
        @ini_set('zlib.output_compression', '0');
    }
}
