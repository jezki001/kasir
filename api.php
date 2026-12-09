<?php
/**
 * api.php
 * Endpoint AJAX - semua mutasi data tulis ke data.json (persistent).
 */

require_once __DIR__ . '/config.php';

$action = $_GET['action'] ?? $_POST['action'] ?? '';

switch ($action) {

    // === AMBIL SEMUA DATA ===
    case 'data':
        $d = loadData();
        jsonOut([
            "ok" => true,
            "items" => $d['items'],
            "categories" => $d['categories'],
            "nextId" => $d['nextId'],
            "csrf" => csrfToken(),
        ]);

    // === TAMBAH BARANG ===
    case 'addItem':
        checkCsrf();
        $name  = trim($_POST['name'] ?? '');
        $cat   = trim($_POST['cat'] ?? '');
        $price = (int)($_POST['price'] ?? 0);
        $stock = (int)($_POST['stock'] ?? 0);
        $img   = trim($_POST['img'] ?? '');
        if ($name === '' || $cat === '') jsonOut(["ok"=>false,"msg"=>"Nama & kategori wajib"], 400);
        if ($price < 0) $price = 0;
        if ($stock < 0) $stock = 0;
        if ($img === '') {
            $d = loadData();
            $img = "https://picsum.photos/seed/nw" . ($d['nextId']+1) . "/400/300.jpg";
        }
        $d = loadData();
        $newId = $d['nextId'];
        $d['items'][] = [
            "id" => $newId,
            "name" => $name,
            "cat" => $cat,
            "price" => $price,
            "stock" => $stock,
            "img" => $img,
        ];
        $d['nextId'] = $newId + 1;
        saveData($d);
        jsonOut(["ok"=>true, "id"=>$newId, "msg"=>"Barang ditambahkan"]);

    // === EDIT BARANG (termasuk update gambar & nama) ===
    case 'editItem':
        checkCsrf();
        $id    = (int)($_POST['id'] ?? 0);
        $name  = trim($_POST['name'] ?? '');
        $cat   = trim($_POST['cat'] ?? '');
        $price = (int)($_POST['price'] ?? 0);
        $stock = (int)($_POST['stock'] ?? 0);
        $img   = trim($_POST['img'] ?? '');
        if ($name === '') jsonOut(["ok"=>false,"msg"=>"Nama wajib"], 400);
        $d = loadData();
        $idx = findItemIdx($d['items'], $id);
        if ($idx < 0) jsonOut(["ok"=>false,"msg"=>"Barang tidak ditemukan"], 404);
        $d['items'][$idx]['name']  = $name;
        $d['items'][$idx]['cat']   = $cat;
        $d['items'][$idx]['price'] = max(0, $price);
        $d['items'][$idx]['stock'] = max(0, $stock);
        if ($img !== '') $d['items'][$idx]['img'] = $img;
        saveData($d);
        jsonOut(["ok"=>true, "msg"=>"Barang diperbarui"]);

    // === HAPUS BARANG ===
    case 'delItem':
        checkCsrf();
        $id = (int)($_POST['id'] ?? 0);
        $d = loadData();
        $idx = findItemIdx($d['items'], $id);
        if ($idx < 0) jsonOut(["ok"=>false,"msg"=>"Barang tidak ditemukan"], 404);
        array_splice($d['items'], $idx, 1);
        saveData($d);
        jsonOut(["ok"=>true, "msg"=>"Barang dihapus"]);

    // === TAMBAH KATEGORI ===
    case 'addCat':
        checkCsrf();
        $name  = trim($_POST['name'] ?? '');
        $icon  = trim($_POST['icon'] ?? 'fa-tag');
        $color = trim($_POST['color'] ?? '#64748b');
        if ($name === '') jsonOut(["ok"=>false,"msg"=>"Nama wajib"], 400);
        $d = loadData();
        if (findCatIdx($d['categories'], $name) >= 0) jsonOut(["ok"=>false,"msg"=>"Kategori sudah ada"], 400);
        $d['categories'][] = ["name"=>$name, "icon"=>$icon, "color"=>$color];
        saveData($d);
        jsonOut(["ok"=>true, "msg"=>"Kategori ditambahkan"]);

    // === EDIT KATEGORI ===
    case 'editCat':
        checkCsrf();
        $orig  = trim($_POST['orig'] ?? '');
        $name  = trim($_POST['name'] ?? '');
        $icon  = trim($_POST['icon'] ?? 'fa-tag');
        $color = trim($_POST['color'] ?? '#64748b');
        if ($name === '') jsonOut(["ok"=>false,"msg"=>"Nama wajib"], 400);
        $d = loadData();
        $idx = findCatIdx($d['categories'], $orig);
        if ($idx < 0) jsonOut(["ok"=>false,"msg"=>"Kategori tidak ditemukan"], 404);
        $dup = findCatIdx($d['categories'], $name);
        if ($dup >= 0 && $dup !== $idx) jsonOut(["ok"=>false,"msg"=>"Kategori sudah ada"], 400);
        $d['categories'][$idx] = ["name"=>$name, "icon"=>$icon, "color"=>$color];
        // Update barang yang pakai kategori lama
        foreach ($d['items'] as &$it) {
            if ($it['cat'] === $orig) $it['cat'] = $name;
        }
        unset($it);
        saveData($d);
        jsonOut(["ok"=>true, "msg"=>"Kategori diperbarui"]);

    // === HAPUS KATEGORI ===
    case 'delCat':
        checkCsrf();
        $name = trim($_POST['name'] ?? '');
        $d = loadData();
        // Pastikan Lainnya ada
        if (findCatIdx($d['categories'], "Lainnya") < 0) {
            $d['categories'][] = ["name"=>"Lainnya","icon"=>"fa-box","color"=>"#64748b"];
        }
        // Pindahkan barang
        foreach ($d['items'] as &$it) {
            if ($it['cat'] === $name) $it['cat'] = "Lainnya";
        }
        unset($it);
        // Hapus kategori
        $idx = findCatIdx($d['categories'], $name);
        if ($idx >= 0) array_splice($d['categories'], $idx, 1);
        saveData($d);
        jsonOut(["ok"=>true, "msg"=>"Kategori dihapus"]);

    // === CHECKOUT ===
    case 'checkout':
        checkCsrf();
        $payload = json_decode(file_get_contents('php://input'), true);
        if (!$payload || !isset($payload['cart'])) jsonOut(["ok"=>false,"msg"=>"Cart kosong"], 400);
        $cartItems = $payload['cart'];
        $paid = (int)($payload['paid'] ?? 0);
        $grand = (int)($payload['grand'] ?? 0);
        if ($paid < $grand) jsonOut(["ok"=>false,"msg"=>"Uang pembeli kurang"], 400);

        $d = loadData();
        // Kurangi stok
        foreach ($cartItems as $c) {
            $idx = findItemIdx($d['items'], (int)$c['iid']);
            if ($idx >= 0) {
                $d['items'][$idx]['stock'] = max(0, $d['items'][$idx]['stock'] - (int)$c['qty']);
            }
        }
        saveData($d);

        $now = new DateTime();
        jsonOut([
            "ok" => true,
            "invNo" => "INV-" . $now->format('Ymd-His'),
            "date" => $now->format('j F Y'),
            "time" => $now->format('H:i:s'),
            "change" => $paid - $grand,
            "paid" => $paid,
            "grand" => $grand,
            "msg" => "Pembayaran berhasil",
        ]);

    default:
        jsonOut(["ok"=>false, "msg"=>"Action tidak dikenal"], 404);
}
