<?php
ini_set('display_errors', 0);
ini_set('log_errors', 1);
ini_set('error_log', __DIR__ . '/api_errors.log');
error_reporting(E_ALL);

require_once 'config.php';
require_once 'sendOrderEmail.php';

function campaign_enquiry_field($data, $key, $max) {
    $value = isset($data[$key]) ? trim((string) $data[$key]) : '';
    if (strlen($value) > $max) {
        $value = substr($value, 0, $max);
    }
    return $value;
}

function ensure_campaigns_table($pdo) {
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS campaigns (
            id INT AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(120) NOT NULL,
            email VARCHAR(180) NOT NULL,
            phone VARCHAR(40) NOT NULL,
            branch VARCHAR(120) NOT NULL,
            reason VARCHAR(80) NOT NULL,
            type VARCHAR(40) NOT NULL,
            details TEXT NOT NULL,
            campaign VARCHAR(80) NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            UNIQUE KEY uniq_campaign_email (email)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ");
}

function campaign_email_exists($pdo, $email) {
    $stmt = $pdo->prepare('SELECT id FROM campaigns WHERE LOWER(email) = LOWER(?) LIMIT 1');
    $stmt->execute([$email]);
    return (bool) $stmt->fetch();
}

function reject_existing_campaign_email() {
    http_response_code(409);
    echo json_encode(['error' => 'email_exists']);
    exit();
}

function sendCampaignEnquiry($data) {
    global $pdo;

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

    $campaignKey = strtolower($campaign !== '' ? $campaign : 'twiggy');
    $campaignLabel = $campaignKey === 'twiggy' ? 'Twiggy' : $campaign;

    try {
        ensure_campaigns_table($pdo);

        if (campaign_email_exists($pdo, $email)) {
            reject_existing_campaign_email();
        }

        $insert = $pdo->prepare('
            INSERT INTO campaigns (name, email, phone, branch, reason, type, details, campaign)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ');
        $insert->execute([
            $name,
            $email,
            $phone,
            $town,
            $help,
            $projectType,
            $message,
            $campaignKey,
        ]);
        $campaignId = $pdo->lastInsertId();
    } catch (PDOException $e) {
        if ((string) $e->getCode() === '23000') {
            reject_existing_campaign_email();
        }
        error_log('Campaign enquiry insert failed: ' . $e->getMessage());
        http_response_code(500);
        echo json_encode(['error' => 'We could not send your enquiry. Please try again.']);
        exit();
    }

    $safe = function ($value) {
        return htmlspecialchars($value, ENT_QUOTES, 'UTF-8');
    };

    $htmlBody = '
    <!DOCTYPE html>
    <html>
    <head>
        <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #1a1a1a; color: white; padding: 20px; text-align: center; }
            .order-details { background-color: #f9f9f9; padding: 20px; margin: 20px 0; }
            .footer { text-align: center; margin-top: 20px; font-size: 12px; color: #666; }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1>' . $safe($campaignLabel) . ' consultant enquiry</h1>
            </div>
            <div class="order-details">
                <p><strong>Name:</strong> ' . $safe($name) . '</p>
                <p><strong>Email:</strong> ' . $safe($email) . '</p>
                <p><strong>Phone:</strong> ' . $safe($phone) . '</p>
                <p><strong>Town or branch:</strong> ' . $safe($town !== '' ? $town : 'Not provided') . '</p>
                <p><strong>Help with:</strong> ' . $safe($help !== '' ? $help : 'Not provided') . '</p>
                <p><strong>Type of project:</strong> ' . $safe($projectType) . '</p>
                <p><strong>Project details:</strong><br>' . nl2br($safe($message)) . '</p>
            </div>
        </div>
    </body>
    </html>';

    $subject = $campaignLabel . ' consultant enquiry — ' . $name;
    error_log('Sending campaign enquiry for ' . $campaignLabel);
    $sent = sendSMTPEmail('websales@stiles.co.za', $subject, $htmlBody);

    if (!$sent) {
        if (!empty($campaignId)) {
            $pdo->prepare('DELETE FROM campaigns WHERE id = ?')->execute([$campaignId]);
        }
        http_response_code(500);
        echo json_encode(['error' => 'We could not send your enquiry. Please try again.']);
        exit();
    }

    $confirmationBody = '
    <!DOCTYPE html>
    <html>
    <head>
        <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #1a1a1a; color: white; padding: 20px; text-align: center; }
            .order-details { background-color: #f9f9f9; padding: 20px; margin: 20px 0; }
            .footer { text-align: center; margin-top: 20px; font-size: 12px; color: #666; }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1>Thank you for reaching out</h1>
            </div>
            <div class="order-details">
                <p>Thank you for getting in touch with Stiles.</p>
                <p>We are delighted that you are considering our collections for your upcoming project and look forward to assisting you with your specification requirements.</p>
                <p>Our team is currently taking a short festive break and will be attending to all project enquiries from Monday, 4 January 2027.</p>
                <p>Your enquiry has been received and will be followed up in the new year.</p>
                <p>We wish you a wonderful festive season and look forward to bringing your design vision to life in 2027.</p>
                <p>Kind regards,<br>The Stiles Team</p>
            </div>
            <div class="footer">
                <p>Stiles</p>
            </div>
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
