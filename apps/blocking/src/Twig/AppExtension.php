<?php

namespace App\Twig;

use App\Service\ReactSsrRenderer;
use App\Service\ViteAssetHelper;
use Twig\Extension\AbstractExtension;
use Twig\TwigFunction;

final class AppExtension extends AbstractExtension
{
    public function __construct(
        private readonly ReactSsrRenderer $reactSsrRenderer,
        private readonly ViteAssetHelper $viteAssetHelper,
    ) {
    }

    public function getFunctions(): array
    {
        return [
            new TwigFunction('react_catalog', [$this, 'renderReactCatalog'], ['is_safe' => ['html']]),
            new TwigFunction('vite_client_script', [$this->viteAssetHelper, 'clientScript'], ['is_safe' => ['html']]),
            new TwigFunction('vite_client_css', [$this->viteAssetHelper, 'clientCssTags'], ['is_safe' => ['html']]),
        ];
    }

    /**
     * @param array<string, mixed> $props
     */
    public function renderReactCatalog(array $props): string
    {
        return $this->reactSsrRenderer->renderCatalog($props);
    }
}
