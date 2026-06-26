<?php

namespace App\Controller;

use App\Catalog\CatalogPageBuilder;
use App\Service\CatalogDataProvider;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;
use Symfony\Component\Routing\Attribute\Route;
use Twig\Environment;

final class CatalogController extends AbstractController
{
    public function __construct(
        private readonly CatalogPageBuilder $catalogPageBuilder,
        private readonly Environment $twig,
    ) {
    }

    #[Route('/', name: 'home')]
    #[Route('/catalog', name: 'catalog')]
    public function index(Request $request): Response
    {
        $started = microtime(true);

        $earlyRedirect = $this->catalogPageBuilder->resolveEarlyRedirect($request);
        if ($earlyRedirect !== null) {
            return $earlyRedirect;
        }

        $response = new StreamedResponse(function () use ($request): void {
            $this->disableOutputBuffering();

            foreach ($this->twig->load('catalog/streaming_shell.html.twig')->stream(
                $this->catalogPageBuilder->shellAttributes('streaming'),
            ) as $chunk) {
                echo $chunk;
            }

            echo str_repeat(' ', 4096);
            StreamedResponse::closeOutputBuffers(0, true);
            flush();

            $result = $this->catalogPageBuilder->build($request, 'streaming');
            if ($result->redirect !== null) {
                echo '<script>window.location.replace(' . json_encode($result->redirect->getTargetUrl(), JSON_THROW_ON_ERROR) . ');</script>';

                return;
            }

            foreach ($this->twig->load('catalog/streaming_body.html.twig')->stream($result->attributes) as $chunk) {
                echo $chunk;
                flush();
            }
        });

        $response->headers->set('X-Accel-Buffering', 'no');
        $response->headers->set('Cache-Control', 'no-cache, must-revalidate');
        $response->headers->set('X-Demo-Mode', 'streaming');
        $response->headers->set(
            'Server-Timing',
            sprintf('shell;desc="layout-first", total;dur=%.2f', CatalogDataProvider::elapsedMs($started)),
        );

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
