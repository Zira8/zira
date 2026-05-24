CREATE DATABASE IF NOT EXISTS gmbwu_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE gmbwu_db;

CREATE TABLE IF NOT EXISTS admin_users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(150) DEFAULT NULL,
  role ENUM('admin','staff') NOT NULL DEFAULT 'admin',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS departments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL UNIQUE,
  description TEXT DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS union_members (
  id INT AUTO_INCREMENT PRIMARY KEY,
  application_id VARCHAR(20) NOT NULL UNIQUE,
  membership_no VARCHAR(60) DEFAULT NULL,
  full_name VARCHAR(180) NOT NULL,
  ic_no VARCHAR(40) NOT NULL UNIQUE,
  gender ENUM('Male','Female','Other') NOT NULL,
  date_of_join DATE NOT NULL,
  date_of_birth DATE NOT NULL,
  race VARCHAR(80) NOT NULL,
  religion VARCHAR(80) NOT NULL,
  nationality VARCHAR(80) NOT NULL,
  home_address TEXT NOT NULL,
  employee_no VARCHAR(80) NOT NULL,
  department_id INT DEFAULT NULL,
  cost_centre VARCHAR(80) DEFAULT NULL,
  position VARCHAR(120) NOT NULL,
  email VARCHAR(160) DEFAULT NULL,
  phone_no VARCHAR(40) NOT NULL,
  emergency_contact VARCHAR(160) NOT NULL,
  profile_photo VARCHAR(255) DEFAULT NULL,
  ic_document VARCHAR(255) DEFAULT NULL,
  signature_file VARCHAR(255) DEFAULT NULL,
  supporting_document VARCHAR(255) DEFAULT NULL,
  declaration_agreed TINYINT(1) NOT NULL DEFAULT 0,
  application_status ENUM('pending','approved','rejected') NOT NULL DEFAULT 'pending',
  remarks TEXT DEFAULT NULL,
  approved_by VARCHAR(120) DEFAULT NULL,
  approved_date DATETIME DEFAULT NULL,
  qr_code VARCHAR(255) DEFAULT NULL,
  submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_union_department FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE SET NULL,
  INDEX idx_status (application_status),
  INDEX idx_submitted (submitted_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS uploaded_documents (
  id INT AUTO_INCREMENT PRIMARY KEY,
  member_id INT NOT NULL,
  doc_type VARCHAR(60) NOT NULL,
  file_path VARCHAR(255) NOT NULL,
  uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_docs_member FOREIGN KEY (member_id) REFERENCES union_members(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS office_use (
  id INT AUTO_INCREMENT PRIMARY KEY,
  member_id INT NOT NULL UNIQUE,
  accepted_rejected ENUM('accepted','rejected','pending') DEFAULT 'pending',
  membership_no VARCHAR(60) DEFAULT NULL,
  remarks TEXT DEFAULT NULL,
  approved_by VARCHAR(120) DEFAULT NULL,
  hon_secretary VARCHAR(120) DEFAULT NULL,
  approval_date DATE DEFAULT NULL,
  CONSTRAINT fk_office_member FOREIGN KEY (member_id) REFERENCES union_members(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS application_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  member_id INT DEFAULT NULL,
  action VARCHAR(80) NOT NULL,
  performed_by VARCHAR(120) DEFAULT NULL,
  details TEXT DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_logs_member FOREIGN KEY (member_id) REFERENCES union_members(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS notifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  member_id INT NOT NULL,
  type VARCHAR(60) NOT NULL,
  message TEXT NOT NULL,
  is_read TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_notifications_member FOREIGN KEY (member_id) REFERENCES union_members(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS settings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  `key` VARCHAR(100) NOT NULL UNIQUE,
  `value` TEXT DEFAULT NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO admin_users (username, password_hash, name, email, role) VALUES
('admin', '$2y$12$ABifaoC0rm7YEhXi6Iutue8Ki8RkU/7jwiHxLId1eiDv4vVsOOAia', 'System Administrator', 'admin@gmbwu.org', 'admin')
ON DUPLICATE KEY UPDATE username=username;

INSERT INTO departments (name, description) VALUES
('Administration', 'Administrative and clerical employees'),
('Operations', 'Operations and field personnel'),
('Finance', 'Finance, accounting and payroll'),
('Human Resources', 'HR and employee relations'),
('Maintenance', 'Maintenance, technical and facilities')
ON DUPLICATE KEY UPDATE name=VALUES(name);

INSERT INTO settings (`key`, `value`) VALUES
('union_name', 'GMBWU'),
('contact_email', 'info@gmbwu.org'),
('contact_phone', '+60 00-000 0000'),
('office_address', 'GMBWU Union Office, Malaysia')
ON DUPLICATE KEY UPDATE `value`=VALUES(`value`);
