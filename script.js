/* ============================================
   KASIRKU - SISTEM KASIR
   File: script.js
   ============================================ */

// === DATA BARANG ===
let items = [
    { id:1, name:"Nasi Goreng Spesial", cat:"Makanan", price:25000, stock:50, img:"https://picsum.photos/seed/nasgor/400/300.jpg" },
    { id:2, name:"Mie Ayam Bakso", cat:"Makanan", price:18000, stock:35, img:"https://picsum.photos/seed/mieaym/400/300.jpg" },
    { id:3, name:"Ayam Geprek Sambal", cat:"Makanan", price:22000, stock:42, img:"https://picsum.photos/seed/aygp/400/300.jpg" },
    { id:4, name:"Sate Ayam 10 Tusuk", cat:"Makanan", price:30000, stock:20, img:"https://picsum.photos/seed/satay/400/300.jpg" },
    { id:5, name:"Bakso Urat Besar", cat:"Makanan", price:20000, stock:28, img:"https://picsum.photos/seed/baso/400/300.jpg" },
    { id:6, name:"Es Teh Manis", cat:"Minuman", price:5000, stock:100, img:"https://picsum.photos/seed/esteh/400/300.jpg" },
    { id:7, name:"Kopi Susu Gula Aren", cat:"Minuman", price:18000, stock:60, img:"https://picsum.photos/seed/kopsus/400/300.jpg" },
    { id:8, name:"Jus Alpukat", cat:"Minuman", price:15000, stock:25, img:"https://picsum.photos/seed/jusal/400/300.jpg" },
    { id:9, name:"Susu Coklat Dingin", cat:"Minuman", price:10000, stock:45, img:"https://picsum.photos/seed/suscok/400/300.jpg" },
    { id:10, name:"Air Mineral 600ml", cat:"Minuman", price:4000, stock:200, img:"https://picsum.photos/seed/airmin/400/300.jpg" },
    { id:11, name:"Charger USB-C 20W", cat:"Elektronik", price:85000, stock:15, img:"https://picsum.photos/seed/crg/400/300.jpg" },
    { id:12, name:"Earphone Bluetooth", cat:"Elektronik", price:150000, stock:8, img:"https://picsum.photos/seed/ephn/400/300.jpg" },
    { id:13, name:"Powerbank 10000mAh", cat:"Elektronik", price:120000, stock:12, img:"https://picsum.photos/seed/pwbnk/400/300.jpg" },
    { id:14, name:"Kaos Polos Hitam", cat:"Pakaian", price:55000, stock:30, img:"https://picsum.photos/seed/kaos/400/300.jpg" },
    { id:15, name:"Celana Jeans Slim", cat:"Pakaian", price:180000, stock:3, img:"https://picsum.photos/seed/jeans/400/300.jpg" },
    { id:16, name:"Pulpen Pilot G2", cat:"Alat Tulis", price:12000, stock:200, img:"https://picsum.photos/seed/pulpen/400/300.jpg" },
    { id:17, name:"Buku Tulis A5", cat:"Alat Tulis", price:8000, stock:150, img:"https://picsum.photos/seed/buku/400/300.jpg" },
];

// === STATE GLOBAL ===
let nxId = 18;
let actCat = "Semua";
let cart = [];
let curView = "barang"; // "barang" atau "kategori"

// === DATA KATEGORI (bisa ditambah/edit/hapus) ===
let categories = [
    { name: "Makanan",    icon: "fa-utensils",       color: "#ef4444" },
    { name: "Minuman",    icon: "fa-mug-hot",        color: "#06b6d4" },
    { name: "Elektronik", icon: "fa-bolt",           color: "#2563eb" },
    { name: "Pakaian",    icon: "fa-shirt",          color: "#8b5cf6" },
    { name: "Alat Tulis", icon: "fa-pen",            color: "#f59e0b" },
    { name: "Lainnya",    icon: "fa-box",            color: "#64748b" },
];

// Preset icon & warna untuk modal kategori
const CAT_ICONS = [
    "fa-utensils","fa-mug-hot","fa-bolt","fa-shirt","fa-pen","fa-box",
    "fa-burger","fa-pizza-slice","fa-ice-cream","fa-cake-candles",
    "fa-bread-slice","fa-cookie","fa-apple-whole","fa-carrot",
    "fa-fish","fa-drumstick-bite","fa-egg","fa-lemon",
    "fa-laptop","fa-mobile-screen","fa-headphones","fa-keyboard",
    "fa-gamepad","fa-camera","fa-tv","fa-plug",
    "fa-shirt","fa-socks","fa-shoe-prints","fa-hat-cowboy",
    "fa-glasses","fa-gem",
    "fa-book","fa-pencil","fa-eraser","fa-ruler",
    "fa-calculator","fa-scissors","fa-paperclip","fa-folder",
    "fa-basket-shopping","fa-bag-shopping","fa-cart-shopping",
    "fa-gift","fa-heart","fa-star","fa-tag",
    "fa-tools","fa-screwdriver-wrench","fa-hammer","fa-wrench"
];

const CAT_COLORS = [
    "#ef4444","#f97316","#f59e0b","#eab308","#84cc16","#22c55e",
    "#10b981","#06b6d4","#0ea5e9","#2563eb","#3b82f6","#6366f1",
    "#8b5cf6","#a855f7","#d946ef","#ec4899","#f43f5e","#64748b"
];

// === PRESET GAMBAR untuk pilih cepat ===
const PRESET_IMAGES = [
    "https://picsum.photos/seed/preset1/400/300.jpg",
    "https://picsum.photos/seed/preset2/400/300.jpg",
    "https://picsum.photos/seed/preset3/400/300.jpg",
    "https://picsum.photos/seed/preset4/400/300.jpg",
    "https://picsum.photos/seed/preset5/400/300.jpg",
    "https://picsum.photos/seed/preset6/400/300.jpg",
    "https://picsum.photos/seed/preset7/400/300.jpg",
    "https://picsum.photos/seed/preset8/400/300.jpg",
    "https://picsum.photos/seed/preset9/400/300.jpg",
    "https://picsum.photos/seed/preset10/400/300.jpg",
];

// === FORMAT RUPIAH ===
function fRp(n) {
    return "Rp " + n.toLocaleString("id-ID");
}

// === TOAST ===
function tmsg(m, tp = "success") {
    const b = document.getElementById("tbox");
    const e = document.createElement("div");
    e.className = "tst";
    const ic = {
        success: '<i class="fas fa-check-circle" style="color:var(--accent);font-size:15px;"></i>',
        warning: '<i class="fas fa-exclamation-circle" style="color:var(--amber);font-size:15px;"></i>',
        error:   '<i class="fas fa-times-circle" style="color:var(--red);font-size:15px;"></i>',
        info:    '<i class="fas fa-info-circle" style="color:#5f9df7;font-size:15px;"></i>'
    };
    e.innerHTML = (ic[tp] || ic.info) + `<span>${m}</span>`;
    b.appendChild(e);
    setTimeout(() => e.remove(), 2600);
}

// === KATEGORI ===
function gCats() {
    // Gabungkan kategori yang terdaftar + kategori yang dipakai barang (jaga-jaga)
    const registered = categories.map(c => c.name);
    const used = [...new Set(items.map(i => i.cat))];
    const all = [...new Set([...registered, ...used])].sort();
    return ["Semua", ...all];
}

function getCatMeta(name) {
    return categories.find(c => c.name === name) || { name, icon: "fa-tag", color: "#64748b" };
}

function rCats() {
    const tabs = gCats();
    document.getElementById("cTabs").innerHTML = tabs.map(c => {
        if (c === "Semua") {
            return `<button class="ctab ${c === actCat ? 'on' : ''}" onclick="actCat='Semua';rCats();rCat()"><i class="fas fa-th" style="margin-right:5px;font-size:11px;"></i>Semua</button>`;
        }
        const meta = getCatMeta(c);
        return `<button class="ctab ${c === actCat ? 'on' : ''}" onclick="actCat='${c}';rCats();rCat()" style="${c === actCat ? `background:${meta.color};border-color:${meta.color};` : `color:${meta.color};border-color:${meta.color}40;`}">
            <i class="fas ${meta.icon}" style="margin-right:5px;font-size:11px;"></i>${c}
        </button>`;
    }).join("");
}

// Render grid kartu kategori (view Kategori)
function rCatGrid() {
    const grid = document.getElementById("catGrid");
    if (!grid) return;
    const cats = gCats().filter(c => c !== "Semua");

    let html = cats.map(c => {
        const meta = getCatMeta(c);
        const itemsInCat = items.filter(i => i.cat === c);
        const count = itemsInCat.length;
        const totalStock = itemsInCat.reduce((s, i) => s + i.stock, 0);
        return `
            <div class="cat-card" data-name="${c}" style="--cat-color:${meta.color};" onclick="clickCat('${c}')" ondblclick="event.stopPropagation();opEditCat('${c}')">
                <div class="cat-card-banner" style="background:${meta.color};">
                    <div class="cat-card-icon">
                        <i class="fas ${meta.icon}"></i>
                    </div>
                </div>
                <div class="cat-card-body">
                    <div class="cat-card-name">${c}</div>
                    <div class="cat-card-stats">
                        <span class="cat-card-stat"><i class="fas fa-box" style="font-size:10px;"></i><strong>${count}</strong> barang</span>
                        <span class="cat-card-stat"><i class="fas fa-layer-group" style="font-size:10px;"></i><strong>${totalStock}</strong> stok</span>
                    </div>
                    <div class="cat-card-action" style="color:${meta.color};">Lihat Barang &rarr;</div>
                </div>
            </div>
        `;
    }).join("");

    // Card tambah kategori
    html += `
        <div class="cat-card-add" onclick="opCat()">
            <i class="fas fa-plus"></i>
            <span>Tambah Kategori</span>
        </div>
    `;

    grid.innerHTML = html;

    // Pasang long-press untuk edit kategori (mobile)
    document.querySelectorAll(".cat-card").forEach(card => {
        const name = card.dataset.name;
        attachCatEditTrigger(card, name);
    });
}

// Long-press / dblclick untuk edit kategori
function attachCatEditTrigger(el, name) {
    let pressTimer = null;
    let longPressed = false;

    el.addEventListener("touchstart", (e) => {
        pressTimer = setTimeout(() => {
            longPressed = true;
            e.preventDefault();
            if (navigator.vibrate) navigator.vibrate(50);
            opEditCat(name);
        }, 600);
    }, { passive: false });

    el.addEventListener("touchend", () => {
        clearTimeout(pressTimer);
        setTimeout(() => { longPressed = false; }, 100);
    });

    el.addEventListener("touchmove", () => {
        clearTimeout(pressTimer);
    });

    el.addEventListener("click", (e) => {
        if (longPressed) {
            e.preventDefault();
            e.stopPropagation();
        }
    }, true);
}

// Klik kartu kategori → pindah ke view barang & filter
function clickCat(name) {
    actCat = name;
    swView("barang");
    rCats();
    rCat();
    tmsg(`Menampilkan barang kategori "${name}"`, "info");
}

// === SWITCH VIEW (Barang / Kategori) ===
function swView(view) {
    curView = view;
    const vBarang = document.getElementById("viewBarang");
    const vKategori = document.getElementById("viewKategori");
    const vtBarang = document.getElementById("vtBarang");
    const vtKategori = document.getElementById("vtKategori");

    if (view === "kategori") {
        vBarang.style.display = "none";
        vKategori.style.display = "block";
        vtBarang.classList.remove("on");
        vtKategori.classList.add("on");
        rCatGrid();
    } else {
        vBarang.style.display = "block";
        vKategori.style.display = "none";
        vtBarang.classList.add("on");
        vtKategori.classList.remove("on");
    }

    // Mobile: switch panel ke catalog saat pilih view
    if (window.innerWidth <= 900) {
        swPanel("catalog");
    }
}

// === MODAL TAMBAH/EDIT KATEGORI ===
function opCat() {
    const c = document.getElementById("catContent");
    c.innerHTML = `
        <div style="padding:22px;">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:18px;">
                <h2 class="modal-title">Tambah Kategori</h2>
                <button onclick="clCat()" class="close-btn"><i class="fas fa-xmark"></i></button>
            </div>
            <div style="display:flex;flex-direction:column;gap:14px;">
                <div>
                    <label class="lbl">Nama Kategori *</label>
                    <input type="text" class="inp" id="catName" placeholder="Contoh: Snack" maxlength="20">
                </div>
                <div>
                    <label class="lbl">Ikon</label>
                    <div class="cat-icon-picker" id="iconPicker">
                        ${CAT_ICONS.map((ic, i) => `
                            <div class="cat-icon-opt ${i === 0 ? 'on' : ''}" data-icon="${ic}" onclick="pickIcon(this)">
                                <i class="fas ${ic}"></i>
                            </div>
                        `).join('')}
                    </div>
                </div>
                <div>
                    <label class="lbl">Warna</label>
                    <div class="cat-color-picker" id="colorPicker">
                        ${CAT_COLORS.map((col, i) => `
                            <div class="cat-color-opt ${i === 0 ? 'on' : ''}" data-color="${col}" style="background:${col};" onclick="pickColor(this)"></div>
                        `).join('')}
                    </div>
                </div>
                <!-- Preview -->
                <div>
                    <label class="lbl">Preview</label>
                    <div id="catPreview" style="display:flex;align-items:center;gap:10px;padding:12px;background:var(--bg);border-radius:10px;border:1px solid var(--border);">
                        <div id="prevIconBox" style="width:40px;height:40px;background:#ef4444;border-radius:10px;display:flex;align-items:center;justify-content:center;">
                            <i id="prevIcon" class="fas fa-utensils" style="color:#fff;font-size:16px;"></i>
                        </div>
                        <div>
                            <div id="prevName" style="font-size:14px;font-weight:700;">Nama Kategori</div>
                            <div style="font-size:11px;color:var(--muted);">Tampil di kartu kategori</div>
                        </div>
                    </div>
                </div>
                <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:4px;">
                    <button class="btn-g" onclick="clCat()">Batal</button>
                    <button class="btn-p btn-sm" onclick="svCat()"><i class="fas fa-check" style="margin-right:4px;"></i>Simpan</button>
                </div>
            </div>
        </div>
    `;
    document.getElementById("catModal").classList.add("on");
    // Init state
    window._curCatIcon = CAT_ICONS[0];
    window._curCatColor = CAT_COLORS[0];
    window._editCatOrig = null;
    setTimeout(() => {
        const inp = document.getElementById("catName");
        if (inp) {
            inp.focus();
            inp.addEventListener("input", updCatPreview);
        }
    }, 100);
}

function opEditCat(name) {
    const meta = getCatMeta(name);
    const inUse = items.some(i => i.cat === name);
    const c = document.getElementById("catContent");
    c.innerHTML = `
        <div style="padding:22px;">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:18px;">
                <h2 class="modal-title">Edit Kategori</h2>
                <button onclick="clCat()" class="close-btn"><i class="fas fa-xmark"></i></button>
            </div>
            <div style="display:flex;flex-direction:column;gap:14px;">
                <div>
                    <label class="lbl">Nama Kategori *</label>
                    <input type="text" class="inp" id="catName" value="${name}" maxlength="20">
                </div>
                <div>
                    <label class="lbl">Ikon</label>
                    <div class="cat-icon-picker" id="iconPicker">
                        ${CAT_ICONS.map(ic => `
                            <div class="cat-icon-opt ${ic === meta.icon ? 'on' : ''}" data-icon="${ic}" onclick="pickIcon(this)">
                                <i class="fas ${ic}"></i>
                            </div>
                        `).join('')}
                    </div>
                </div>
                <div>
                    <label class="lbl">Warna</label>
                    <div class="cat-color-picker" id="colorPicker">
                        ${CAT_COLORS.map(col => `
                            <div class="cat-color-opt ${col === meta.color ? 'on' : ''}" data-color="${col}" style="background:${col};" onclick="pickColor(this)"></div>
                        `).join('')}
                    </div>
                </div>
                <div>
                    <label class="lbl">Preview</label>
                    <div id="catPreview" style="display:flex;align-items:center;gap:10px;padding:12px;background:var(--bg);border-radius:10px;border:1px solid var(--border);">
                        <div id="prevIconBox" style="width:40px;height:40px;background:${meta.color};border-radius:10px;display:flex;align-items:center;justify-content:center;">
                            <i id="prevIcon" class="fas ${meta.icon}" style="color:#fff;font-size:16px;"></i>
                        </div>
                        <div>
                            <div id="prevName" style="font-size:14px;font-weight:700;">${name}</div>
                            <div style="font-size:11px;color:var(--muted);">${inUse ? 'Dipakai ' + items.filter(i => i.cat === name).length + ' barang' : 'Belum dipakai'}</div>
                        </div>
                    </div>
                </div>
                <div style="display:flex;gap:8px;align-items:center;margin-top:4px;">
                    <button class="btn-r" onclick="delCat('${name}')" style="padding:10px 14px;"><i class="fas fa-trash"></i></button>
                    <div style="flex:1;display:flex;gap:8px;justify-content:flex-end;">
                        <button class="btn-g" onclick="clCat()">Batal</button>
                        <button class="btn-p btn-sm" onclick="svCat('${name}')"><i class="fas fa-check" style="margin-right:4px;"></i>Simpan</button>
                    </div>
                </div>
            </div>
        </div>
    `;
    document.getElementById("catModal").classList.add("on");
    window._curCatIcon = meta.icon;
    window._curCatColor = meta.color;
    window._editCatOrig = name;
    setTimeout(() => {
        const inp = document.getElementById("catName");
        if (inp) {
            inp.focus();
            inp.select();
            inp.addEventListener("input", updCatPreview);
        }
    }, 100);
}

function pickIcon(el) {
    document.querySelectorAll("#iconPicker .cat-icon-opt").forEach(o => o.classList.remove("on"));
    el.classList.add("on");
    window._curCatIcon = el.dataset.icon;
    updCatPreview();
}

function pickColor(el) {
    document.querySelectorAll("#colorPicker .cat-color-opt").forEach(o => o.classList.remove("on"));
    el.classList.add("on");
    window._curCatColor = el.dataset.color;
    updCatPreview();
}

function updCatPreview() {
    const name = document.getElementById("catName").value || "Nama Kategori";
    const icon = window._curCatIcon || "fa-tag";
    const color = window._curCatColor || "#64748b";
    const prevName = document.getElementById("prevName");
    const prevIcon = document.getElementById("prevIcon");
    const prevBox = document.getElementById("prevIconBox");
    if (prevName) prevName.textContent = name;
    if (prevIcon) {
        prevIcon.className = "fas " + icon;
        prevIcon.style.color = "#fff";
    }
    if (prevBox) prevBox.style.background = color;
}

function svCat(origName) {
    const name = document.getElementById("catName").value.trim();
    if (!name) { tmsg("Nama kategori tidak boleh kosong", "error"); return; }

    const exists = categories.find(c => c.name.toLowerCase() === name.toLowerCase() && c.name !== origName);
    if (exists) { tmsg("Kategori sudah ada", "error"); return; }

    const icon = window._curCatIcon || "fa-tag";
    const color = window._curCatColor || "#64748b";

    if (origName) {
        // Edit existing
        const cat = categories.find(c => c.name === origName);
        if (cat) {
            cat.name = name;
            cat.icon = icon;
            cat.color = color;
        }
        // Update semua barang yang pakai kategori lama
        items.forEach(i => {
            if (i.cat === origName) i.cat = name;
        });
        // Update actCat kalau lagi aktif
        if (actCat === origName) actCat = name;
        tmsg(`Kategori "${origName}" → "${name}" diperbarui`, "success");
    } else {
        // Add new
        categories.push({ name, icon, color });
        tmsg(`Kategori "${name}" ditambahkan`, "success");
    }

    clCat();
    rCats();
    rCat();
    rCatGrid();
    updCatSelect();
}

function delCat(name) {
    const inUse = items.filter(i => i.cat === name);
    const c = document.getElementById("catContent");
    const ov = document.createElement("div");
    ov.style.cssText = "position:absolute;inset:0;background:rgba(255,255,255,0.97);border-radius:18px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;z-index:10;padding:30px;text-align:center;";
    ov.innerHTML = `
        <i class="fas fa-triangle-exclamation" style="font-size:34px;color:var(--red);"></i>
        <p style="font-size:14px;font-weight:600;">Hapus kategori "${name}"?</p>
        ${inUse.length > 0 ? `<p style="font-size:12px;color:var(--muted);">${inUse.length} barang akan pindah ke "Lainnya"</p>` : `<p style="font-size:12px;color:var(--muted);">Kategori belum dipakai</p>`}
        <div style="display:flex;gap:8px;margin-top:6px;">
            <button class="btn-g" onclick="this.parentElement.parentElement.remove()">Batal</button>
            <button class="btn-r" onclick="cfDelCat('${name}')">Hapus</button>
        </div>
    `;
    c.style.position = "relative";
    c.appendChild(ov);
}

function cfDelCat(name) {
    // Pindahkan barang ke "Lainnya"
    items.forEach(i => {
        if (i.cat === name) i.cat = "Lainnya";
    });
    // Pastikan Lainnya ada di categories
    if (!categories.find(c => c.name === "Lainnya")) {
        categories.push({ name: "Lainnya", icon: "fa-box", color: "#64748b" });
    }
    categories = categories.filter(c => c.name !== name);
    if (actCat === name) actCat = "Semua";
    clCat();
    rCats();
    rCat();
    rCatGrid();
    updCatSelect();
    tmsg(`Kategori "${name}" dihapus`, "error");
}

function clCat() {
    document.getElementById("catModal").classList.remove("on");
}

// Update dropdown kategori di modal tambah barang
function updCatSelect() {
    const sel = document.getElementById("aC");
    if (!sel) return;
    sel.innerHTML = `<option value="">Pilih</option>` +
        categories.map(c => `<option value="${c.name}">${c.name}</option>`).join("");
}

// Update dropdown kategori di modal edit (kalau ada)
function updEditCatSelect(currentCat) {
    // Saat edit barang, kategori tidak bisa diganti via select di sini
    // tapi tetap konsisten dengan data categories
}

function sp(s) {
    if (s <= 5)  return `<span class="stock-p s-b">${s}</span>`;
    if (s <= 20) return `<span class="stock-p s-w">${s}</span>`;
    return `<span class="stock-p s-ok">${s}</span>`;
}

// === RENDER KATALOG ===
function rCat() {
    const q = document.getElementById("sI").value.toLowerCase();
    const so = document.getElementById("sS").value;
    let l = items.filter(i => (actCat === "Semua" || i.cat === actCat) && i.name.toLowerCase().includes(q));

    if (so === "name") l.sort((a, b) => a.name.localeCompare(b.name));
    else if (so === "pa") l.sort((a, b) => a.price - b.price);
    else if (so === "pd") l.sort((a, b) => b.price - a.price);
    else if (so === "st") l.sort((a, b) => a.stock - b.stock);

    const g = document.getElementById("cGrid");
    const em = document.getElementById("cEmpty");

    if (!l.length) {
        g.style.display = "none";
        em.style.display = "block";
        return;
    }
    g.style.display = "grid";
    em.style.display = "none";

    g.innerHTML = l.map(i => {
        const meta = getCatMeta(i.cat);
        return `
        <div class="i-card" data-id="${i.id}" onclick="addC(${i.id})">
            <img src="${i.img}" alt="${i.name}" onerror="this.src='https://picsum.photos/seed/fb${i.id}/400/300.jpg'">
            <div class="card-body">
                <div class="card-top">
                    <span class="card-cat" style="background:${meta.color}20;color:${meta.color};" onclick="event.stopPropagation();clickCat('${i.cat}')">
                        <i class="fas ${meta.icon}" style="margin-right:3px;font-size:9px;"></i>${i.cat}
                    </span>
                    ${sp(i.stock)}
                </div>
                <h3 class="card-name">${i.name}</h3>
                <div class="card-price">${fRp(i.price)}</div>
                <div class="card-hint"><i class="fas fa-plus-circle" style="margin-right:2px;"></i>Ketuk tambah</div>
            </div>
        </div>`;
    }).join("");

    // Pasang long-press untuk edit (di HP) + dblclick (desktop)
    document.querySelectorAll(".i-card").forEach(card => {
        const id = parseInt(card.dataset.id);
        attachEditTrigger(card, id);
    });
}

// === LONG PRESS / DBLCLICK → EDIT ===
function attachEditTrigger(el, id) {
    let pressTimer = null;
    let longPressed = false;

    el.addEventListener("touchstart", (e) => {
        pressTimer = setTimeout(() => {
            longPressed = true;
            e.preventDefault();
            // Haptic feedback kalau ada
            if (navigator.vibrate) navigator.vibrate(50);
            opEdit(id);
        }, 600);
    }, { passive: false });

    el.addEventListener("touchend", () => {
        clearTimeout(pressTimer);
        setTimeout(() => { longPressed = false; }, 100);
    });

    el.addEventListener("touchmove", () => {
        clearTimeout(pressTimer);
    });

    el.addEventListener("dblclick", (e) => {
        e.preventDefault();
        e.stopPropagation();
        opEdit(id);
    });

    // Mencegah klik biasa kalau habis long-press
    el.addEventListener("click", (e) => {
        if (longPressed) {
            e.preventDefault();
            e.stopPropagation();
        }
    }, true);
}

// === TAMBAH KE KERANJANG ===
function addC(id) {
    const it = items.find(i => i.id === id);
    if (!it) return;
    const ex = cart.find(c => c.iid === id);

    if (ex) {
        if (ex.qty >= it.stock) {
            tmsg(`Stok "${it.name}" habis (sisa ${it.stock})`, "error");
            return;
        }
        ex.qty++;
    } else {
        if (it.stock < 1) {
            tmsg(`"${it.name}" stok habis`, "error");
            return;
        }
        cart.push({ iid: id, qty: 1, disc: 0 });
    }
    if (navigator.vibrate) navigator.vibrate(30);
    tmsg(`"${it.name}" ditambahkan`, "success");
    rCart();
    updBadge();
}

// === RENDER KERANJANG ===
function rCart() {
    const listEl = document.getElementById("cList");
    const footEl = document.getElementById("cFoot");
    const clrB = document.getElementById("clrBtn");
    const cntEl = document.getElementById("cCnt");

    if (!cart.length) {
        listEl.innerHTML = `
            <div class="empty-c">
                <i class="fas fa-cart-shopping"></i>
                <p>Belum ada barang</p>
                <p class="small">Ketuk barang di kiri</p>
            </div>
        `;
        footEl.classList.remove("show");
        clrB.disabled = true;
        cntEl.textContent = "0 item";
        return;
    }

    footEl.classList.add("show");
    clrB.disabled = false;

    const tItems = cart.reduce((s, c) => s + c.qty, 0);
    cntEl.textContent = tItems + " item";

    let sub = 0, tdisc = 0;
    let html = "";

    for (let idx = 0; idx < cart.length; idx++) {
        const c = cart[idx];
        const it = items.find(i => i.id === c.iid);
        if (!it) continue;

        const ls = it.price * c.qty;
        const lf = ls - c.disc;
        sub += ls;
        tdisc += c.disc;

        html += `
            <div class="c-item" data-idx="${idx}">
                <div class="c-item-row">
                    <div class="c-item-info">
                        <div class="c-item-name">${it.name}</div>
                        <div class="c-item-meta">
                            ${fRp(it.price)} &times; <strong>${c.qty}</strong> = <strong>${fRp(ls)}</strong>
                        </div>
                        <div class="c-disc-row">
                            <span class="c-disc-lbl">Potongan:</span>
                            <input type="number" class="dinp" value="${c.disc}" min="0" data-ci="${idx}" onchange="setDisc(this)" onfocus="this.select()">
                        </div>
                        ${c.disc > 0 ? `<div class="c-item-final">${fRp(lf)}</div>` : ''}
                    </div>
                    <div class="c-item-actions">
                        <div class="qty-row">
                            <button class="qbtn ${c.qty <= 1 ? 'del' : ''}" onclick="chQty(${idx},-1)">
                                <i class="fas fa-minus" style="font-size:10px;"></i>
                            </button>
                            <span class="qty-num">${c.qty}</span>
                            <button class="qbtn" onclick="chQty(${idx},1)">
                                <i class="fas fa-plus" style="font-size:10px;"></i>
                            </button>
                        </div>
                        <button class="rbtn" onclick="rmC(${idx})" title="Hapus">
                            <i class="fas fa-trash-can"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
    }
    listEl.innerHTML = html;

    const grand = sub - tdisc;
    document.getElementById("stTxt").textContent = fRp(sub);
    document.getElementById("dtTxt").textContent = "- " + fRp(tdisc);
    document.getElementById("gtTxt").textContent = fRp(Math.max(0, grand));
}

// === SET DISKON ===
function setDisc(el) {
    const idx = parseInt(el.dataset.ci);
    const c = cart[idx];
    const it = items.find(i => i.id === c.iid);
    let d = parseInt(el.value) || 0;
    const mx = it.price * c.qty;
    if (d < 0) d = 0;
    if (d >= mx) d = mx - 1;
    c.disc = d;
    rCart();
}

function chQty(idx, delta) {
    const c = cart[idx];
    const it = items.find(i => i.id === c.iid);
    const nq = c.qty + delta;
    if (nq < 1) { rmC(idx); return; }
    if (nq > it.stock) { tmsg(`Stok maksimal ${it.stock}`, "warning"); return; }
    c.qty = nq;
    const mx = it.price * c.qty;
    if (c.disc >= mx) c.disc = 0;
    rCart();
    updBadge();
}

function rmC(idx) {
    const it = items.find(i => i.id === cart[idx].iid);
    cart.splice(idx, 1);
    tmsg(`"${it.name}" dihapus dari list`, "info");
    rCart();
    updBadge();
}

function clrCart() {
    if (!cart.length) return;
    cart = [];
    tmsg("List dikosongkan", "info");
    rCart();
    updBadge();
}

// === BADGE KERANJANG MOBILE ===
function updBadge() {
    const badge = document.getElementById("mnBadge");
    const total = cart.reduce((s, c) => s + c.qty, 0);
    if (total > 0) {
        badge.style.display = "flex";
        badge.textContent = total > 99 ? "99+" : total;
    } else {
        badge.style.display = "none";
    }
}

// === SWITCH PANEL MOBILE ===
function swPanel(panel) {
    const catPanel = document.getElementById("panelCatalog");
    const cartPanel = document.getElementById("panelCart");
    const mnCatalog = document.getElementById("mnCatalog");
    const mnKategori = document.getElementById("mnKategori");
    const mnCart = document.getElementById("mnCart");

    if (panel === "catalog") {
        catPanel.classList.remove("hide-mobile");
        cartPanel.classList.remove("show-mobile");
        mnCatalog.classList.add("on");
        if (mnKategori) mnKategori.classList.remove("on");
        mnCart.classList.remove("on");
        swView("barang");
    } else if (panel === "kategori") {
        catPanel.classList.remove("hide-mobile");
        cartPanel.classList.remove("show-mobile");
        mnCatalog.classList.remove("on");
        if (mnKategori) mnKategori.classList.add("on");
        mnCart.classList.remove("on");
        swView("kategori");
    } else {
        catPanel.classList.add("hide-mobile");
        cartPanel.classList.add("show-mobile");
        mnCatalog.classList.remove("on");
        if (mnKategori) mnKategori.classList.remove("on");
        mnCart.classList.add("on");
        rCart();
    }
}

// === UPLOAD GAMBAR (File → Base64) ===
function hImgUpload(event, prefix) {
    const file = event.target.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
        tmsg("Ukuran gambar maksimal 2MB", "error");
        return;
    }
    const reader = new FileReader();
    reader.onload = function(e) {
        const dataUrl = e.target.result;
        document.getElementById(prefix + "ImgData").value = dataUrl;
        const preview = document.getElementById(prefix + "ImgPreview");
        const placeholder = document.getElementById(prefix + "ImgPlaceholder");
        if (preview) {
            preview.src = dataUrl;
            preview.style.display = "block";
        }
        if (placeholder) placeholder.style.display = "none";
    };
    reader.readAsDataURL(file);
}

// Untuk modal edit, preview dynamic
function hImgUploadEdit(event) {
    const file = event.target.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
        tmsg("Ukuran gambar maksimal 2MB", "error");
        return;
    }
    const reader = new FileReader();
    reader.onload = function(e) {
        const dataUrl = e.target.result;
        const hidden = document.getElementById("eImgData");
        const preview = document.getElementById("eImgPreview");
        const placeholder = document.getElementById("eImgPlaceholder");
        if (hidden) hidden.value = dataUrl;
        if (preview) {
            preview.src = dataUrl;
            preview.style.display = "block";
        }
        if (placeholder) placeholder.style.display = "none";
    };
    reader.readAsDataURL(file);
}

function setPresetImg(url, prefix) {
    document.getElementById(prefix + "ImgData").value = url;
    const preview = document.getElementById(prefix + "ImgPreview");
    const placeholder = document.getElementById(prefix + "ImgPlaceholder");
    if (preview) {
        preview.src = url;
        preview.style.display = "block";
    }
    if (placeholder) placeholder.style.display = "none";
    // Highlight preset aktif
    document.querySelectorAll(".preset-img").forEach(p => p.classList.remove("on"));
}

function setPresetImgEdit(url) {
    const hidden = document.getElementById("eImgData");
    const preview = document.getElementById("eImgPreview");
    const placeholder = document.getElementById("eImgPlaceholder");
    if (hidden) hidden.value = url;
    if (preview) {
        preview.src = url;
        preview.style.display = "block";
    }
    if (placeholder) placeholder.style.display = "none";
}

// === MODAL PEMBAYARAN (dengan fitur TAMBAH UANG) ===
let paidAmount = 0; // Total uang yang sudah dibayar (bisa dari beberapa kali tambah)

function opPay() {
    if (!cart.length) return;
    paidAmount = 0; // Reset
    renderPayModal();
    document.getElementById("payModal").classList.add("on");
    setTimeout(() => {
        const inp = document.getElementById("payAmt");
        if (inp) inp.focus();
    }, 100);
}

function renderPayModal() {
    let sub = 0, tdisc = 0;
    cart.forEach(c => {
        const it = items.find(i => i.id === c.iid);
        if (it) { sub += it.price * c.qty; tdisc += c.disc; }
    });
    const grand = sub - tdisc;
    document.getElementById("payModal").dataset.grand = grand;

    const remaining = Math.max(0, grand - paidAmount);
    const change = Math.max(0, paidAmount - grand);
    const fullyPaid = paidAmount >= grand;

    const pc = document.getElementById("payContent");
    pc.innerHTML = `
        <div style="padding:24px;">
            <div class="pay-head">
                <div class="pay-icon-box"><i class="fas fa-wallet"></i></div>
                <h2 class="pay-title">Pembayaran</h2>
                <p class="pay-sub">${paidAmount > 0 ? 'Tambah uang pembeli' : 'Masukkan uang yang diberi pembeli'}</p>
            </div>

            <div class="pay-summary">
                <div class="pay-sum-row muted"><span>Subtotal</span><span>${fRp(sub)}</span></div>
                <div class="pay-sum-row red"><span>Potongan</span><span>- ${fRp(tdisc)}</span></div>
                <div class="pay-sum-divider"></div>
                <div class="pay-sum-total">
                    <span class="pay-sum-total-lbl">Total Bayar</span>
                    <span class="pay-sum-total-val">${fRp(grand)}</span>
                </div>
            </div>

            ${paidAmount > 0 ? `
                <div class="paid-total-box show">
                    <div class="paid-total-row">
                        <span class="paid-total-lbl">Uang terkumpul</span>
                        <span class="paid-total-val">${fRp(paidAmount)}</span>
                    </div>
                </div>
            ` : ''}

            ${!fullyPaid ? `
                <div class="pay-input-box">
                    <label class="lbl">${paidAmount > 0 ? `Uang Tambahan (masih kurang ${fRp(remaining)})` : 'Uang Pembeli (Rp)'}</label>
                    <input type="number" class="inp" id="payAmt" placeholder="Ketik jumlah uang..." min="0" oninput="calcChange()">
                </div>

                <div id="changeBox" class="change-box">
                    <div class="change-lbl">Kembalian</div>
                    <div id="changeAmt" class="change-amt">Rp 0</div>
                </div>
                <div id="shortBox" class="short-box">
                    <div class="short-lbl">Uang masih kurang</div>
                    <div id="shortAmt" class="short-amt">Rp 0</div>
                    <button class="btn-a btn-block" id="addMoreBtn" style="margin-top:10px;display:none;" onclick="addMoreMoney()">
                        <i class="fas fa-plus-circle" style="margin-right:4px;"></i>Tambah Uang
                    </button>
                </div>

                <div class="quick-pay-row">
                    ${paidAmount === 0 ? `
                        <button class="btn-g" onclick="setQuickPay(${grand})">Uang Pas</button>
                    ` : `
                        <button class="btn-g" onclick="setQuickPay(${remaining})">Uang Pas (${fRp(remaining)})</button>
                    `}
                    ${[10000, 20000, 50000, 100000, 200000].map(n => `
                        <button class="btn-g" onclick="addToPay(${n})">+${fRp(n)}</button>
                    `).join('')}
                </div>

                <button class="btn-p btn-block" id="confirmPayBtn" onclick="confirmPay()" disabled>
                    <i class="fas fa-check-circle" style="margin-right:6px;"></i>Konfirmasi Pembayaran
                </button>

                <button class="btn-g btn-block" style="margin-top:8px;" onclick="cancelPay()">
                    Batal
                </button>
            ` : `
                <div class="change-box show">
                    <div class="change-lbl">Kembalian</div>
                    <div class="change-amt">${fRp(change)}</div>
                </div>
                <button class="btn-p btn-block" onclick="confirmPay()">
                    <i class="fas fa-check-circle" style="margin-right:6px;"></i>Selesaikan Transaksi
                </button>
                <button class="btn-g btn-block" style="margin-top:8px;" onclick="cancelPay()">
                    Batal
                </button>
            `}
        </div>
    `;

    if (!fullyPaid) {
        calcChange();
        setTimeout(() => {
            const inp = document.getElementById("payAmt");
            if (inp) inp.focus();
        }, 100);
    }
}

function setQuickPay(amount) {
    document.getElementById("payAmt").value = amount;
    calcChange();
}

// Tambah uang langsung tanpa input (untuk tombol cepat)
function addToPay(amount) {
    paidAmount += amount;
    renderPayModal();
    tmsg(`+${fRp(amount)} ditambahkan`, "success");
    if (navigator.vibrate) navigator.vibrate(30);
}

function calcChange() {
    const grand = parseInt(document.getElementById("payModal").dataset.grand) || 0;
    const inp = document.getElementById("payAmt");
    if (!inp) return;
    const additional = parseInt(inp.value) || 0;
    const totalPaid = paidAmount + additional;

    const chBox = document.getElementById("changeBox");
    const shBox = document.getElementById("shortBox");
    const cBtn = document.getElementById("confirmPayBtn");
    const addMoreBtn = document.getElementById("addMoreBtn");

    if (totalPaid >= grand && totalPaid > 0) {
        const change = totalPaid - grand;
        chBox.classList.add("show");
        shBox.classList.remove("show");
        document.getElementById("changeAmt").textContent = fRp(change);
        cBtn.disabled = false;
        if (addMoreBtn) addMoreBtn.style.display = "none";
    } else if (totalPaid > 0 && totalPaid < grand) {
        const short = grand - totalPaid;
        chBox.classList.remove("show");
        shBox.classList.add("show");
        document.getElementById("shortAmt").textContent = fRp(short);
        cBtn.disabled = true;
        // Tampilkan tombol "Tambah Uang" hanya kalau ada input manual
        if (addMoreBtn) {
            addMoreBtn.style.display = additional > 0 ? "block" : "none";
        }
    } else {
        chBox.classList.remove("show");
        shBox.classList.remove("show");
        cBtn.disabled = true;
        if (addMoreBtn) addMoreBtn.style.display = "none";
    }
}

// Tombol "Tambah Uang" - gabungkan input dengan paidAmount
function addMoreMoney() {
    const inp = document.getElementById("payAmt");
    if (!inp) return;
    const additional = parseInt(inp.value) || 0;
    if (additional <= 0) {
        tmsg("Masukkan jumlah uang dulu", "warning");
        return;
    }
    paidAmount += additional;
    renderPayModal();
    tmsg(`+${fRp(additional)} ditambahkan`, "success");
}

function cancelPay() {
    document.getElementById("payModal").classList.remove("on");
    paidAmount = 0;
}

// Override confirmPay pakai paidAmount + input terakhir
function confirmPay() {
    const grand = parseInt(document.getElementById("payModal").dataset.grand) || 0;

    // Ambil tambahan dari input (kalau ada)
    const inp = document.getElementById("payAmt");
    let additional = 0;
    if (inp) {
        additional = parseInt(inp.value) || 0;
        if (additional > 0) {
            paidAmount += additional;
        }
    }

    if (paidAmount < grand) {
        tmsg("Uang pembeli masih kurang!", "error");
        // Re-render untuk update UI
        renderPayModal();
        return;
    }

    const pay = paidAmount;
    const change = pay - grand;

    // Kurangi stok
    cart.forEach(c => {
        const it = items.find(i => i.id === c.iid);
        if (it) it.stock = Math.max(0, it.stock - c.qty);
    });

    const now = new Date();
    const ds = now.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
    const ts = now.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
    const invNo = "INV-" + now.getFullYear()
                + String(now.getMonth() + 1).padStart(2, "0")
                + String(now.getDate()).padStart(2, "0") + "-"
                + String(now.getHours()).padStart(2, "0")
                + String(now.getMinutes()).padStart(2, "0")
                + String(now.getSeconds()).padStart(2, "0");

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

    window._receiptData = { invNo, ds, ts, rows, sub, tdisc, grand, pay, change };

    const rc = document.getElementById("rcptContent");
    rc.innerHTML = `
        <div class="receipt-wrap">
            <div class="r-head">
                <div class="r-title">STRUK PEMBAYARAN</div>
                <div class="r-invoice">${invNo}</div>
            </div>
            <div class="r-date-row"><span>${ds}</span><span>${ts}</span></div>
            <div class="r-table-wrap">
                <div class="r-table-head">
                    <span>Barang</span>
                    <span style="text-align:center;">Qty</span>
                    <span style="text-align:right;">Harga</span>
                    <span style="text-align:right;">Jumlah</span>
                </div>
                ${rows.map(r => `
                    <div class="r-item">
                        <div>
                            <div class="r-item-name">${r.name}</div>
                            ${r.disc > 0 ? `<div class="r-item-disc">potongan -${fRp(r.disc)}</div>` : ''}
                        </div>
                        <span class="r-item-qty">${r.qty}</span>
                        <span class="r-item-price">${fRp(r.price)}</span>
                        <span class="r-item-total">${fRp(r.total)}</span>
                    </div>
                `).join('')}
            </div>
            <div class="r-row"><span style="color:var(--muted);">Subtotal</span><span>${fRp(sub)}</span></div>
            <div class="r-row"><span style="color:var(--red);">Potongan</span><span style="color:var(--red);">- ${fRp(tdisc)}</span></div>
            <div class="r-divider"></div>
            <div class="r-row" style="font-size:14px;">
                <span style="font-weight:700;">TOTAL</span>
                <span style="font-weight:700;color:var(--accent);font-size:16px;">${fRp(grand)}</span>
            </div>
            <div class="r-divider"></div>
            <div class="r-row"><span style="color:var(--muted);">Uang Pembeli</span><span style="font-weight:600;">${fRp(pay)}</span></div>
            <div class="r-row" style="font-size:14px;">
                <span style="font-weight:700;">Kembalian</span>
                <span style="font-weight:700;color:var(--amber);font-size:16px;">${fRp(change)}</span>
            </div>
            <div class="r-footer">Terima kasih atas pembelian Anda</div>
        </div>
        <div class="receipt-actions">
            <button class="btn-a" onclick="printReceipt()"><i class="fas fa-print" style="margin-right:5px;"></i>Cetak Struk</button>
            <button class="btn-p" onclick="closeRcpt()"><i class="fas fa-check" style="margin-right:5px;"></i>Selesai</button>
        </div>
    `;

    document.getElementById("payModal").classList.remove("on");
    document.getElementById("rcptModal").classList.add("on");

    cart = [];
    paidAmount = 0;
    rCart();
    rCat();
    updBadge();
}

// === PRINT STRUK ===
function printReceipt() {
    const d = window._receiptData;
    if (!d) return;
    const pw = window.open('', '', 'width=360,height=600');
    pw.document.write(`<!DOCTYPE html><html><head><title>Struk ${d.invNo}</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: monospace; font-size: 12px; padding: 16px; color: #000; background: #fff; }
        .c { text-align: center; }
        .b { font-weight: bold; }
        .line { border-top: 1px dashed #000; margin: 6px 0; }
        table { width: 100%; border-collapse: collapse; }
        th, td { text-align: left; padding: 2px 0; }
        th:nth-child(2), td:nth-child(2) { text-align: center; }
        th:nth-child(3), td:nth-child(3),
        th:nth-child(4), td:nth-child(4) { text-align: right; }
        .big { font-size: 14px; font-weight: bold; }
    </style></head><body>
        <div class="c">
            <div class="b" style="font-size:14px;">STRUK PEMBAYARAN</div>
            <div style="font-size:10px;">${d.invNo}</div>
            <div style="font-size:10px;">${d.ds} ${d.ts}</div>
        </div>
        <div class="line"></div>
        <table>
            <tr><th>Barang</th><th>Qty</th><th>Harga</th><th>Jumlah</th></tr>
            ${d.rows.map(r => `
                <tr>
                    <td>${r.name}${r.disc > 0 ? '<br><span style="color:red;font-size:10px;">potong -' + fRp(r.disc) + '</span>' : ''}</td>
                    <td>${r.qty}</td>
                    <td>${fRp(r.price)}</td>
                    <td class="b">${fRp(r.total)}</td>
                </tr>
            `).join('')}
        </table>
        <div class="line"></div>
        <div style="display:flex;justify-content:space-between;"><span>Subtotal</span><span>${fRp(d.sub)}</span></div>
        <div style="display:flex;justify-content:space-between;"><span>Potongan</span><span style="color:red;">-${fRp(d.tdisc)}</span></div>
        <div class="line"></div>
        <div style="display:flex;justify-content:space-between;" class="big">
            <span>TOTAL</span><span>${fRp(d.grand)}</span>
        </div>
        <div class="line"></div>
        <div style="display:flex;justify-content:space-between;"><span>Uang Pembeli</span><span class="b">${fRp(d.pay)}</span></div>
        <div style="display:flex;justify-content:space-between;" class="big">
            <span>Kembalian</span><span>${fRp(d.change)}</span>
        </div>
        <div class="line"></div>
        <div class="c" style="margin-top:10px;font-size:10px;">Terima kasih</div>
    </body></html>`);
    pw.document.close();
    setTimeout(() => pw.print(), 300);
}

function closeRcpt() {
    document.getElementById("rcptModal").classList.remove("on");
}

// === EDIT BARANG (dengan edit gambar) ===
function opEdit(id) {
    const it = items.find(i => i.id === id);
    if (!it) return;
    const ec = document.getElementById("editContent");
    ec.innerHTML = `
        <div style="padding:22px;">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:18px;">
                <h2 class="modal-title">Edit Barang</h2>
                <button onclick="clEdit()" class="close-btn"><i class="fas fa-xmark"></i></button>
            </div>

            <!-- Edit Gambar -->
            <div style="margin-bottom:14px;">
                <label class="lbl">Gambar Barang</label>
                <div class="img-upload-box" style="height:160px;" onclick="document.getElementById('eImgInput').click()">
                    <img id="eImgPreview" src="${it.img}" alt="" style="display:block;">
                </div>
                <input type="file" id="eImgInput" accept="image/*" style="display:none;" onchange="hImgUploadEdit(event)">
                <input type="hidden" id="eImgData" value="${it.img}">
                <div style="display:flex;gap:6px;margin-top:8px;">
                    <button class="btn-g btn-xs" onclick="document.getElementById('eImgInput').click()" style="flex:1;">
                        <i class="fas fa-camera" style="margin-right:4px;"></i>Ganti Gambar
                    </button>
                    <button class="btn-g btn-xs" onclick="resetEditImg('${it.img}')" style="flex:0 0 auto;">
                        <i class="fas fa-rotate-left"></i>
                    </button>
                </div>
                <div style="margin-top:10px;">
                    <div class="lbl" style="margin-bottom:6px;">Atau pilih dari galeri:</div>
                    <div class="preset-row">
                        ${PRESET_IMAGES.map(url => `
                            <div class="preset-img ${url === it.img ? 'on' : ''}" onclick="setPresetImgEdit('${url}');highlightPreset(this)">
                                <img src="${url}" alt="">
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>

            <div style="margin-bottom:10px;">
                <label class="lbl">Nama</label>
                <input type="text" class="inp" id="eN" value="${it.name}">
            </div>
            <div style="margin-bottom:10px;">
                <label class="lbl">Harga Saat Ini</label>
                <div style="font-size:16px;font-weight:700;color:var(--accent);font-family:'Space Grotesk',sans-serif;">${fRp(it.price)}</div>
            </div>
            <div class="two-col" style="margin-bottom:14px;">
                <div>
                    <label class="lbl">Harga Baru</label>
                    <input type="number" class="inp" id="eP" value="${it.price}" min="0">
                </div>
                <div>
                    <label class="lbl">Stok Baru</label>
                    <input type="number" class="inp" id="eS" value="${it.stock}" min="0">
                </div>
            </div>

            <div style="display:flex;gap:8px;">
                <button class="btn-r" onclick="hDel(${it.id})" style="padding:10px 14px;"><i class="fas fa-trash"></i></button>
                <div style="flex:1;display:flex;gap:8px;justify-content:flex-end;">
                    <button class="btn-g" onclick="clEdit()">Batal</button>
                    <button class="btn-p btn-sm" onclick="svEdit(${it.id})">
                        <i class="fas fa-check" style="margin-right:4px;"></i>Simpan
                    </button>
                </div>
            </div>
        </div>
    `;
    document.getElementById("editModal").classList.add("on");
}

function highlightPreset(el) {
    document.querySelectorAll(".preset-img").forEach(p => p.classList.remove("on"));
    el.classList.add("on");
}

function resetEditImg(originalUrl) {
    document.getElementById("eImgData").value = originalUrl;
    document.getElementById("eImgPreview").src = originalUrl;
    document.querySelectorAll(".preset-img").forEach(p => p.classList.remove("on"));
}

function clEdit() {
    document.getElementById("editModal").classList.remove("on");
}

function svEdit(id) {
    const it = items.find(i => i.id === id);
    const np = parseInt(document.getElementById("eP").value);
    const ns = parseInt(document.getElementById("eS").value);
    const nn = document.getElementById("eN").value.trim();
    const ni = document.getElementById("eImgData").value || it.img;

    if (isNaN(np) || np < 0) { tmsg("Harga tidak valid", "error"); return; }
    if (isNaN(ns) || ns < 0) { tmsg("Stok tidak valid", "error"); return; }
    if (!nn) { tmsg("Nama tidak boleh kosong", "error"); return; }

    const oldImg = it.img;
    it.name = nn;
    it.price = np;
    it.stock = ns;
    it.img = ni;

    cart.forEach(c => {
        if (c.iid === id) {
            const mx = it.price * c.qty;
            if (c.disc >= mx) c.disc = 0;
        }
    });
    clEdit();
    rCat();
    rCart();
    tmsg(`"${nn}" diperbarui`, "success");
}

function hDel(id) {
    const it = items.find(i => i.id === id);
    const ec = document.getElementById("editContent");
    const ov = document.createElement("div");
    ov.style.cssText = "position:absolute;inset:0;background:rgba(255,255,255,0.97);border-radius:18px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;z-index:10;padding:30px;text-align:center;";
    ov.innerHTML = `
        <i class="fas fa-triangle-exclamation" style="font-size:32px;color:var(--red);"></i>
        <p style="font-size:13px;">Hapus <strong>"${it.name}"</strong>?</p>
        <div style="display:flex;gap:8px;margin-top:4px;">
            <button class="btn-g" onclick="this.parentElement.parentElement.remove()">Batal</button>
            <button class="btn-r" onclick="cfDel(${id})">Hapus</button>
        </div>
    `;
    ec.style.position = "relative";
    ec.appendChild(ov);
}

function cfDel(id) {
    const it = items.find(i => i.id === id);
    items = items.filter(i => i.id !== id);
    cart = cart.filter(c => c.iid !== id);
    clEdit();
    rCats();
    rCat();
    rCart();
    updBadge();
    tmsg(`"${it.name}" dihapus`, "error");
}

// === TAMBAH BARANG ===
function opAdd() {
    document.getElementById("addModal").classList.add("on");
    document.getElementById("addF").reset();
    // Reset preview gambar
    document.getElementById("aImgData").value = "";
    document.getElementById("aImgPreview").style.display = "none";
    document.getElementById("aImgPreview").src = "";
    document.getElementById("aImgPlaceholder").style.display = "block";
}

function clAdd() {
    document.getElementById("addModal").classList.remove("on");
}

function hAdd(e) {
    e.preventDefault();
    const n = document.getElementById("aN").value.trim();
    const c = document.getElementById("aC").value;
    const p = parseInt(document.getElementById("aP").value);
    const s = parseInt(document.getElementById("aS").value);
    const img = document.getElementById("aImgData").value || `https://picsum.photos/seed/nw${nxId}/400/300.jpg`;
    if (!n || !c || isNaN(p) || isNaN(s)) { tmsg("Lengkapi semua field", "error"); return; }

    items.push({
        id: nxId++,
        name: n,
        cat: c,
        price: Math.max(0, p),
        stock: Math.max(0, s),
        img: img
    });
    clAdd();
    rCats();
    rCat();
    tmsg(`"${n}" ditambahkan`, "success");
}

// === MODAL CLOSE (klik overlay) ===
["payModal", "rcptModal", "editModal", "addModal", "catModal"].forEach(id => {
    const el = document.getElementById(id);
    if (el) {
        el.addEventListener("click", function(e) {
            if (e.target === this) {
                this.classList.remove("on");
                if (id === "payModal") paidAmount = 0;
            }
        });
    }
});

// === KEYBOARD ESC ===
document.addEventListener("keydown", e => {
    if (e.key === "Escape") {
        document.querySelectorAll(".mo.on").forEach(m => m.classList.remove("on"));
        paidAmount = 0;
    }
});

// === INIT ===
rCats();
rCat();
rCart();
updBadge();
updCatSelect();

// Deteksi mobile & default ke panel katalog
if (window.innerWidth <= 900) {
    swPanel("catalog");
}
