<?php
require_once __DIR__.'/../includes/auth.php';
require_admin();
header('Content-Type: application/vnd.ms-excel');
header('Content-Disposition: attachment; filename="gmbwu-applications.xls"');
$where=[]; $p=[];
if(!empty($_GET['status'])) { $where[]='m.application_status=?'; $p[]=sanitizeInput($_GET['status']); }
if(!empty($_GET['department_id'])) { $where[]='m.department_id=?'; $p[]=(int)$_GET['department_id']; }
if(!empty($_GET['search'])) { $s='%'.sanitizeInput($_GET['search']).'%'; $where[]='(m.full_name LIKE ? OR m.application_id LIKE ? OR m.ic_no LIKE ?)'; $p[]=$s; $p[]=$s; $p[]=$s; }
if(!empty($_GET['from'])) { $where[]='DATE(m.submitted_at)>=?'; $p[]=sanitizeInput($_GET['from']); }
if(!empty($_GET['to'])) { $where[]='DATE(m.submitted_at)<=?'; $p[]=sanitizeInput($_GET['to']); }
$sql='SELECT m.*, d.name department_name FROM union_members m LEFT JOIN departments d ON d.id=m.department_id'.($where?' WHERE '.implode(' AND ',$where):'').' ORDER BY m.submitted_at DESC';
$st=getPDO()->prepare($sql); $st->execute($p);
echo '<table border="1"><tr><th>Application ID</th><th>Name</th><th>IC</th><th>Employee No</th><th>Department</th><th>Phone</th><th>Email</th><th>Status</th><th>Submitted</th></tr>';
while($r=$st->fetch()) echo '<tr><td>'.e($r['application_id']).'</td><td>'.e($r['full_name']).'</td><td>'.e($r['ic_no']).'</td><td>'.e($r['employee_no']).'</td><td>'.e($r['department_name']).'</td><td>'.e($r['phone_no']).'</td><td>'.e($r['email']).'</td><td>'.e($r['application_status']).'</td><td>'.e($r['submitted_at']).'</td></tr>';
echo '</table>';
