/* ============================================
   KasirKu - script.js
   Simple, clear, bug-free
   ============================================ */

// === DATA dari PHP ===
let items = (window.__INIT__ && window.__INIT__.items) || [];
let categories = (window.__INIT__ && window.__INIT__.categories) || [];
let nextId = (window.__INIT__ && window.__INIT__.nextId) || 1;
let CSRF = (window.__INIT__ && window.__INIT__.csrf) || "";
const API = window.__API__ || "api.php";

// === STATE ===
let activeCat = "Semua";
let cart = [];
let paidAmount = 0;

// === PRESETS ===
const PRESET_IMAGES = Array.from({length: 10}, (_, i) =>
    `https://picsum.photos/seed/preset${i+1}/400/300.jpg`);

const CAT_ICONS = [
    "fa-utensils","fa-mug-hot","fa-bolt","fa-shirt","fa-pen","fa-box",
    "fa-burger","fa-pizza-slice","fa-ice-cream","fa-cake-candles","fa-bread-slice","fa-cookie",
    "fa-apple-whole","fa-carrot","fa-fish","fa-drumstick-bite","fa-egg","fa-lemon",
    "fa-laptop","fa-mobile-screen","fa-headphones","fa-keyboard","fa-gamepad","fa-camera",
    "fa-tv","fa-plug","fa-socks","fa-shoe-prints","fa-hat-cowboy","fa-glasses",
    "fa-gem","fa-book","fa-pencil","fa-eraser","fa-ruler","fa-calculator",
    "fa-scissors","fa-paperclip","fa-folder","fa-basket-shopping","fa-bag-shopping","fa-cart-shopping",
    "fa-gift","fa-heart","fa-star","fa-tag","fa-tools","fa-hammer"
];

const CAT_COLORS = [
    "#ef4444","#f97316","#f59e0b","#eab308","#84cc16","#22c55e",
    "#16a34a","#06b6d4","#0ea5e9","#2563eb","#3b82f6","#6366f1",
    "#8b5cf6","#a855f7","#d946ef","#ec4899","#f43f5e","#64748b"
];

// === FORMAT ===
function rp(n) {
    return "Rp " + (n || 0).toLocaleString("id-ID");
}

// === TOAST ===
function toast(msg, type = "success") {
    const box = document.getElementById("toasts");
    const el = document.createElement("div");
    el.className = `toast ${type}`;
    const icons = {
        success: "fa-check-circle",
        error: "fa-times-circle",
        warning: "fa-exclamation-circle",
        info: "fa-info-circle"
    };
    el.innerHTML = `<i class="fas ${icons[type] || icons.info}"></i><span>${msg}</span>`;
    box.appendChild(el);
    setTimeout(() => el.remove(), 2800);
}

// === AJAX ===
async function api(action, data = {}, method = "POST") {
    const fd = new FormData();
    fd.append("action", action);
    fd.append("csrf", CSRF);
    Object.keys(data).forEach(k => fd.append(k, data[k]));
    try {
        const res = await fetch(`${API}?action=${action}`, {
            method,
            body: fd,
            headers: { "X-CSRF-Token": CSRF }
        });
        const json = await res.json();
        if (!json.ok && json.msg) toast(json.msg, "error");
        return json;
    } catch (e) {
        toast("Koneksi gagal", "error");
        return { ok: false };
    }
}

async function refreshData() {
    const r = await api("data", {}, "GET");
    if (r.ok) {
        items = r.items;
        categories = r.categories;
        nextId = r.nextId;
        CSRF = r.csrf;
        renderCats();
        renderCatalog();
    }
}

// === KATEGORI HELPERS ===
function getCat(name) {
    return categories.find(c => c.name === name) || { name, icon: "fa-tag", color: "#64748b" };
}

function stockBadge(s) {
    if (s <= 0) return `<span class="stock-badge stock-out">Habis</span>`;
    if (s <= 5) return `<span class="stock-badge stock-out">${s}</span>`;
    if (s <= 20) return `<span class="stock-badge stock-low">${s}</span>`;
    return `<span class="stock-badge stock-ok">${s}</span>`;
}

// === RENDER KATEGORI PILLS ===
function renderCats() {
    const pills = ["Semua", ...categories.map(c => c.name)];
    document.getElementById("catPills").innerHTML = pills.map(name => {
        if (name === "Semua") {
            return `<button class="cat-pill ${activeCat === name ? 'active' : ''}" onclick="setCat('Semua')">
                <i class="fas fa-th pill-icon"></i>Semua
            </button>`;
        }
        const c = getCat(name);
        return `<button class="cat-pill ${activeCat === name ? 'active' : ''}" onclick="setCat('${name}')" 
            style="${activeCat === name ? `background:${c.color};border-color:${c.color};` : `color:${c.color};border-color:${c.color}30;`}">
            <i class="fas ${c.icon} pill-icon"></i>${name}
        </button>`;
    }).join("");
}

function setCat(name) {
    activeCat = name;
    renderCats();
    renderCatalog();
}

// === RENDER KATALOG ===
function renderCatalog() {
    const q = (document.getElementById("searchBox").value || "").toLowerCase();
    let list = items.filter(i => {
        const catOk = activeCat === "Semua" || i.cat === activeCat;
        const nameOk = i.name.toLowerCase().includes(q);
        return catOk && nameOk;
    });
    list.sort((a, b) => a.name.localeCompare(b.name));

    const grid = document.getElementById("productGrid");
    const empty = document.getElementById("emptyState");

    if (!list.length) {
        grid.innerHTML = "";
        empty.style.display = "block";
        return;
    }
    empty.style.display = "none";

    grid.innerHTML = list.map(it => {
        const c = getCat(it.cat);
        return `
        <div class="product-card" onclick="addToCart(${it.id})">
            <img src="${it.img}" alt="${it.name}" class="product-img"
                 onerror="this.src='https://picsum.photos/seed/fb${it.id}/400/300.jpg'">
            <button class="product-edit-btn" onclick="event.stopPropagation();openEditItem(${it.id})" title="Edit">
                <i class="fas fa-pen"></i>
            </button>
            <div class="product-info">
                <div class="product-cat" style="color:${c.color};">
                    <i class="fas ${c.icon}" style="font-size:9px;"></i> ${it.cat}
                </div>
                <div class="product-name">${it.name}</div>
                <div class="product-bottom">
                    <div class="product-price">${rp(it.price)}</div>
                    ${stockBadge(it.stock)}
                </div>
            </div>
        </div>`;
    }).join("");
}

// === KERANJANG ===
function addToCart(id) {
    const it = items.find(i => i.id === id);
    if (!it) return;
    if (it.stock < 1) { toast(`"${it.name}" stok habis`, "error"); return; }

    const ex = cart.find(c => c.iid === id);
    if (ex) {
        if (ex.qty >= it.stock) {
            toast(`Stok "${it.name}" tidak cukup (sisa ${it.stock})`, "error");
            return;
        }
        ex.qty++;
    } else {
        cart.push({ iid: id, qty: 1, disc: 0 });
    }
    if (navigator.vibrate) navigator.vibrate(20);
    toast(`"${it.name}" ditambahkan`, "success");
    renderCart();
    updateBadge();
}

function changeQty(idx, delta) {
    const c = cart[idx];
    const it = items.find(i => i.id === c.iid);
    const newQty = c.qty + delta;
    if (newQty < 1) { removeFromCart(idx); return; }
    if (newQty > it.stock) { toast(`Stok maksimal ${it.stock}`, "warning"); return; }
    c.qty = newQty;
    const maxDisc = it.price * c.qty;
    if (c.disc >= maxDisc) c.disc = 0;
    renderCart();
    updateBadge();
}

function setDisc(idx, val) {
    const c = cart[idx];
    const it = items.find(i => i.id === c.iid);
    let d = parseInt(val) || 0;
    const max = it.price * c.qty;
    if (d < 0) d = 0;
    if (d >= max) d = max - 1;
    c.disc = d;
    renderCart();
}

function removeFromCart(idx) {
    const it = items.find(i => i.id === cart[idx].iid);
    cart.splice(idx, 1);
    if (it) toast(`"${it.name}" dihapus`, "info");
    renderCart();
    updateBadge();
}

function clearCart() {
    if (!cart.length) return;
    cart = [];
    toast("Keranjang dikosongkan", "info");
    renderCart();
    updateBadge();
}

function renderCart() {
    const list = document.getElementById("cartList");
    const footer = document.getElementById("cartFooter");
    const clearBtn = document.getElementById("clearCartBtn");
    const count = document.getElementById("cartCount");

    if (!cart.length) {
        list.innerHTML = `
            <div class="cart-empty">
                <i class="fas fa-basket-shopping"></i>
                <p>Keranjang kosong</p>
                <span>Ketuk barang di kiri</span>
            </div>`;
        footer.style.display = "none";
        clearBtn.disabled = true;
        count.textContent = "0 item";
        return;
    }

    footer.style.display = "block";
    clearBtn.disabled = false;
    const totalItems = cart.reduce((s, c) => s + c.qty, 0);
    count.textContent = totalItems + " item";

    let sub = 0, tdisc = 0;
    list.innerHTML = cart.map((c, idx) => {
        const it = items.find(i => i.id === c.iid);
        if (!it) return "";
        const lineSub = it.price * c.qty;
        const lineFinal = lineSub - c.disc;
        sub += lineSub;
        tdisc += c.disc;
        return `
        <div class="cart-item">
            <div class="cart-item-info">
                <div class="cart-item-name">${it.name}</div>
                <div class="cart-item-price">${rp(it.price)} &times; <strong>${c.qty}</strong> = <strong>${rp(lineSub)}</strong></div>
                <div class="cart-disc-row">
                    <span class="cart-disc-label">Diskon:</span>
                    <input type="number" class="cart-disc-input" value="${c.disc}" min="0" onchange="setDisc(${idx}, this.value)" onfocus="this.select()">
                </div>
                ${c.disc > 0 ? `<div class="cart-item-final">${rp(lineFinal)}</div>` : ''}
            </div>
            <div class="cart-item-actions">
                <div class="qty-control">
                    <button class="qty-btn ${c.qty <= 1 ? 'danger' : ''}" onclick="changeQty(${idx},-1)">
                        <i class="fas fa-minus"></i>
                    </button>
                    <span class="qty-num">${c.qty}</span>
                    <button class="qty-btn" onclick="changeQty(${idx},1)">
                        <i class="fas fa-plus"></i>
                    </button>
                </div>
                <button class="cart-remove" onclick="removeFromCart(${idx})">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        </div>`;
    }).join("");

    const grand = sub - tdisc;
    document.getElementById("subtotalVal").textContent = rp(sub);
    document.getElementById("discountVal").textContent = "- " + rp(tdisc);
    document.getElementById("grandVal").textContent = rp(grand);
}

function updateBadge() {
    const badge = document.getElementById("navBadge");
    const total = cart.reduce((s, c) => s + c.qty, 0);
    if (total > 0) {
        badge.style.display = "flex";
        badge.textContent = total > 99 ? "99+" : total;
    } else {
        badge.style.display = "none";
    }
}

// === MODAL: TAMBAH/EDIT BARANG ===
function openAddItem() {
    openItemModal(null);
}

function openEditItem(id) {
    openItemModal(id);
}

function openItemModal(editId) {
    const isEdit = editId !== null;
    const it = isEdit ? items.find(i => i.id === editId) : null;
    const title = isEdit ? "Edit Barang" : "Tambah Barang";
    const img = isEdit ? it.img : "";

    const catOptions = categories.map(c =>
        `<option value="${c.name}" ${isEdit && it.cat === c.name ? 'selected' : ''}>${c.name}</option>`
    ).join("");

    document.getElementById("itemModalContent").innerHTML = `
        <div class="modal-header">
            <div class="modal-title">${title}</div>
            <button class="modal-close" onclick="closeModal('itemModal')"><i class="fas fa-xmark"></i></button>
        </div>
        <div class="modal-body">
            <div class="form-group">
                <label class="form-label">Gambar Barang</label>
                <div class="img-upload" onclick="document.getElementById('itemImgInput').click()">
                    <img id="itemImgPreview" src="${img}" style="${img ? '' : 'display:none;'}">
                    <div class="img-upload-placeholder" id="itemImgPh" style="${img ? 'display:none;' : ''}">
                        <i class="fas fa-camera"></i>
                        <span>Ketuk untuk pilih gambar</span>
                    </div>
                </div>
                <input type="file" id="itemImgInput" accept="image/*" style="display:none;" onchange="handleImgInput(event)">
                <input type="hidden" id="itemImgData" value="${img}">
                <div class="preset-row">
                    ${PRESET_IMAGES.map(url => `
                        <div class="preset-img ${img === url ? 'on' : ''}" onclick="setPresetImg('${url}', this)">
                            <img src="${url}" alt="">
                        </div>
                    `).join('')}
                </div>
            </div>
            <div class="form-group">
                <label class="form-label">Nama Barang *</label>
                <input type="text" class="form-input" id="itemName" value="${isEdit ? it.name.replace(/"/g, '&quot;') : ''}" placeholder="Contoh: Es Teh Manis">
            </div>
            <div class="form-group">
                <label class="form-label">Kategori *</label>
                <select class="form-select" id="itemCat">${catOptions}</select>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label class="form-label">Harga (Rp) *</label>
                    <input type="number" class="form-input" id="itemPrice" value="${isEdit ? it.price : ''}" min="0" placeholder="0">
                </div>
                <div class="form-group">
                    <label class="form-label">Stok *</label>
                    <input type="number" class="form-input" id="itemStock" value="${isEdit ? it.stock : ''}" min="0" placeholder="0">
                </div>
            </div>
        </div>
        <div class="modal-footer">
            ${isEdit ? `<button class="btn-danger" onclick="deleteItem(${editId})" style="margin-right:auto;"><i class="fas fa-trash"></i></button>` : ''}
            <button class="btn-secondary" onclick="closeModal('itemModal')">Batal</button>
            <button class="btn-primary" onclick="saveItem(${isEdit ? editId : 'null'})">
                <i class="fas fa-check"></i> Simpan
            </button>
        </div>
    `;
    document.getElementById("itemModal").classList.add("show");
}

function handleImgInput(event) {
    const file = event.target.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
        toast("Ukuran gambar maksimal 2MB", "error");
        return;
    }
    const reader = new FileReader();
    reader.onload = e => {
        const url = e.target.result;
        document.getElementById("itemImgData").value = url;
        const prev = document.getElementById("itemImgPreview");
        prev.src = url;
        prev.style.display = "block";
        document.getElementById("itemImgPh").style.display = "none";
        document.querySelectorAll(".preset-img").forEach(p => p.classList.remove("on"));
    };
    reader.readAsDataURL(file);
}

function setPresetImg(url, el) {
    document.getElementById("itemImgData").value = url;
    const prev = document.getElementById("itemImgPreview");
    prev.src = url;
    prev.style.display = "block";
    document.getElementById("itemImgPh").style.display = "none";
    document.querySelectorAll(".preset-img").forEach(p => p.classList.remove("on"));
    el.classList.add("on");
}

async function saveItem(editId) {
    const name = document.getElementById("itemName").value.trim();
    const cat = document.getElementById("itemCat").value;
    const price = parseInt(document.getElementById("itemPrice").value);
    const stock = parseInt(document.getElementById("itemStock").value);
    const img = document.getElementById("itemImgData").value;

    if (!name) { toast("Nama wajib diisi", "error"); return; }
    if (!cat) { toast("Kategori wajib dipilih", "error"); return; }
    if (isNaN(price) || price < 0) { toast("Harga tidak valid", "error"); return; }
    if (isNaN(stock) || stock < 0) { toast("Stok tidak valid", "error"); return; }

    const data = { name, cat, price, stock, img };
    let r;
    if (editId !== null) {
        r = await api("editItem", { id: editId, ...data });
    } else {
        r = await api("addItem", data);
    }

    if (r.ok) {
        closeModal("itemModal");
        await refreshData();
        // Update cart diskon kalau harga berubah
        cart.forEach(c => {
            const it = items.find(i => i.id === c.iid);
            if (it) {
                const mx = it.price * c.qty;
                if (c.disc >= mx) c.disc = 0;
            }
        });
        renderCart();
        toast(r.msg || "Tersimpan", "success");
    }
}

async function deleteItem(id) {
    if (!confirm("Hapus barang ini?")) return;
    const r = await api("delItem", { id });
    if (r.ok) {
        cart = cart.filter(c => c.iid !== id);
        closeModal("itemModal");
        await refreshData();
        renderCart();
        updateBadge();
        toast("Barang dihapus", "info");
    }
}

// === MODAL: PEMBAYARAN ===
function openPayment() {
    if (!cart.length) return;
    paidAmount = 0;
    renderPayModal();
    document.getElementById("payModal").classList.add("show");
}

function renderPayModal() {
    let sub = 0, tdisc = 0;
    cart.forEach(c => {
        const it = items.find(i => i.id === c.iid);
        if (it) { sub += it.price * c.qty; tdisc += c.disc; }
    });
    const grand = sub - tdisc;
    const remaining = Math.max(0, grand - paidAmount);
    const change = Math.max(0, paidAmount - grand);
    const fullyPaid = paidAmount >= grand;

    document.getElementById("payModalContent").innerHTML = `
        <div class="modal-header">
            <div class="modal-title"><i class="fas fa-cash-register"></i> Pembayaran</div>
            <button class="modal-close" onclick="closeModal('payModal')"><i class="fas fa-xmark"></i></button>
        </div>
        <div class="modal-body">
            <div class="pay-summary">
                <div class="pay-row muted"><span>Subtotal</span><span>${rp(sub)}</span></div>
                <div class="pay-row red"><span>Diskon</span><span>- ${rp(tdisc)}</span></div>
                <div class="pay-total">
                    <span class="pay-total-lbl">Total Bayar</span>
                    <span class="pay-total-val">${rp(grand)}</span>
                </div>
            </div>

            ${paidAmount > 0 ? `
                <div class="pay-row" style="background:var(--amber-soft);padding:8px 12px;border-radius:var(--radius-sm);margin-bottom:10px;color:var(--amber);font-weight:600;">
                    <span>Uang terkumpul</span><span>${rp(paidAmount)}</span>
                </div>
            ` : ''}

            ${!fullyPaid ? `
                <div class="form-group">
                    <label class="form-label">${paidAmount > 0 ? `Tambah Uang (kurang ${rp(remaining)})` : 'Uang Pembeli'}</label>
                    <input type="number" class="pay-input-big" id="payInput" placeholder="0" min="0" oninput="calcChange()" autofocus>
                </div>
                <div class="pay-quick">
                    <button class="pay-quick-btn" onclick="quickAdd(${remaining})">Pas ${paidAmount > 0 ? '(' + rp(remaining) + ')' : ''}</button>
                    <button class="pay-quick-btn" onclick="quickAdd(10000)">+10rb</button>
                    <button class="pay-quick-btn" onclick="quickAdd(20000)">+20rb</button>
                    <button class="pay-quick-btn" onclick="quickAdd(50000)">+50rb</button>
                    <button class="pay-quick-btn" onclick="quickAdd(100000)">+100rb</button>
                    <button class="pay-quick-btn" onclick="quickAdd(150000)">+150rb</button>
                </div>
                <div class="pay-status success" id="paySuccess">
                    Kembalian<span class="pay-status-val" id="payChangeVal">Rp 0</span>
                </div>
                <div class="pay-status error" id="payError">
                    Uang kurang<span class="pay-status-val" id="payShortVal">Rp 0</span>
                    <button class="btn-primary btn-sm" style="margin-top:8px;width:100%;" onclick="addMoreMoney()">
                        <i class="fas fa-plus"></i> Tambah Uang
                    </button>
                </div>
            ` : `
                <div class="pay-status success show">
                    Pembayaran cukup<br>Kembalian<span class="pay-status-val">${rp(change)}</span>
                </div>
            `}
        </div>
        <div class="modal-footer">
            <button class="btn-secondary" onclick="closeModal('payModal')">Batal</button>
            <button class="btn-primary" id="confirmPayBtn" onclick="confirmPay()" ${!fullyPaid ? 'disabled' : ''}>
                <i class="fas fa-check"></i> Konfirmasi
            </button>
        </div>
    `;
    document.getElementById("payModal").dataset.grand = grand;
    if (!fullyPaid) {
        calcChange();
        setTimeout(() => {
            const inp = document.getElementById("payInput");
            if (inp) inp.focus();
        }, 100);
    }
}

function calcChange() {
    const grand = parseInt(document.getElementById("payModal").dataset.grand) || 0;
    const inp = document.getElementById("payInput");
    if (!inp) return;
    const additional = parseInt(inp.value) || 0;
    const total = paidAmount + additional;

    const successBox = document.getElementById("paySuccess");
    const errorBox = document.getElementById("payError");
    const confirmBtn = document.getElementById("confirmPayBtn");

    if (total >= grand && total > 0) {
        successBox.classList.add("show");
        errorBox.classList.remove("show");
        document.getElementById("payChangeVal").textContent = rp(total - grand);
        confirmBtn.disabled = false;
    } else if (total > 0) {
        successBox.classList.remove("show");
        errorBox.classList.add("show");
        document.getElementById("payShortVal").textContent = rp(grand - total);
        confirmBtn.disabled = true;
    } else {
        successBox.classList.remove("show");
        errorBox.classList.remove("show");
        confirmBtn.disabled = true;
    }
}

function quickAdd(amount) {
    paidAmount += amount;
    renderPayModal();
    toast(`+${rp(amount)} ditambah`, "success");
}

function addMoreMoney() {
    const inp = document.getElementById("payInput");
    if (!inp) return;
    const additional = parseInt(inp.value) || 0;
    if (additional <= 0) { toast("Masukkan jumlah uang dulu", "warning"); return; }
    paidAmount += additional;
    renderPayModal();
    toast(`+${rp(additional)} ditambah`, "success");
}

async function confirmPay() {
    const grand = parseInt(document.getElementById("payModal").dataset.grand) || 0;
    const inp = document.getElementById("payInput");
    if (inp) {
        const additional = parseInt(inp.value) || 0;
        if (additional > 0) paidAmount += additional;
    }

    if (paidAmount < grand) {
        toast("Uang pembeli kurang!", "error");
        renderPayModal();
        return;
    }

    const pay = paidAmount;
    const cartPayload = cart.map(c => ({ iid: c.iid, qty: c.qty, disc: c.disc }));

    // Hitung rows untuk struk
    let sub = 0, tdisc = 0;
    const rows = cart.map(c => {
        const it = items.find(i => i.id === c.iid);
        if (!it) return null;
        const ls = it.price * c.qty;
        const lf = ls - c.disc;
        sub += ls;
        tdisc += c.disc;
        return { name: it.name, price: it.price, qty: c.qty, disc: c.disc, total: lf };
    }).filter(Boolean);

    // Kirim ke server
    try {
        const res = await fetch(`${API}?action=checkout`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "X-CSRF-Token": CSRF
            },
            body: JSON.stringify({ csrf: CSRF, cart: cartPayload, paid: pay, grand })
        });
        const result = await res.json();
        if (!result.ok) {
            toast(result.msg || "Checkout gagal", "error");
            return;
        }

        // Tampilkan struk
        showReceipt({
            invNo: result.invNo,
            date: result.date,
            time: result.time,
            rows, sub, tdisc, grand,
            paid: pay,
            change: pay - grand
        });

        cart = [];
        paidAmount = 0;
        renderCart();
        updateBadge();
        closeModal("payModal");
        await refreshData();
    } catch (e) {
        toast("Gagal terhubung server", "error");
    }
}

// === STRUK ===
function showReceipt(d) {
    document.getElementById("receiptContent").innerHTML = `
        <div class="receipt">
            <div class="receipt-head">
                <div class="receipt-title">STRUK PEMBAYARAN</div>
                <div class="receipt-meta">${d.invNo}<br>${d.date} • ${d.time}</div>
            </div>
            <div class="receipt-items">
                ${d.rows.map(r => `
                    <div class="receipt-item">
                        <div class="receipt-item-name">${r.name}</div>
                        <div class="receipt-item-meta">
                            ${r.qty} x ${rp(r.price)}
                            ${r.disc > 0 ? ` • diskon -${rp(r.disc)}` : ''}
                        </div>
                        <span class="receipt-item-total">${rp(r.total)}</span>
                    </div>
                `).join('')}
            </div>
            <div class="receipt-totals">
                <div class="receipt-row"><span>Subtotal</span><span>${rp(d.sub)}</span></div>
                <div class="receipt-row"><span>Diskon</span><span class="text-red">- ${rp(d.tdisc)}</span></div>
                <div class="receipt-row grand">
                    <span>TOTAL</span><span>${rp(d.grand)}</span>
                </div>
                <div class="receipt-row paid"><span>Uang Pembeli</span><span>${rp(d.paid)}</span></div>
                <div class="receipt-row change"><span>Kembalian</span><span>${rp(d.change)}</span></div>
            </div>
            <div class="receipt-footer">Terima kasih 🙏</div>
        </div>
        <div class="modal-footer">
            <button class="btn-secondary" onclick="printReceipt()"><i class="fas fa-print"></i> Cetak</button>
            <button class="btn-primary" onclick="closeModal('receiptModal')"><i class="fas fa-check"></i> Selesai</button>
        </div>
    `;
    document.getElementById("receiptModal").classList.add("show");
    window._lastReceipt = d;
}

function printReceipt() {
    const d = window._lastReceipt;
    if (!d) return;
    const w = window.open('', '', 'width=380,height=600');
    w.document.write(`<!DOCTYPE html><html><head><title>Struk ${d.invNo}</title>
    <style>
        body{font-family:monospace;font-size:12px;padding:16px;color:#000;background:#fff;margin:0;}
        h2{text-align:center;margin:0 0 4px;font-size:14px;}
        .c{text-align:center;}
        .line{border-top:1px dashed #000;margin:6px 0;}
        table{width:100%;border-collapse:collapse;}
        td{padding:2px 0;}
        .r{text-align:right;}
        .b{font-weight:bold;}
    </style></head><body>
        <h2>KasirKu</h2>
        <div class="c">${d.invNo}<br>${d.date} ${d.time}</div>
        <div class="line"></div>
        <table>
            ${d.rows.map(r => `<tr>
                <td>${r.name}<br><small>${r.qty} x ${rp(r.price)}${r.disc > 0 ? ' -' + rp(r.disc) : ''}</small></td>
                <td class="r b">${rp(r.total)}</td>
            </tr>`).join('')}
        </table>
        <div class="line"></div>
        <table>
            <tr><td>Subtotal</td><td class="r">${rp(d.sub)}</td></tr>
            <tr><td>Diskon</td><td class="r">-${rp(d.tdisc)}</td></tr>
            <tr class="b"><td>TOTAL</td><td class="r">${rp(d.grand)}</td></tr>
            <tr><td>Uang Pembeli</td><td class="r">${rp(d.paid)}</td></tr>
            <tr class="b"><td>Kembalian</td><td class="r">${rp(d.change)}</td></tr>
        </table>
        <div class="line"></div>
        <div class="c">Terima kasih</div>
    </body></html>`);
    w.document.close();
    setTimeout(() => w.print(), 300);
}

// === MODAL: KATEGORI ===
function openCatModal() {
    renderCatModalContent();
    document.getElementById("catModal").classList.add("show");
}

function renderCatModalContent() {
    document.getElementById("catModalContent").innerHTML = `
        <div class="modal-header">
            <div class="modal-title"><i class="fas fa-folder"></i> Kelola Kategori</div>
            <button class="modal-close" onclick="closeModal('catModal')"><i class="fas fa-xmark"></i></button>
        </div>
        <div class="modal-body">
            <div class="cat-list">
                ${categories.map(c => {
                    const count = items.filter(i => i.cat === c.name).length;
                    return `
                    <div class="cat-card" onclick="filterByCat('${c.name}')">
                        <button class="cat-card-edit" onclick="event.stopPropagation();openEditCat('${c.name}')">
                            <i class="fas fa-pen"></i>
                        </button>
                        <div class="cat-card-icon" style="background:${c.color};">
                            <i class="fas ${c.icon}"></i>
                        </div>
                        <div class="cat-card-name">${c.name}</div>
                        <div class="cat-card-count">${count} barang</div>
                    </div>`;
                }).join('')}
                <div class="cat-card cat-add-card" onclick="openAddCat()">
                    <i class="fas fa-plus"></i>
                    <span style="font-size:12px;font-weight:600;">Tambah</span>
                </div>
            </div>
        </div>
    `;
}

function filterByCat(name) {
    activeCat = name;
    closeModal("catModal");
    renderCats();
    renderCatalog();
    if (window.innerWidth <= 900) switchTab("catalog");
    toast(`Filter: ${name}`, "info");
}

let editingCat = null;
let curIcon = "fa-tag";
let curColor = "#64748b";

function openAddCat() {
    editingCat = null;
    curIcon = CAT_ICONS[0];
    curColor = CAT_COLORS[0];
    renderCatForm("Tambah Kategori", "", "fa-tag", "#ef4444");
}

function openEditCat(name) {
    const c = getCat(name);
    editingCat = name;
    curIcon = c.icon;
    curColor = c.color;
    renderCatForm("Edit Kategori", name, c.icon, c.color);
}

function renderCatForm(title, name, icon, color) {
    document.getElementById("catModalContent").innerHTML = `
        <div class="modal-header">
            <div class="modal-title">${title}</div>
            <button class="modal-close" onclick="openCatModal()"><i class="fas fa-xmark"></i></button>
        </div>
        <div class="modal-body">
            <div class="form-group">
                <label class="form-label">Nama Kategori *</label>
                <input type="text" class="form-input" id="catNameInput" value="${name.replace(/"/g, '&quot;')}" placeholder="Contoh: Snack">
            </div>
            <div class="form-group">
                <label class="form-label">Ikon</label>
                <div class="icon-picker">
                    ${CAT_ICONS.map(ic => `
                        <div class="icon-opt ${ic === icon ? 'on' : ''}" onclick="pickIcon('${ic}', this)">
                            <i class="fas ${ic}"></i>
                        </div>
                    `).join('')}
                </div>
            </div>
            <div class="form-group">
                <label class="form-label">Warna</label>
                <div class="color-picker">
                    ${CAT_COLORS.map(col => `
                        <div class="color-opt ${col === color ? 'on' : ''}" style="background:${col};" onclick="pickColor('${col}', this)"></div>
                    `).join('')}
                </div>
            </div>
        </div>
        <div class="modal-footer">
            ${editingCat ? `<button class="btn-danger" onclick="deleteCat('${editingCat}')" style="margin-right:auto;"><i class="fas fa-trash"></i></button>` : ''}
            <button class="btn-secondary" onclick="openCatModal()">Batal</button>
            <button class="btn-primary" onclick="saveCat()">
                <i class="fas fa-check"></i> Simpan
            </button>
        </div>
    `;
}

function pickIcon(ic, el) {
    curIcon = ic;
    document.querySelectorAll(".icon-opt").forEach(o => o.classList.remove("on"));
    el.classList.add("on");
}

function pickColor(col, el) {
    curColor = col;
    document.querySelectorAll(".color-opt").forEach(o => o.classList.remove("on"));
    el.classList.add("on");
}

async function saveCat() {
    const name = document.getElementById("catNameInput").value.trim();
    if (!name) { toast("Nama wajib", "error"); return; }

    let r;
    if (editingCat) {
        r = await api("editCat", { orig: editingCat, name, icon: curIcon, color: curColor });
    } else {
        r = await api("addCat", { name, icon: curIcon, color: curColor });
    }

    if (r.ok) {
        if (activeCat === editingCat) activeCat = name;
        await refreshData();
        openCatModal();
        toast(r.msg || "Tersimpan", "success");
    }
}

async function deleteCat(name) {
    if (!confirm(`Hapus kategori "${name}"? Barang akan pindah ke "Lainnya".`)) return;
    const r = await api("delCat", { name });
    if (r.ok) {
        if (activeCat === name) activeCat = "Semua";
        await refreshData();
        openCatModal();
        toast("Kategori dihapus", "info");
    }
}

// === MODAL HELPERS ===
function closeModal(id) {
    document.getElementById(id).classList.remove("show");
}

// Click outside to close
document.querySelectorAll(".modal").forEach(m => {
    m.addEventListener("click", e => {
        if (e.target === m) m.classList.remove("show");
    });
});

// ESC to close
document.addEventListener("keydown", e => {
    if (e.key === "Escape") {
        document.querySelectorAll(".modal.show").forEach(m => m.classList.remove("show"));
    }
});

// === MOBILE NAV ===
function switchTab(tab) {
    const cat = document.querySelector(".catalog-panel");
    const cart = document.querySelector(".cart-panel");
    const navCatalog = document.getElementById("navCatalog");
    const navCart = document.getElementById("navCart");

    if (tab === "catalog") {
        cat.classList.remove("hide-mobile");
        cart.classList.remove("show-mobile");
        navCatalog.classList.add("active");
        navCart.classList.remove("active");
    } else {
        cat.classList.add("hide-mobile");
        cart.classList.add("show-mobile");
        navCatalog.classList.remove("active");
        navCart.classList.add("active");
        renderCart();
    }
}

// === INIT ===
renderCats();
renderCatalog();
renderCart();
