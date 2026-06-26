<?php

namespace App\Service;

final class ViteAssetHelper
{
    private ?array $manifest = null;

    public function __construct(
        private readonly string $manifestPath,
        private readonly string $publicBasePath,
    ) {
    }

    public function clientScript(): string
    {
        $manifest = $this->loadManifest();
        $entry = $manifest['src/client-entry.tsx'] ?? null;
        if (!$entry || !isset($entry['file'])) {
            return '';
        }

        return sprintf('<script type="module" src="%s/%s"></script>', rtrim($this->publicBasePath, '/'), $entry['file']);
    }

    public function clientCssTags(): string
    {
        $manifest = $this->loadManifest();
        $entry = $manifest['src/client-entry.tsx'] ?? null;
        if (!$entry || empty($entry['css'])) {
            return '';
        }

        $tags = [];
        foreach ($entry['css'] as $cssFile) {
            $tags[] = sprintf('<link rel="stylesheet" href="%s/%s">', rtrim($this->publicBasePath, '/'), $cssFile);
        }

        return implode("\n    ", $tags);
    }

    /**
     * @return array<string, mixed>
     */
    private function loadManifest(): array
    {
        if (null !== $this->manifest) {
            return $this->manifest;
        }

        if (!is_file($this->manifestPath)) {
            return $this->manifest = [];
        }

        $json = file_get_contents($this->manifestPath);
        if (false === $json) {
            return $this->manifest = [];
        }

        /** @var array<string, mixed> $decoded */
        $decoded = json_decode($json, true) ?: [];

        return $this->manifest = $decoded;
    }
}
