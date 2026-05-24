<?php
class PHPMailer {
    public $Subject = '';
    public $Body = '';
    public $From = 'no-reply@gmbwu.org';
    public $FromName = 'GMBWU Membership';
    private $to = [];
    public function isMail() {}
    public function setFrom($address, $name='') { $this->From = $address; $this->FromName = $name; }
    public function addAddress($address, $name='') { if ($address) $this->to[] = $address; }
    public function isHTML($bool=true) {}
    public function send() {
        if (!$this->to) return false;
        $headers = "From: {$this->FromName} <{$this->From}>\r\nMIME-Version: 1.0\r\nContent-Type: text/html; charset=UTF-8\r\n";
        return @mail(implode(',', $this->to), $this->Subject, $this->Body, $headers);
    }
}
