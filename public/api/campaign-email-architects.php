<?php
ini_set('display_errors', 0);
ini_set('log_errors', 1);
ini_set('error_log', __DIR__ . '/api_errors.log');
error_reporting(E_ALL);

require_once 'config.php';
require_once 'sendOrderEmail.php';

function architect_field($data, $key, $max) {
    $value = isset($data[$key]) ? trim((string) $data[$key]) : '';
    if (strlen($value) > $max) {
        $value = substr($value, 0, $max);
    }
    return $value;
}

function architect_email_exists($pdo, $email) {
    $stmt = $pdo->prepare('SELECT id FROM campaigns WHERE LOWER(email) = LOWER(?) LIMIT 1');
    $stmt->execute([$email]);
    return (bool) $stmt->fetch();
}

function reject_existing_architect_email() {
    http_response_code(409);
    echo json_encode(['error' => 'email_exists']);
    exit();
}

function sendArchitectEnquiry($data) {
    global $pdo;

    header('Content-Type: application/json');

    $name = architect_field($data, 'name', 120);
    $company = architect_field($data, 'company', 180);
    $email = architect_field($data, 'email', 180);
    $phone = architect_field($data, 'phone', 40);
    $town = architect_field($data, 'town', 120);
    $help = architect_field($data, 'help', 80);
    $project = architect_field($data, 'project', 180);
    $projectType = architect_field($data, 'projectType', 40);
    $collection = architect_field($data, 'collection', 80);
    $assistance = architect_field($data, 'assistance', 80);
    $message = architect_field($data, 'message', 4000);
    $campaign = architect_field($data, 'campaign', 80);
    $consent = !empty($data['consent']);
    $honeypot = architect_field($data, 'website', 200);

    if ($honeypot !== '') {
        http_response_code(200);
        echo json_encode(['message' => 'Enquiry received']);
        exit();
    }

    if ($name === '' || $company === '' || $email === '' || !$consent) {
        http_response_code(400);
        echo json_encode(['error' => 'Name, company, email and consent are required']);
        exit();
    }

    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        http_response_code(400);
        echo json_encode(['error' => 'Enter a valid email address']);
        exit();
    }

    $branches = array(
        'Cape Town (Paarden Eiland)',
        'Somerset West',
        'Paarl',
        'West Coast',
        'George',
        'Mossel Bay',
        'Pretoria (Menlyn Maine)',
        'Centurion',
        'Rustenburg',
        'Polokwane',
    );
    if (!in_array($town, $branches, true)) {
        http_response_code(400);
        echo json_encode(['error' => 'Choose a town or nearest branch']);
        exit();
    }

    $helpOptions = array('Samples', 'Quantities', 'Pricing', 'Delivery', 'General advice');
    if ($help !== '' && !in_array($help, $helpOptions, true)) {
        http_response_code(400);
        echo json_encode(['error' => 'Choose how we can help']);
        exit();
    }

    if (!in_array($projectType, array('Commercial', 'Residential'), true)) {
        http_response_code(400);
        echo json_encode(['error' => 'Choose a commercial or residential project']);
        exit();
    }

    $collections = array(
        'Eterea',
        'Cortina Stone',
        'Dolomia Stone',
        'Easy',
        'Beret',
        'Open to recommendations',
    );
    if ($collection !== '' && !in_array($collection, $collections, true)) {
        http_response_code(400);
        echo json_encode(['error' => 'Choose a collection']);
        exit();
    }

    $assistanceOptions = array(
        'Product samples',
        'Technical specifications',
        'Project quotation',
        'Product consultation',
    );
    if (!in_array($assistance, $assistanceOptions, true)) {
        http_response_code(400);
        echo json_encode(['error' => 'Choose how we can assist']);
        exit();
    }

    if ($phone === '') {
        $phone = 'Not provided';
    }

    $details = "Company: " . $company . "\n"
        . "Project name and location: " . ($project !== '' ? $project : 'Not provided') . "\n\n"
        . ($message !== '' ? $message : 'No further details provided.');

    $campaignKey = strtolower($campaign !== '' ? $campaign : 'architects');

    try {

        if (architect_email_exists($pdo, $email)) {
            reject_existing_architect_email();
        }

        $insert = $pdo->prepare('
            INSERT INTO campaigns
                (name, email, phone, branch, reason, type, collection, assistance, details, campaign)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ');
        $insert->execute([
            $name,
            $email,
            $phone,
            $town,
            $help !== '' ? $help : 'Not specified',
            $projectType,
            $collection !== '' ? $collection : 'Not specified',
            $assistance,
            $details,
            $campaignKey,
        ]);
        $enquiryId = $pdo->lastInsertId();
    } catch (PDOException $e) {
        if ((string) $e->getCode() === '23000') {
            reject_existing_architect_email();
        }
        error_log('Architect enquiry insert failed: ' . $e->getMessage());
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
                <h1>Architects project enquiry</h1>
            </div>
            <div class="order-details">
                <p><strong>Name:</strong> ' . $safe($name) . '</p>
                <p><strong>Architectural practice / Company:</strong> ' . $safe($company) . '</p>
                <p><strong>Email:</strong> ' . $safe($email) . '</p>
                <p><strong>Phone:</strong> ' . $safe($phone) . '</p>
                <p><strong>Town or branch:</strong> ' . $safe($town) . '</p>
                <p><strong>How can we help:</strong> ' . $safe($help !== '' ? $help : 'Not specified') . '</p>
                <p><strong>Project name and location:</strong> ' . $safe($project !== '' ? $project : 'Not provided') . '</p>
                <p><strong>Type of project:</strong> ' . $safe($projectType) . '</p>
                <p><strong>Collection of interest:</strong> ' . $safe($collection !== '' ? $collection : 'Not specified') . '</p>
                <p><strong>How we can assist:</strong> ' . $safe($assistance) . '</p>
                <p><strong>Project details:</strong><br>' . nl2br($safe($message !== '' ? $message : 'No further details provided.')) . '</p>
            </div>
        </div>
    </body>
    </html>';

    $subject = 'Architects project enquiry — ' . $name;
    error_log('Sending architect enquiry');
    $sent = sendSMTPEmail('websales@stiles.co.za', $subject, $htmlBody);

    if (!$sent) {
        if (!empty($enquiryId)) {
            $pdo->prepare('DELETE FROM campaigns WHERE id = ?')->execute([$enquiryId]);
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
                <p>Thank you for sharing your project requirements with Stiles. We look forward to exploring the possibilities with you.</p>
                <p>Our team is currently taking a short festive break and will be attending to project enquiries from Monday, 4 January 2027.</p>
                <p>Your enquiry has been received and will be followed up in the new year.</p>
                <p>In the meantime, we invite you to continue exploring our collections and gathering inspiration for your upcoming projects.</p>
                <p>Kind regards,<br>The Stiles Team</p>
            </div>
            <div class="footer">
                <p>Stiles</p>
            </div>
        </div>
    </body>
    </html>';

    $confirmationSubject = 'Thank you for reaching out | Architects | Stiles';
    $confirmationSent = sendSMTPEmail($email, $confirmationSubject, $confirmationBody);
    if (!$confirmationSent) {
        error_log('Architect enquiry saved for sales, but the confirmation email failed for ' . $email);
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

sendArchitectEnquiry($data);
