<?php

namespace App\Controller;

use App\Service\CatalogDataProvider;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;

final class CatalogController extends AbstractController
{
    public function __construct(
        private readonly CatalogDataProvider $catalogDataProvider,
    ) {
    }

    #[Route('/', name: 'home')]
    #[Route('/catalog', name: 'catalog')]
    public function index(): Response
    {
        $started = microtime(true);

        $catalog = $this->catalogDataProvider->getHeavyCatalog();
        $dataFetchMs = CatalogDataProvider::elapsedMs($started);

        $response = $this->render('catalog/index.html.twig', [
            'catalog' => $catalog,
            'react_props' => ['products' => $catalog],
            'mode' => 'blocking',
        ]);

        $response->headers->set('Server-Timing', sprintf('data-fetch;dur=%.2f, total;dur=%.2f', $dataFetchMs, CatalogDataProvider::elapsedMs($started)));
        $response->headers->set('X-Demo-Mode', 'blocking');

        return $response;
    }
}
