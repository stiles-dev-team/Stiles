<?php
ini_set('display_errors', 0);
ini_set('log_errors', 1);
ini_set('error_log', __DIR__ . '/api_errors.log');
error_reporting(E_ALL);

require_once 'sendOrderEmail.php';

function campaign_enquiry_field($data, $key, $max) {
    $value = isset($data[$key]) ? trim((string) $data[$key]) : '';
    if (strlen($value) > $max) {
        $value = substr($value, 0, $max);
    }
    return $value;
}

function sendCampaignEnquiry($data) {
    header('Content-Type: application/json');

    $name = campaign_enquiry_field($data, 'name', 120);
    $email = campaign_enquiry_field($data, 'email', 180);
    $phone = campaign_enquiry_field($data, 'phone', 40);
    $town = campaign_enquiry_field($data, 'town', 120);
    $help = campaign_enquiry_field($data, 'help', 80);
    $projectType = campaign_enquiry_field($data, 'projectType', 40);
    $message = campaign_enquiry_field($data, 'message', 4000);
    $campaign = campaign_enquiry_field($data, 'campaign', 80);
    $honeypot = campaign_enquiry_field($data, 'website', 200);

    if ($honeypot !== '') {
        http_response_code(200);
        echo json_encode(['message' => 'Enquiry received']);
        exit();
    }

    if ($name === '' || $email === '' || $phone === '' || $message === '') {
        http_response_code(400);
        echo json_encode(['error' => 'Name, email, phone and project details are required']);
        exit();
    }

    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        http_response_code(400);
        echo json_encode(['error' => 'Enter a valid email address']);
        exit();
    }

    if (!in_array($projectType, array('Commercial', 'Residential'), true)) {
        http_response_code(400);
        echo json_encode(['error' => 'Choose a commercial or residential project']);
        exit();
    }

    $campaignLabel = $campaign !== '' ? $campaign : 'Twiggy';
    $safe = function ($value) {
        return htmlspecialchars($value, ENT_QUOTES, 'UTF-8');
    };

    $htmlBody = '
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
</head>
<body style="font-family:Arial,sans-serif;line-height:1.6;color:#111;">
  <div style="max-width:600px;margin:0 auto;padding:24px;">
    <h1 style="font-size:22px;margin:0 0 16px;">' . $safe($campaignLabel) . ' consultant enquiry</h1>
    <p><strong>Name:</strong> ' . $safe($name) . '</p>
    <p><strong>Email:</strong> ' . $safe($email) . '</p>
    <p><strong>Phone:</strong> ' . $safe($phone) . '</p>
    <p><strong>Town or branch:</strong> ' . $safe($town !== '' ? $town : 'Not provided') . '</p>
    <p><strong>Help with:</strong> ' . $safe($help !== '' ? $help : 'Not provided') . '</p>
    <p><strong>Type of project:</strong> ' . $safe($projectType) . '</p>
    <p><strong>Project details:</strong><br>' . nl2br($safe($message)) . '</p>
  </div>
</body>
</html>';

    $subject = $campaignLabel . ' consultant enquiry — ' . $name;
    error_log('Sending campaign enquiry for ' . $campaignLabel);
    $sent = sendSMTPEmail('websales@stiles.co.za', $subject, $htmlBody);

    if (!$sent) {
        http_response_code(500);
        echo json_encode(['error' => 'We could not send your enquiry. Please try again.']);
        exit();
    }

    $collectionUrl = 'https://stiles.co.za/campaigns/twiggy';
    $confirmationBody = '
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
</head>
<body style="font-family:Arial,sans-serif;line-height:1.6;color:#111;margin:0;padding:0;">
  <div style="max-width:600px;margin:0 auto;padding:32px 24px;">
    <p style="margin:0 0 16px;">Hi ' . $safe($name) . ',</p>
    <p style="margin:0 0 16px;">Thank you for reaching out to us. Our sales staff will be in touch with you shortly.</p>
    <p style="margin:28px 0;">
      <a href="' . $safe($collectionUrl) . '" style="display:inline-block;background:#000000;color:#ffffff;text-decoration:none;font-weight:700;letter-spacing:0.04em;text-transform:uppercase;padding:14px 28px;border-radius:999px;">View the Twiggy collection</a>
    </p>
    <p style="margin:0;color:#333;">Stiles</p>
  </div>
</body>
</html>';

    $confirmationSubject = 'Thank you for reaching out | ' . $campaignLabel . ' | Stiles';
    $confirmationSent = sendSMTPEmail($email, $confirmationSubject, $confirmationBody);
    if (!$confirmationSent) {
        error_log('Campaign enquiry saved for sales, but the confirmation email failed for ' . $email);
    }

    http_response_code(200);
    echo json_encode(['message' => 'Enquiry received']);
    exit();
}

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Content-Type: application/json');
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit();
}

$data = json_decode(file_get_contents('php://input'), true);

if (!is_array($data)) {
    header('Content-Type: application/json');
    http_response_code(400);
    echo json_encode(['error' => 'Invalid JSON data']);
    exit();
}

sendCampaignEnquiry($data);
