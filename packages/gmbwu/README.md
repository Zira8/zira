# GMBWU Membership Registration & Management System

Plain PHP 7.4+ membership portal for cPanel/Hostinger shared hosting. No framework, Composer, Node.js, or build step is required.

## Installation on cPanel/Hostinger

1. Upload the full `packages/gmbwu/` directory contents to your hosting public directory, or to a subfolder such as `public_html/gmbwu/`.
2. Create a MySQL database and user in cPanel/Hostinger.
3. Import `database/schema.sql` using phpMyAdmin.
4. Edit `includes/db.php` and set database credentials, or define environment variables:
   - `GMBWU_DB_HOST`
   - `GMBWU_DB_NAME`
   - `GMBWU_DB_USER`
   - `GMBWU_DB_PASS`
5. Ensure `uploads/` and `uploads/qr/` are writable. Recommended permissions: `755`; use `777` only if required by your host.
6. Open `index.php` in your browser.

## Default admin login

- URL: `admin/login.php`
- Username: `admin`
- Password: `admin123`

Change the password immediately after deployment by updating the `admin_users.password_hash` value with a new `password_hash()` bcrypt value.

## Directory overview

- `index.php`, `register.php`, `status.php`, `contact.php` — public pages
- `admin/` — authenticated admin dashboard and application management
- `api/` — form submission, status update, delete, export and status check endpoints
- `includes/` — database, shared functions, session auth, common layout
- `uploads/` — member documents and generated QR images
- `vendor/` — included PHP PDF, mail and QR libraries
- `database/schema.sql` — complete MySQL schema and seed data

## Security notes

All database writes use PDO prepared statements, forms include CSRF tokens, uploaded files are restricted to images/PDF under 2MB, duplicate IC numbers are blocked, and admin access is session-based.
