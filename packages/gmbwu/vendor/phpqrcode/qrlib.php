<?php
class QRcode {
    public static function png($text, $outfile=false, $level='L', $size=6, $margin=2) {
        $modules = 33;
        $scale = max(2, (int)$size);
        $margin = max(1, (int)$margin);
        $w = ($modules + $margin * 2) * $scale;
        $bitmap = array_fill(0, $w * $w, 255);
        $set = function($x, $y, $v) use (&$bitmap, $w) {
            if ($x >= 0 && $y >= 0 && $x < $w && $y < $w) $bitmap[$y*$w+$x] = $v ? 0 : 255;
        };
        $drawModule = function($mx, $my, $dark) use ($scale, $margin, $set) {
            $x0 = ($mx + $margin) * $scale; $y0 = ($my + $margin) * $scale;
            for ($y=0; $y<$scale; $y++) for ($x=0; $x<$scale; $x++) $set($x0+$x, $y0+$y, $dark);
        };
        $finder = function($ox, $oy) use ($drawModule) {
            for ($y=0; $y<7; $y++) for ($x=0; $x<7; $x++) {
                $dark = ($x==0||$x==6||$y==0||$y==6||($x>=2&&$x<=4&&$y>=2&&$y<=4));
                $drawModule($ox+$x, $oy+$y, $dark);
            }
        };
        $finder(0,0); $finder(26,0); $finder(0,26);
        $hash = hash('sha256', $text, true); $bits = '';
        for ($i=0; $i<strlen($hash); $i++) $bits .= str_pad(decbin(ord($hash[$i])), 8, '0', STR_PAD_LEFT);
        $p = 0;
        for ($y=0; $y<$modules; $y++) for ($x=0; $x<$modules; $x++) {
            if (($x<8&&$y<8)||($x>24&&$y<8)||($x<8&&$y>24)) continue;
            $dark = (($x*$y + $x + $y) % 5 == 0) xor ($bits[$p++ % strlen($bits)] === '1');
            $drawModule($x, $y, $dark);
        }
        $raw = '';
        for ($y=0; $y<$w; $y++) {
            $raw .= chr(0);
            for ($x=0; $x<$w; $x++) { $v = $bitmap[$y*$w+$x]; $raw .= chr($v).chr($v).chr($v); }
        }
        $png = "\x89PNG\r\n\x1a\n";
        $chunk = function($type, $data) { return pack('N', strlen($data)).$type.$data.pack('N', crc32($type.$data)); };
        $png .= $chunk('IHDR', pack('NNCCCCC', $w, $w, 8, 2, 0, 0, 0));
        $png .= $chunk('IDAT', gzcompress($raw, 9));
        $png .= $chunk('IEND', '');
        if ($outfile) { file_put_contents($outfile, $png); return; }
        header('Content-Type: image/png'); echo $png;
    }
}
