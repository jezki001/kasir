<?php
/**
 * config.php
 * Load & save data dari/ke data.json (persistent storage).
 * Kode ini TIDAK terlihat user.
 */

session_start();

define('DATA_FILE', __DIR__ . '/data.json');

// === LOAD DATA dari JSON file ===
function loadData() {
    if (!file_exists(DATA_FILE)) {
        // Default kalau file belum ada
        return [
            "items" => [],
            "categories" => [
                ["name"=>"Makanan","icon"=>"fa-utensils","color"=>"#ef4444"],
                ["name"=>"Minuman","icon"=>"fa-mug-hot","color"=>"#06b6d4"],
                ["name"=>"Elektronik","icon"=>"fa-bolt","color"=>"#2563eb"],
                ["name"=>"Pakaian","icon"=>"fa-shirt","color"=>"#8b5cf6"],
                ["name"=>"Alat Tulis","icon"=>"fa-pen","color"=>"#f59e0b"],
                ["name"=>"Lainnya","icon"=>"fa-box","color"=>"#64748b"],
            ],
            "nextId" => 1,
        ];
    }
    $raw = file_get_contents(DATA_FILE);
    $data = json_decode($raw, true);
    if (!is_array($data)) return ["items"=>[], "categories"=>[], "nextId"=>1];
    return $data;
}

// === SAVE DATA ke JSON file ===
function saveData($data) {
    $json = json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    // Atomic write: tulis ke file temp dulu, lalu rename
    $tmp = DATA_FILE . '.tmp';
    file_put_contents($tmp, $json);
    rename($tmp, DATA_FILE);
    return true;
}

// === Helpers ===
function getItems() {
    return loadData()['items'];
}
function getCategories() {
    return loadData()['categories'];
}
function getNextId() {
    return loadData()['nextId'];
}

function findItemIdx(&$items, $id) {
    foreach ($items as $i => $it) {
        if ($it['id'] == $id) return $i;
    }
    return -1;
}

function findCatIdx(&$cats, $name) {
    foreach ($cats as $i => $c) {
        if ($c['name'] === $name) return $i;
    }
    return -1;
}

// === CSRF Token ===
function csrfToken() {
    if (empty($_SESSION['csrf'])) {
        $_SESSION['csrf'] = bin2hex(random_bytes(16));
    }
    return $_SESSION['csrf'];
}

function checkCsrf() {
    $hdr = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
    $post = $_POST['csrf'] ?? '';
    // Untuk JSON body
    if (!$post) {
        $body = json_decode(file_get_contents('php://input'), true);
        $post = $body['csrf'] ?? '';
    }
    $tok = $hdr ?: $post;
    if (empty($_SESSION['csrf']) || !hash_equals($_SESSION['csrf'], $tok)) {
        jsonOut(["ok"=>false, "msg"=>"Token tidak valid"], 403);
    }
}

// === Output JSON & die ===
function jsonOut($data, $code = 200) {
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}
