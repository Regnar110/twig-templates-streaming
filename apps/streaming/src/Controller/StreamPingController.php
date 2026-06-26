<?php

namespace App\Controller;

use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\StreamedResponse;
use Symfony\Component\Routing\Attribute\Route;

final class StreamPingController extends AbstractController
{
    #[Route('/debug/stream-ping', name: 'debug_stream_ping')]
    public function ping(): StreamedResponse
    {
        $response = new StreamedResponse(function (): void {
            StreamedResponse::closeOutputBuffers(0, true);
            // Padding helps defeat proxy/FPM buffer thresholds (~4KB).
            echo str_repeat(' ', 4096);
            echo "<header class=\"site-header\">stream-ping layout</header>\n";
            echo "<footer class=\"site-footer\">stream-ping footer</footer>\n";
            flush();
            usleep(2_000_000);
            echo "<main>body after delay</main>\n";
            flush();
        });

        $response->headers->set('X-Accel-Buffering', 'no');
        $response->headers->set('Content-Type', 'text/html; charset=UTF-8');

        return $response;
    }
}
