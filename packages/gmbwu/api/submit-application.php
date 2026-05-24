<?php
require_once __DIR__ . '/../includes/functions.php';
if ($_SERVER['REQUEST_METHOD'] !== 'POST') { http_response_code(405); exit('Method not allowed'); }
try {
    verify_csrf();
    requireFields(['full_name','ic_no','gender','date_of_join','date_of_birth','race','religion','nationality','home_address','employee_no','department_id','position','phone_no','emergency_contact']);
    if (empty($_POST['declaration_agreed'])) throw new RuntimeException('Declaration must be accepted.');
    $pdo = getPDO();
    $ic = sanitizeInput($_POST['ic_no']);
    $st = $pdo->prepare('SELECT id, application_id FROM union_members WHERE ic_no=?'); $st->execute([$ic]);
    if ($st->fetch()) throw new RuntimeException('An application with this IC number already exists.');
    $appId = generateApplicationId();
    $files = [
        'profile_photo' => uploadFile('profile_photo'),
        'ic_document' => uploadFile('ic_document'),
        'signature_file' => uploadFile('signature_file'),
        'supporting_document' => uploadFile('supporting_document'),
    ];
    if (!$files['ic_document']) throw new RuntimeException('IC copy is required.');
    if (!$files['signature_file']) throw new RuntimeException('Signature is required.');
    $sql='INSERT INTO union_members (application_id, full_name, ic_no, gender, date_of_join, date_of_birth, race, religion, nationality, home_address, employee_no, department_id, cost_centre, position, email, phone_no, emergency_contact, profile_photo, ic_document, signature_file, supporting_document, declaration_agreed, application_status) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,1,"pending")';
    $vals=[$appId, sanitizeInput($_POST['full_name']), $ic, sanitizeInput($_POST['gender']), $_POST['date_of_join'], $_POST['date_of_birth'], sanitizeInput($_POST['race']), sanitizeInput($_POST['religion']), sanitizeInput($_POST['nationality']), sanitizeInput($_POST['home_address']), sanitizeInput($_POST['employee_no']), (int)$_POST['department_id'], sanitizeInput($_POST['cost_centre']??''), sanitizeInput($_POST['position']), sanitizeInput($_POST['email']??''), sanitizeInput($_POST['phone_no']), sanitizeInput($_POST['emergency_contact']), $files['profile_photo'], $files['ic_document'], $files['signature_file'], $files['supporting_document']];
    $pdo->prepare($sql)->execute($vals); $memberId=(int)$pdo->lastInsertId();
    foreach ($files as $type=>$path) if ($path) $pdo->prepare('INSERT INTO uploaded_documents (member_id, doc_type, file_path) VALUES (?,?,?)')->execute([$memberId,$type,$path]);
    $member=getMember($memberId); $qr=generateQR($member); $pdo->prepare('UPDATE union_members SET qr_code=? WHERE id=?')->execute([$qr,$memberId]);
    $pdo->prepare('INSERT INTO office_use (member_id, accepted_rejected) VALUES (?,"pending")')->execute([$memberId]);
    $pdo->prepare('INSERT INTO notifications (member_id,type,message) VALUES (?,?,?)')->execute([$memberId,'submission','New membership application submitted.']);
    logActivity($memberId,'submitted','public','Application submitted online.');
    sendEmail($_POST['email'] ?? '', 'GMBWU Membership Application Received', "Thank you. Your GMBWU application ID is $appId. Use it to check your status online.");
    $pageTitle='Application Submitted'; include __DIR__.'/../includes/header.php'; ?>
    <section class="max-w-2xl mx-auto px-4 py-12"><div class="rounded-2xl shadow-lg border p-8 text-center"><h1 class="text-3xl font-extrabold text-brand">Application Submitted</h1><p class="mt-4 text-gray-600">Your membership application has been received.</p><div class="mt-6 rounded-xl bg-blue-50 p-5"><p class="text-sm text-gray-500">Application ID</p><p class="text-3xl font-extrabold tracking-wide"><?= e($appId) ?></p></div><img src="<?= e(app_url($qr)) ?>" alt="QR Code" class="mx-auto mt-6 h-40 w-40"><div class="mt-8 flex justify-center gap-3"><a class="px-5 py-3 rounded-xl bg-brand text-white" href="<?= e(app_url('status.php')) ?>">Check Status</a><a class="px-5 py-3 rounded-xl border" href="<?= e(app_url('index.php')) ?>">Home</a></div></div></section>
    <?php include __DIR__.'/../includes/footer.php';
} catch (Throwable $e) { http_response_code(400); $pageTitle='Submission Error'; include __DIR__.'/../includes/header.php'; ?><section class="max-w-2xl mx-auto px-4 py-12"><div class="rounded-2xl bg-red-50 text-red-800 p-8 border border-red-100"><h1 class="text-2xl font-bold">Submission Error</h1><p class="mt-3"><?= e($e->getMessage()) ?></p><a href="<?= e(app_url('register.php')) ?>" class="inline-block mt-6 px-5 py-3 rounded-xl bg-brand text-white">Return to Form</a></div></section><?php include __DIR__.'/../includes/footer.php'; }
