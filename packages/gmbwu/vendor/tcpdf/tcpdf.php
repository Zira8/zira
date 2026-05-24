<?php
class TCPDF {
    private $pages = [];
    private $current = [];
    public function __construct($orientation='P', $unit='mm', $format='A4') {}
    public function SetCreator($c) {}
    public function SetAuthor($a) {}
    public function SetTitle($t) {}
    public function SetMargins($l, $t, $r) {}
    public function AddPage() { if ($this->current) $this->pages[] = $this->current; $this->current = []; }
    public function SetFont($family, $style='', $size=12) {}
    public function Ln($h=null) { $this->current[] = ''; }
    public function Cell($w, $h=0, $txt='', $border=0, $ln=0, $align='', $fill=false, $link='') { $this->current[] = (string)$txt; }
    public function MultiCell($w, $h, $txt, $border=0, $align='L', $fill=false, $ln=1) { foreach (explode("\n", wordwrap((string)$txt, 95)) as $line) $this->current[] = $line; }
    public function Image($file, $x='', $y='', $w=0, $h=0, $type='', $link='', $align='', $resize=false, $dpi=300, $palign='', $ismask=false, $imgmask=false, $border=0, $fitbox=false, $hidden=false, $fitonpage=false) { if ($file) $this->current[] = '[Image: '.basename($file).']'; }
    private function esc($s) { return str_replace(['\\','(',')'], ['\\\\','\\(','\\)'], $s); }
    public function Output($name='document.pdf', $dest='I') {
        if ($this->current || !$this->pages) $this->pages[] = $this->current;
        $objects = []; $pagesKids = []; $objNo = 3;
        foreach ($this->pages as $page) {
            $content = "BT /F1 11 Tf 50 790 Td 14 TL\n";
            foreach ($page as $line) $content .= '(' . $this->esc($line) . ") Tj T*\n";
            $content .= "ET";
            $contentObj = $objNo++; $pageObj = $objNo++;
            $objects[$contentObj] = "<< /Length ".strlen($content)." >>\nstream\n$content\nendstream";
            $objects[$pageObj] = "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 1 0 R >> >> /Contents $contentObj 0 R >>";
            $pagesKids[] = "$pageObj 0 R";
        }
        $objects[1] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>";
        $objects[2] = "<< /Type /Pages /Kids [".implode(' ', $pagesKids)."] /Count ".count($pagesKids)." >>";
        $catalogNo = $objNo; $objects[$catalogNo] = "<< /Type /Catalog /Pages 2 0 R >>";
        ksort($objects); $pdf = "%PDF-1.4\n"; $xref = [0 => "0000000000 65535 f \n"];
        foreach ($objects as $n=>$body) { $xref[$n] = sprintf("%010d 00000 n \n", strlen($pdf)); $pdf .= "$n 0 obj\n$body\nendobj\n"; }
        $start = strlen($pdf); $pdf .= "xref\n0 ".(max(array_keys($objects))+1)."\n";
        for ($i=0; $i<=max(array_keys($objects)); $i++) $pdf .= $xref[$i] ?? "0000000000 00000 f \n";
        $pdf .= "trailer << /Size ".(max(array_keys($objects))+1)." /Root $catalogNo 0 R >>\nstartxref\n$start\n%%EOF";
        if ($dest === 'F') return file_put_contents($name, $pdf);
        header('Content-Type: application/pdf'); header('Content-Disposition: attachment; filename="'.basename($name).'"'); echo $pdf; return '';
    }
}
