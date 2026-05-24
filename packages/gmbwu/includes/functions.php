<?php
require_once __DIR__ . '/db.php';

function app_url($path = '') {
    $base = rtrim(str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'] ?? '/')), '/');
    if (basename($base) === 'admin' || basename($base) === 'api') $base = rtrim(dirname($base), '/');
    return ($base === '' ? '' : $base) . '/' . ltrim($path, '/');
}
function e($value) { return htmlspecialchars((string)$value, ENT_QUOTES, 'UTF-8'); }
function sanitizeInput($value) { return trim(strip_tags((string)$value)); }
function csrf_token() { if (empty($_SESSION['csrf_token'])) $_SESSION['csrf_token'] = bin2hex(random_bytes(32)); return $_SESSION['csrf_token']; }
function csrf_field() { return '<input type="hidden" name="csrf_token" value="'.e(csrf_token()).'">'; }
function verify_csrf() { $t = $_POST['csrf_token'] ?? $_SERVER['HTTP_X_CSRF_TOKEN'] ?? ''; if (!$t || !hash_equals($_SESSION['csrf_token'] ?? '', $t)) { http_response_code(403); exit('Invalid CSRF token.'); } }
function statusBadge($status) { $map=['pending'=>'bg-yellow-100 text-yellow-800','approved'=>'bg-green-100 text-green-800','rejected'=>'bg-red-100 text-red-800']; return '<span class="px-3 py-1 rounded-full text-xs font-semibold '.($map[$status] ?? 'bg-gray-100 text-gray-800').'">'.ucfirst(e($status)).'</span>'; }
function departments($fallback = true) {
    try { return getPDO()->query('SELECT * FROM departments ORDER BY name')->fetchAll(); }
    catch (Throwable $e) { return $fallback ? [['id'=>1,'name'=>'Administration'],['id'=>2,'name'=>'Operations'],['id'=>3,'name'=>'Finance'],['id'=>4,'name'=>'Human Resources'],['id'=>5,'name'=>'Maintenance']] : []; }
}
function generateApplicationId() {
    $pdo = getPDO();
    do { $id = 'GMBWU-' . str_pad((string)random_int(0, 99999), 5, '0', STR_PAD_LEFT); $st=$pdo->prepare('SELECT id FROM union_members WHERE application_id=?'); $st->execute([$id]); }
    while ($st->fetch());
    return $id;
}
function ensureUploadDirs() { foreach ([UPLOAD_PATH, UPLOAD_PATH.'/qr'] as $d) if (!is_dir($d)) mkdir($d, 0755, true); }
function uploadFile($field, $subdir = '') {
    if (empty($_FILES[$field]) || $_FILES[$field]['error'] === UPLOAD_ERR_NO_FILE) return null;
    $f = $_FILES[$field];
    if ($f['error'] !== UPLOAD_ERR_OK) throw new RuntimeException('Upload failed for ' . $field);
    if ($f['size'] > 2 * 1024 * 1024) throw new RuntimeException('File too large for ' . $field . ' (max 2MB).');
    $finfo = new finfo(FILEINFO_MIME_TYPE); $mime = $finfo->file($f['tmp_name']);
    $allowed = ['image/jpeg'=>'jpg','image/png'=>'png','image/gif'=>'gif','application/pdf'=>'pdf'];
    if (!isset($allowed[$mime])) throw new RuntimeException('Invalid file type for ' . $field . '. Only JPG, PNG, GIF and PDF allowed.');
    ensureUploadDirs();
    $dir = UPLOAD_PATH . ($subdir ? '/' . trim($subdir, '/') : ''); if (!is_dir($dir)) mkdir($dir, 0755, true);
    $name = bin2hex(random_bytes(16)) . '.' . $allowed[$mime];
    $dest = $dir . '/' . $name;
    if (!move_uploaded_file($f['tmp_name'], $dest)) throw new RuntimeException('Could not store uploaded file.');
    return 'uploads' . ($subdir ? '/' . trim($subdir, '/') : '') . '/' . $name;
}
function generateQR($member) {
    require_once BASE_PATH . '/vendor/phpqrcode/qrlib.php'; ensureUploadDirs();
    $payload = "GMBWU\nApplication: {$member['application_id']}\nName: {$member['full_name']}\nIC: {$member['ic_no']}\nStatus: {$member['application_status']}";
    $pngPath = BASE_PATH . '/uploads/qr/' . $member['application_id'] . '.png';
    $svgPath = BASE_PATH . '/uploads/qr/' . $member['application_id'] . '.svg';
    QRcode::svg($payload, $svgPath, QR_ECLEVEL_M, 5, 2);
    if (extension_loaded('gd')) {
        QRcode::png($payload, $pngPath, QR_ECLEVEL_M, 5, 2);
    } elseif (function_exists('exec') && exec('which convert 2>/dev/null')) {
        exec('convert ' . escapeshellarg($svgPath) . ' ' . escapeshellarg($pngPath) . ' 2>/dev/null');
    }
    if (file_exists($pngPath)) return 'uploads/qr/' . $member['application_id'] . '.png';
    return 'uploads/qr/' . $member['application_id'] . '.svg';
}
function sendEmail($to, $subject, $body) {
    if (!$to || !filter_var($to, FILTER_VALIDATE_EMAIL)) return false;
    require_once BASE_PATH . '/vendor/phpmailer/PHPMailer.php';
    $mail = new PHPMailer(); $mail->isMail(); $mail->setFrom('no-reply@gmbwu.org', 'GMBWU Membership'); $mail->addAddress($to); $mail->isHTML(true); $mail->Subject = $subject; $mail->Body = nl2br($body);
    return $mail->send();
}
function logActivity($memberId, $action, $performedBy = null, $details = null) {
    try { $st=getPDO()->prepare('INSERT INTO application_logs (member_id, action, performed_by, details) VALUES (?,?,?,?)'); $st->execute([$memberId,$action,$performedBy,$details]); } catch (Throwable $e) {}
}
function getMember($idOrApp) {
    $sql = 'SELECT m.*, d.name department_name FROM union_members m LEFT JOIN departments d ON d.id=m.department_id WHERE ' . (is_numeric($idOrApp) ? 'm.id=?' : 'm.application_id=?');
    $st = getPDO()->prepare($sql); $st->execute([$idOrApp]); return $st->fetch();
}
function requireFields($fields) { foreach ($fields as $f) if (!isset($_POST[$f]) || trim((string)$_POST[$f]) === '') throw new RuntimeException('Please complete all required fields. Missing: ' . str_replace('_',' ', $f)); }
function redirect($url) { header('Location: ' . $url); exit; }
function publicFileUrl($path) { return app_url($path ?: ''); }
function isImagePath($path) { return preg_match('/\.(jpe?g|png|gif)$/i', (string)$path); }
