<?php require_once __DIR__.'/../includes/functions.php'; unset($_SESSION['admin_user']); session_regenerate_id(true); redirect(app_url('admin/login.php'));
