<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit;
}

@set_time_limit(180);
@ini_set('memory_limit', '256M');

$configFile = __DIR__ . '/config.php';
if (!is_file($configFile)) {
    http_response_code(503);
    echo json_encode(['error' => 'Virtual try-on is not configured on this server.']);
    exit;
}

$config = require $configFile;
$apiKey = trim((string)($config['apiKey'] ?? ''));
if ($apiKey === '') {
    http_response_code(503);
    echo json_encode(['error' => 'Virtual try-on is not configured on this server.']);
    exit;
}

$raw = file_get_contents('php://input');
$payload = json_decode($raw ?: '', true);
if (!is_array($payload)) {
    http_response_code(400);
    echo json_encode(['error' => 'Invalid JSON body']);
    exit;
}

$personImageBase64 = (string)($payload['personImageBase64'] ?? '');
$personMimeType = (string)($payload['personMimeType'] ?? 'image/jpeg');
$styleImageUrl = trim((string)($payload['styleImageUrl'] ?? ''));
$styleImageBase64 = (string)($payload['styleImageBase64'] ?? '');
$styleMimeType = (string)($payload['styleMimeType'] ?? 'image/jpeg');
$segmentationType = isset($payload['segmentationType']) ? (int)$payload['segmentationType'] : 2;
if ($segmentationType < 0 || $segmentationType > 2) {
    $segmentationType = 2;
}

if ($personImageBase64 === '' || ($styleImageUrl === '' && $styleImageBase64 === '')) {
    http_response_code(400);
    echo json_encode(['error' => 'personImageBase64 and either styleImageUrl or styleImageBase64 are required']);
    exit;
}

try {
    $personBuf = decode_base64_image($personImageBase64);
    $personCt = normalize_content_type($personMimeType, 'image/jpeg');
    $personImageUrl = upload_image_bytes($personBuf, $apiKey, $personCt);

    if ($styleImageBase64 !== '') {
        $styleBuf = decode_base64_image($styleImageBase64);
        $styleCt = normalize_content_type($styleMimeType, 'image/jpeg');
    } else {
        [$styleBuf, $styleCt] = fetch_outfit_buffer($styleImageUrl);
    }
    $outfitImageUrl = upload_image_bytes($styleBuf, $apiKey, $styleCt);

    $tryJson = lightx_post(
        'https://api.lightxeditor.com/external/api/v2/aivirtualtryon',
        $apiKey,
        [
            'imageUrl' => $personImageUrl,
            'styleImageUrl' => $outfitImageUrl,
            'outfitImageUrl' => $outfitImageUrl,
            'segmentationType' => $segmentationType,
        ]
    );

    $orderId = (string)($tryJson['body']['orderId'] ?? '');
    if ($orderId === '') {
        throw new RuntimeException('No order id from try-on service');
    }

    $outputUrl = poll_order_output($orderId, $apiKey);
    echo json_encode(['outputUrl' => $outputUrl]);
} catch (Throwable $e) {
    http_response_code(502);
    echo json_encode(['error' => $e->getMessage() ?: 'Virtual try-on failed']);
}

function decode_base64_image(string $value): string
{
    $clean = preg_replace('#^data:[^;]+;base64,#', '', $value) ?? $value;
    $decoded = base64_decode($clean, true);
    if ($decoded === false || $decoded === '') {
        throw new RuntimeException('Invalid base64 image');
    }
    if (strlen($decoded) > 5242880) {
        throw new RuntimeException('Image exceeds 5 MB');
    }
    return $decoded;
}

function normalize_content_type(string $mime, string $fallback): string
{
    return stripos($mime, 'png') !== false ? 'image/png' : $fallback;
}

function fetch_outfit_buffer(string $styleImageUrl): array
{
    if ($styleImageUrl === '') {
        throw new RuntimeException('Missing outfit image URL');
    }

    if (str_starts_with($styleImageUrl, '/')) {
        $scheme = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? 'https' : 'http';
        $host = $_SERVER['HTTP_HOST'] ?? 'tryon.sprectexai.com';
        $styleImageUrl = $scheme . '://' . $host . $styleImageUrl;
    }

    $ch = curl_init($styleImageUrl);
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_FOLLOWLOCATION => true,
        CURLOPT_TIMEOUT => 45,
    ]);
    $buffer = curl_exec($ch);
    $status = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $mime = (string)curl_getinfo($ch, CURLINFO_CONTENT_TYPE);
    $error = curl_error($ch);
    curl_close($ch);

    if ($buffer === false || $status >= 400) {
        throw new RuntimeException('Could not fetch outfit image' . ($error ? ": $error" : " ($status)"));
    }

    return [$buffer, normalize_content_type($mime, 'image/jpeg')];
}

function lightx_post(string $url, string $apiKey, array $payload): array
{
    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_POST => true,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_HTTPHEADER => [
            'Content-Type: application/json',
            'x-api-key: ' . $apiKey,
        ],
        CURLOPT_POSTFIELDS => json_encode($payload),
        CURLOPT_TIMEOUT => 60,
    ]);
    $body = curl_exec($ch);
    $status = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $error = curl_error($ch);
    curl_close($ch);

    if ($body === false) {
        throw new RuntimeException('LightX request failed' . ($error ? ": $error" : ''));
    }

    $json = json_decode($body, true);
    if (!is_array($json)) {
        throw new RuntimeException("LightX returned non-JSON ($status)");
    }
    if ($status >= 400 || (int)($json['statusCode'] ?? 0) !== 2000) {
        $message = (string)($json['message'] ?? $json['error'] ?? 'LightX request failed');
        throw new RuntimeException($message);
    }

    return $json;
}

function upload_image_bytes(string $buffer, string $apiKey, string $contentType): string
{
    $init = lightx_post(
        'https://api.lightxeditor.com/external/api/v2/uploadImageUrl',
        $apiKey,
        [
            'uploadType' => 'imageUrl',
            'size' => strlen($buffer),
            'contentType' => $contentType,
        ]
    );

    $putUrl = (string)($init['body']['uploadImage'] ?? '');
    $finalUrl = (string)($init['body']['imageUrl'] ?? '');
    if ($putUrl === '' || $finalUrl === '') {
        throw new RuntimeException('uploadImageUrl response missing uploadImage or imageUrl');
    }

    $ch = curl_init($putUrl);
    curl_setopt_array($ch, [
        CURLOPT_CUSTOMREQUEST => 'PUT',
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_HTTPHEADER => ['Content-Type: ' . $contentType],
        CURLOPT_POSTFIELDS => $buffer,
        CURLOPT_TIMEOUT => 60,
    ]);
    $putBody = curl_exec($ch);
    $status = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);

    if ($putBody === false || $status >= 400) {
        throw new RuntimeException("Image PUT upload failed: HTTP $status");
    }

    return $finalUrl;
}

function poll_order_output(string $orderId, string $apiKey): string
{
    $last = null;
    for ($attempt = 0; $attempt < 30; $attempt++) {
        sleep(3);
        $json = lightx_post(
            'https://api.lightxeditor.com/external/api/v2/order-status',
            $apiKey,
            ['orderId' => $orderId]
        );
        $last = $json;
        $body = is_array($json['body'] ?? null) ? $json['body'] : [];
        $status = strtolower(trim((string)($body['status'] ?? '')));
        if ($status === 'failed') {
            throw new RuntimeException('Virtual try-on could not be completed');
        }
        foreach (['output', 'outputUrl', 'result', 'imageUrl', 'url'] as $key) {
            $value = $body[$key] ?? null;
            if (is_string($value) && preg_match('#^https?://#i', $value)) {
                return $value;
            }
        }
    }

    throw new RuntimeException('Try-on timed out. Last status: ' . json_encode($last));
}
