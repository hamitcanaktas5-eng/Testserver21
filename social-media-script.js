// ─── FİYAT VERİSİ ───
const SERVICES = {
    instagram: {
        takipci: { label: 'Takipçi', icon: '👥', pricePerK: 100, min: 200,  max: 10000,  status: 'active' },
        begeni:  { label: 'Beğeni',  icon: '❤️', pricePerK: 100, min: 500,  max: 50000,  status: 'active' },
        izlenme: { label: 'İzlenme', icon: '▶️', pricePerK: 0,   min: 0,    max: 0,      status: 'maintenance' }
    },
    tiktok: {
        takipci: { label: 'Takipçi', icon: '👥', pricePerK: 150, min: 350,  max: 35000,  status: 'active' },
        begeni:  { label: 'Beğeni',  icon: '❤️', pricePerK: 80,  min: 200,  max: 100000, status: 'active' },
        izlenme: { label: 'İzlenme', icon: '▶️', pricePerK: 0,   min: 0,    max: 0,      status: 'maintenance' }
    }
};

let selectedApi = null;
let selectedSvc = null;

// ─── SİDEBAR ───
function toggleSidebar() {
    document.getElementById('sidebar').classList.toggle('open');
    document.getElementById('overlay').classList.toggle('active');
}

// ─── MESAİ ───
function isWorkingHours() {
    const now  = new Date();
    const day  = now.getDay();
    const time = now.getHours() + now.getMinutes() / 60;
    if (day === 0 || day === 6) return true;
    return time >= 17 && time < 24;
}

// ─── PLATFORM SEÇME ───
function selectPlatform(api) {
    selectedApi = api;
    selectedSvc = null;

    // Platform kart highlight
    document.querySelectorAll('.platform-card').forEach(c => c.classList.remove('active'));
    document.getElementById('pc-' + api).classList.add('active');

    // Servis kartlarını göster
    renderServiceCards(api);

    // Miktar ve fiyat sıfırla
    resetAmount();
}

// ─── SERVİS KARTLARINI RENDER ───
function renderServiceCards(api) {
    const container = document.getElementById('serviceCardContainer');
    const group     = document.getElementById('serviceGroup');

    const svcs = SERVICES[api];
    container.innerHTML = Object.entries(svcs).map(([key, s]) => {
        if (s.status === 'maintenance') {
            return `<button class="service-card maintenance" disabled>
                <span class="svc-icon">${s.icon}</span>
                <span class="svc-label">${s.label}</span>
                <span class="svc-badge">🔧 Bakımda</span>
            </button>`;
        }
        return `<button class="service-card" id="sc-${key}" onclick="selectService('${key}')">
            <span class="svc-icon">${s.icon}</span>
            <span class="svc-label">${s.label}</span>
            <span class="svc-price">₺${s.pricePerK}/1K</span>
        </button>`;
    }).join('');

    group.style.display = 'flex';
}

// ─── SERVİS SEÇME ───
function selectService(svc) {
    selectedSvc = svc;

    // Servis kart highlight
    document.querySelectorAll('.service-card').forEach(c => c.classList.remove('active'));
    const card = document.getElementById('sc-' + svc);
    if (card) card.classList.add('active');

    // Miktar input göster
    const s = SERVICES[selectedApi][svc];
    document.getElementById('amountHint').textContent =
        'Min ' + s.min.toLocaleString('tr-TR') + ' – Maks ' + s.max.toLocaleString('tr-TR');
    document.getElementById('amountInput').min   = s.min;
    document.getElementById('amountInput').max   = s.max;
    document.getElementById('amountInput').value = '';
    document.getElementById('amountInfo').textContent = '';
    document.getElementById('amountInfo').className = 'amount-info';
    document.getElementById('amountGroup').style.display = 'flex';

    hidePriceBox();
    hideScheduleCard();
    document.getElementById('buyBtn').disabled = true;

    setTimeout(() => document.getElementById('amountInput').focus(), 100);
}

// ─── MİKTAR DEĞİŞTİ ───
function onAmountChange() {
    const amount  = parseInt(document.getElementById('amountInput').value) || 0;
    const infoEl  = document.getElementById('amountInfo');

    hidePriceBox();
    hideScheduleCard();
    document.getElementById('buyBtn').disabled = true;
    infoEl.className   = 'amount-info';
    infoEl.textContent = '';

    if (!selectedApi || !selectedSvc || !amount) return;

    const s = SERVICES[selectedApi][selectedSvc];

    if (amount < s.min) {
        infoEl.className   = 'amount-info error';
        infoEl.textContent = '⚠ En az ' + s.min.toLocaleString('tr-TR') + ' girilmelidir.';
        return;
    }
    if (amount > s.max) {
        infoEl.className   = 'amount-info error';
        infoEl.textContent = '⚠ En fazla ' + s.max.toLocaleString('tr-TR') + ' girilebilir.';
        return;
    }

    infoEl.className   = 'amount-info ok';
    infoEl.textContent = '✓ Geçerli miktar';

    const total = (amount / 1000) * s.pricePerK;
    document.getElementById('priceTotal').textContent = '₺' + total.toFixed(2);
    document.getElementById('priceBox').classList.add('show');

    updateScheduleCard();
    document.getElementById('buyBtn').disabled = false;
}

// ─── MESAİ KARTI ───
function updateScheduleCard() {
    const card    = document.getElementById('scheduleCard');
    const icon    = document.getElementById('scheduleIcon');
    const title   = document.getElementById('scheduleTitle');
    const text    = document.getElementById('scheduleText');
    const working = isWorkingHours();

    card.className = 'schedule-card show ' + (working ? 'mesai-ici' : 'mesai-disi');

    if (working) {
        icon.innerHTML    = '<i class="fas fa-check-circle"></i>';
        title.textContent = 'Mesai Saatlerindeyiz ✓';
        text.textContent  = 'Siparişiniz en geç 30 dakika içinde başlayacaktır.';
    } else {
        icon.innerHTML  = '<i class="fas fa-moon"></i>';
        title.textContent = 'Mesai Saati Dışı';
        text.innerHTML    =
            'Siparişiniz alınacak ve aşağıdaki mesai saatlerinde başlayacaktır:<br><br>' +
            '📅 <strong>Hafta içi:</strong> 17:00 – 00:00<br>' +
            '📅 <strong>Hafta sonu:</strong> 7/24 aktif';
    }
}

function hidePriceBox()    { document.getElementById('priceBox').classList.remove('show'); }
function hideScheduleCard() {
    const c = document.getElementById('scheduleCard');
    c.className = 'schedule-card';
}

// ─── SİPARİŞ VER ───
async function handleOrder() {
    if (!selectedApi || !selectedSvc) return;
    const amount = parseInt(document.getElementById('amountInput').value) || 0;
    if (!amount) return;

    const s       = SERVICES[selectedApi][selectedSvc];
    const total   = (amount / 1000) * s.pricePerK;
    const orderId = 'SMM' + Date.now();

    // TODO: Firebase bakiye kontrolü
    const balance = 0;
    if (balance < total) {
        await RoxyUI.alert('Yetersiz Bakiye', 'Sipariş vermek için yeterli bakiyeniz bulunmuyor.<br><br>Bakiye eklemek için yönlendiriliyorsunuz.', 'warning');
        window.location.href = 'balance.html';
        return;
    }

    const platformName = selectedApi === 'instagram' ? 'Instagram' : 'TikTok';
    const working  = isWorkingHours();
    const timeMsg  = working
        ? 'Siparişiniz en geç 30 dakika içinde başlayacaktır.'
        : 'Siparişiniz mesai saatlerinde başlayacaktır.';

    const ok = await RoxyUI.confirm(
        'Sipariş Özeti',
        'Platform: <strong>' + platformName + '</strong><br>' +
        'Servis: <strong>' + s.label + '</strong><br>' +
        'Miktar: <strong>' + amount.toLocaleString('tr-TR') + '</strong><br>' +
        'Tutar: <strong>₺' + total.toFixed(2) + '</strong><br><br>' +
        'Sipariş No: <strong>' + orderId + '</strong><br><br>' + timeMsg,
        'Onayla', 'İptal'
    );

    if (ok) {
        // TODO: Firebase – bakiye düş, sipariş kaydet
        RoxyUI.toast('Siparişiniz alındı! No: ' + orderId, 'success', 5000);
        resetAll();
    }
}

// ─── SIFIRLA ───
function resetAmount() {
    document.getElementById('serviceGroup').style.display = 'none';
    document.getElementById('amountGroup').style.display  = 'none';
    document.getElementById('amountInput').value = '';
    document.getElementById('amountInfo').textContent = '';
    hidePriceBox();
    hideScheduleCard();
    document.getElementById('buyBtn').disabled = true;
}

function resetAll() {
    selectedApi = null;
    selectedSvc = null;
    document.querySelectorAll('.platform-card').forEach(c => c.classList.remove('active'));
    resetAmount();
}
