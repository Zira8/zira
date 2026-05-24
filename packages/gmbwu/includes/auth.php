<?php
require_once __DIR__ . '/functions.php';
function is_admin_logged_in() { return !empty($_SESSION['admin_user']); }
function require_admin() { if (!is_admin_logged_in()) redirect(app_url('admin/login.php')); }
function current_admin_name() { return $_SESSION['admin_user']['name'] ?? $_SESSION['admin_user']['username'] ?? 'Admin'; }
