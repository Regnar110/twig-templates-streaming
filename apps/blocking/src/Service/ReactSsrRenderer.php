<?php

namespace App\Service;

use Symfony\Contracts\HttpClient\HttpClientInterface;

/**
 * Node.js SSR renderer — equivalent to limenius ServerReactRenderer + Vite bundle.
 */
final class ReactSsrRenderer
{
    public function __construct(
        private readonly HttpClientInterface $httpClient,
        private readonly string $ssrServerUrl,
    ) {
    }

    /**
     * @param array<string, mixed> $props
     */
    public function renderCatalog(array $props): string
    {
        $started = microtime(true);

        $response = $this->httpClient->request('POST', $this->ssrServerUrl, [
            'json' => ['props' => $props],
            'timeout' => 30,
        ]);

        $payload = $response->toArray(false);
        if (!isset($payload['html']) || !is_string($payload['html'])) {
            throw new \RuntimeException('Invalid SSR response from Node server.');
        }

        return $payload['html'];
    }
}
