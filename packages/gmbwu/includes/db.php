<?php
if (session_status() === PHP_SESSION_NONE) session_start();

define('DB_HOST', getenv('GMBWU_DB_HOST') ?: 'localhost');
define('DB_NAME', getenv('GMBWU_DB_NAME') ?: 'gmbwu_db');
define('DB_USER', getenv('GMBWU_DB_USER') ?: 'root');
define('DB_PASS', getenv('GMBWU_DB_PASS') ?: '');
define('BASE_PATH', dirname(__DIR__));
define('UPLOAD_PATH', BASE_PATH . '/uploads');

function getPDO() {
    static $pdo = null;
    if ($pdo instanceof PDO) return $pdo;
    $dsn = 'mysql:host=' . DB_HOST . ';dbname=' . DB_NAME . ';charset=utf8mb4';
    $pdo = new PDO($dsn, DB_USER, DB_PASS, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);
    return $pdo;
}
