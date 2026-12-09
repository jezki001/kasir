<?php
require_once __DIR__ . '/config.php';
$d = loadData();
$csrf = csrfToken();
?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
    <meta name="theme-color" content="#f8fafc">
    <title>KasirKu</title>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css">
    <link rel="stylesheet" href="style.css">
</head>
<body>

<!-- TOAST -->
<div class="toast-wrap" id="toasts"></div>

<!-- MODAL: TAMBAH/EDIT BARANG -->
<div class="modal" id="itemModal">
    <div class="modal-card" id="itemModalContent"></div>
</div>

<!-- MODAL: BAYAR -->
<div class="modal" id="payModal">
    <div class="modal-card" id="payModalContent"></div>
</div>

<!-- MODAL: STRUK -->
<div class="modal" id="receiptModal">
    <div class="modal-card receipt-card" id="receiptContent"></div>
</div>

<!-- MODAL: KATEGORI -->
<div class="modal" id="catModal">
    <div class="modal-card" id="catModalContent"></div>
</div>

<!-- APP -->
<div class="app">

    <!-- HEADER -->
    <header class="header">
        <div class="header-left">
            <div class="logo">
                <i class="fas fa-store"></i>
            </div>
            <div>
                <h1 class="brand">KasirKu</h1>
                <p class="tagline">Ketuk barang untuk tambah ke keranjang</p>
            </div>
        </div>
        <div class="header-actions">
            <button class="btn-icon" onclick="openCatModal()" title="Kelola Kategori">
                <i class="fas fa-folder"></i>
            </button>
            <button class="btn-primary btn-sm" onclick="openAddItem()">
                <i class="fas fa-plus"></i>
                <span>Barang</span>
            </button>
        </div>
    </header>

    <!-- MAIN: 2 KOLOM -->
    <main class="main">

        <!-- KIRI: KATALOG -->
        <section class="catalog-panel">

            <!-- SEARCH -->
            <div class="search-row">
                <div class="search-input">
                    <i class="fas fa-search"></i>
                    <input type="text" id="searchBox" placeholder="Cari barang atau ketuk kategori..." oninput="renderCatalog()">
                </div>
            </div>

            <!-- KATEGORI PIL -->
            <div class="cat-pills" id="catPills"></div>

            <!-- GRID BARANG -->
            <div class="product-grid" id="productGrid"></div>

            <!-- EMPTY -->
            <div class="empty-state" id="emptyState" style="display:none;">
                <i class="fas fa-box-open"></i>
                <p>Belum ada barang</p>
                <button class="btn-primary" onclick="openAddItem()">
                    <i class="fas fa-plus"></i> Tambah Barang
                </button>
            </div>
        </section>

        <!-- KANAN: KERANJANG -->
        <aside class="cart-panel">
            <div class="cart-header">
                <div>
                    <h2 class="cart-title">
                        <i class="fas fa-cart-shopping"></i> Keranjang
                    </h2>
                    <p class="cart-count" id="cartCount">0 item</p>
                </div>
                <button class="btn-text" onclick="clearCart()" id="clearCartBtn" disabled>Kosongkan</button>
            </div>

            <div class="cart-list" id="cartList">
                <div class="cart-empty">
                    <i class="fas fa-basket-shopping"></i>
                    <p>Keranjang kosong</p>
                    <span>Ketuk barang di kiri</span>
                </div>
            </div>

            <div class="cart-footer" id="cartFooter" style="display:none;">
                <div class="cart-total-row">
                    <span>Subtotal</span>
                    <span id="subtotalVal">Rp 0</span>
                </div>
                <div class="cart-total-row">
                    <span>Diskon</span>
                    <span id="discountVal" class="text-red">- Rp 0</span>
                </div>
                <div class="cart-grand">
                    <span>Total</span>
                    <span id="grandVal">Rp 0</span>
                </div>
                <button class="btn-primary btn-lg btn-block" onclick="openPayment()">
                    <i class="fas fa-cash-register"></i> Bayar
                </button>
            </div>
        </aside>
    </main>

    <!-- MOBILE NAV -->
    <nav class="bottom-nav">
        <button class="nav-btn active" id="navCatalog" onclick="switchTab('catalog')">
            <i class="fas fa-store"></i>
            <span>Barang</span>
        </button>
        <button class="nav-btn" id="navCart" onclick="switchTab('cart')">
            <i class="fas fa-cart-shopping"></i>
            <span>Keranjang</span>
            <span class="nav-badge" id="navBadge" style="display:none;">0</span>
        </button>
    </nav>
</div>

<!-- INJECT DATA PHP -->
<script>
window.__INIT__ = <?= json_encode([
    "items" => $d['items'],
    "categories" => $d['categories'],
    "nextId" => $d['nextId'],
    "csrf" => $csrf,
], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) ?>;
window.__API__ = "api.php";
</script>
<script src="script.js"></script>
</body>
</html>
