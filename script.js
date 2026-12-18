// ===== GANTI DATA DI SINI =====
const DATA = {
    panggilan: "Shabira",
    nama: "Shabira Humaira Nur Diman",
    lahir: "Lahir di Sukabumi, 16 Desember 2026",
    ayah: "Bapak Diman Sukandar",
    ibu: "Ibu Siti Nursa'diah",
    tanggal: "Selasa, 22 Desember 2026",
    pukul: "10.00 WIB - selesai",
    alamat: "Jl. Sawahbera Kp. Babakanpendeuy, Kel. Dayeuhluhur, Kec. Warudoyong, Kota Sukabumi, Jawa Barat 43134",
};
const WAKTU_ACARA = "2026-12-22T10:00:00+07:00";
const LINK_MAPS = "https://maps.app.goo.gl/hpuddLuPSZiW9iVt8";
const NO_WA = "6285724423480"; // awali 62, tanpa + atau 0
const REKENING = [
    { bank: "BSI", nomor: "7139778628", an: "Siti Nursadiah" },
    { bank: "DANA", nomor: "085724423480", an: "Diman Sukandar" },
];
const URL_SCRIPT = "https://script.google.com/macros/s/AKfycbzQcxUMEQoKXbrHc38WujMiiWYpRIXic7Kef_4BvbrYJ0FMcgOTeTlXFu4Azj2cvcFu1w/exec";
// ==============================

const $ = (s) => document.querySelector(s);

document.querySelectorAll("[data-isi]").forEach((el) => (el.textContent = DATA[el.dataset.isi]));
if ($("#peta")) $("#peta").href = LINK_MAPS;

// Nama tamu dari link: index.html?to=Budi
const tamu = new URLSearchParams(location.search).get("to");
if (tamu && $("#tamu")) $("#tamu").textContent = tamu;

// ===== MUSIK =====
const lagu = $("#lagu");
const tombolMusik = $("#musik");
const mulaiDetik = 20; // Mulai dari detik ke-20

const putar = () => {
    if (!lagu) return;
    if (lagu.currentTime < mulaiDetik) {
        lagu.currentTime = mulaiDetik;
    }
    lagu.play().catch((err) => console.log("Gagal memutar:", err));
};

if (lagu && tombolMusik) {
    lagu.onplay = () => tombolMusik.classList.add("putar");
    lagu.onpause = () => tombolMusik.classList.remove("putar");

    tombolMusik.addEventListener("click", () => {
        if (lagu.paused) {
            putar();
        } else {
            lagu.pause();
        }
    });
}

// ===== AUTO-SCROLL =====
let autoScrollAktif = false;
let timerScroll;

const mulaiAutoScroll = (kecepatan = 0.7) => {
    autoScrollAktif = true;

    const jalan = () => {
        if (!autoScrollAktif) return;

        const mentokBawah = window.innerHeight + window.scrollY >= document.body.scrollHeight - 2;
        if (mentokBawah) {
            autoScrollAktif = false;
            return;
        }

        window.scrollBy(0, kecepatan);
        timerScroll = requestAnimationFrame(jalan);
    };

    timerScroll = requestAnimationFrame(jalan);
};

const stopAutoScroll = () => {
    autoScrollAktif = false;
    cancelAnimationFrame(timerScroll);
};

window.addEventListener("wheel", stopAutoScroll, { passive: true });
window.addEventListener("touchstart", stopAutoScroll, { passive: true });

// ===== BUKA UNDANGAN =====
if ($("#buka")) {
    $("#buka").onclick = () => {
        $("#cover").classList.add("buka");
        document.body.classList.remove("terkunci");
        if (tombolMusik) tombolMusik.hidden = false;
        putar();

        setTimeout(() => {
            mulaiAutoScroll(0.7);
        }, 1000);
    };
}

// ===== ANIMASI MUNCUL HADITS =====
const bingkai = $(".bingkai");
if (bingkai && "IntersectionObserver" in window) {
    bingkai.classList.add("tunggu");
    const pengamat = new IntersectionObserver(([entri]) => {
        if (entri.isIntersecting) {
            bingkai.classList.remove("tunggu");
            pengamat.disconnect();
        }
    }, { threshold: 0.2 });
    pengamat.observe(bingkai);
}

// ===== COUNTDOWN =====
function hitungMundur() {
    const sisa = Math.max(0, new Date(WAKTU_ACARA) - Date.now()) / 1000;
    if ($("#hari")) $("#hari").textContent = Math.floor(sisa / 86400);
    if ($("#jam")) $("#jam").textContent = Math.floor(sisa / 3600) % 24;
    if ($("#menit")) $("#menit").textContent = Math.floor(sisa / 60) % 60;
    if ($("#detik")) $("#detik").textContent = Math.floor(sisa) % 60;
}
hitungMundur();
setInterval(hitungMundur, 1000);

// ===== RSVP KE WHATSAPP =====
if ($("#rsvp")) {
    $("#rsvp").onsubmit = (e) => {
        e.preventDefault();
        const f = new FormData(e.target);
        const teks = `Assalamu'alaikum, saya ${f.get("nama")}. ${f.get("hadir")} (${f.get("jumlah")} orang) di acara aqiqah ${DATA.panggilan}.`;
        window.open(`https://wa.me/${NO_WA}?text=${encodeURIComponent(teks)}`, "_blank");
    };
}

// ===== BUKU TAMU ONLINE (GOOGLE SHEETS) =====
function renderUcapan(list) {
    if (!$("#daftar")) return;
    $("#daftar").replaceChildren(...list.map((u) => {
        const li = document.createElement("li");
        const b = document.createElement("b");
        b.textContent = u.nama;
        li.append(b, document.createElement("br"), u.pesan);
        return li;
    }));
}

async function muatUcapan() {
    try {
        const res = await fetch(URL_SCRIPT);
        const data = await res.json();
        renderUcapan(data);
    } catch (err) {
        console.log("Gagal memuat doa:", err);
    }
}
muatUcapan();

if ($("#doa")) {
    $("#doa").onsubmit = async (e) => {
        e.preventDefault();
        const f = new FormData(e.target);
        const payload = { nama: f.get("nama"), pesan: f.get("pesan") };
        const btn = e.target.querySelector("button");
        if (btn) btn.disabled = true;

        try {
            await fetch(URL_SCRIPT, {
                method: "POST",
                mode: "no-cors",
                headers: { "Content-Type": "text/plain" },
                body: JSON.stringify(payload),
            });
            e.target.reset();
            setTimeout(muatUcapan, 1000);
        } catch (err) {
            alert("Gagal mengirim doa, coba lagi ya.");
        } finally {
            if (btn) btn.disabled = false;
        }
    };
}

// ===== KARTU REKENING + TOMBOL SALIN =====
if ($("#rekening")) {
    REKENING.forEach((r) => {
        const kartu = document.createElement("div");
        kartu.className = "kartu";
        kartu.innerHTML = `<b>🎁 ${r.bank}</b><span class="norek">${r.nomor}</span><span>a.n. ${r.an}</span><button>📋 Salin Nomor</button>`;
        const tombol = kartu.querySelector("button");
        tombol.onclick = async () => {
            try {
                await navigator.clipboard.writeText(r.nomor);
                tombol.textContent = "✅ Tersalin!";
            } catch {
                getSelection().selectAllChildren(kartu.querySelector(".norek"));
                tombol.textContent = "Tekan lama nomor untuk salin";
            }
            setTimeout(() => (tombol.textContent = "📋 Salin Nomor"), 2000);
        };
        $("#rekening").append(kartu);
    });
}