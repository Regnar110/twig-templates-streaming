<?php

namespace App\Controller;

use App\Catalog\CatalogPageBuilder;
use App\Service\CatalogDataProvider;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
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

        $result = $this->catalogPageBuilder->build($request, 'blocking');
        if ($result->redirect !== null) {
            return $result->redirect;
        }

        $content = $this->twig->render('catalog/index.html.twig', $result->attributes);

        $response = new Response($content);
        $response->headers->set(
            'Server-Timing',
            sprintf(
                'data-fetch;dur=%.2f, total;dur=%.2f',
                $result->dataFetchMs,
                CatalogDataProvider::elapsedMs($started),
            ),
        );
        $response->headers->set('X-Demo-Mode', 'blocking');

        return $response;
    }
}
