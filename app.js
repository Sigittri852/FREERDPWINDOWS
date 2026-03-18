const STORAGE_KEY = 'tracker_no_hp_data_v1';

const form = document.getElementById('trackerForm');
const messageEl = document.getElementById('message');
const dataBody = document.getElementById('dataBody');
const gpsButton = document.getElementById('gpsButton');

const fields = {
  phoneNumber: document.getElementById('phoneNumber'),
  fullName: document.getElementById('fullName'),
  address: document.getElementById('address'),
  latitude: document.getElementById('latitude'),
  longitude: document.getElementById('longitude'),
  bio: document.getElementById('bio')
};

function getItems() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function setItems(items) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

function setMessage(text, isError = false) {
  messageEl.textContent = text;
  messageEl.style.color = isError ? '#ff8b9b' : '#9aa9c7';
}

function isValidCoordinate(value) {
  if (value === null || value === undefined || value === '') return false;
  return !Number.isNaN(Number(value));
}

function clearForm() {
  form.reset();
}

function renderTable() {
  const items = getItems();

  if (!items.length) {
    dataBody.innerHTML = '<tr><td colspan="8" class="empty">Belum ada data tersimpan.</td></tr>';
    return;
  }

  dataBody.innerHTML = items
    .map(
      (item) => `
      <tr>
        <td>${item.phoneNumber}</td>
        <td>${item.fullName}</td>
        <td>${item.address}</td>
        <td>${item.latitude}</td>
        <td>${item.longitude}</td>
        <td>${item.bio || '-'}</td>
        <td>${new Date(item.createdAt).toLocaleString('id-ID')}</td>
        <td><button class="danger" data-id="${item.id}">Hapus</button></td>
      </tr>
    `
    )
    .join('');
}

function saveData(event) {
  event.preventDefault();

  const payload = {
    id: crypto.randomUUID(),
    phoneNumber: fields.phoneNumber.value.trim(),
    fullName: fields.fullName.value.trim(),
    address: fields.address.value.trim(),
    latitude: fields.latitude.value.trim(),
    longitude: fields.longitude.value.trim(),
    bio: fields.bio.value.trim(),
    createdAt: new Date().toISOString()
  };

  if (!payload.phoneNumber || !payload.fullName || !payload.address) {
    setMessage('Nomor HP, nama, dan alamat wajib diisi.', true);
    return;
  }

  if (!isValidCoordinate(payload.latitude) || !isValidCoordinate(payload.longitude)) {
    setMessage('Latitude dan longitude harus berupa angka valid.', true);
    return;
  }

  const items = getItems();
  items.unshift(payload);
  setItems(items);

  renderTable();
  clearForm();
  setMessage('Data berhasil disimpan.');
}

function removeData(id) {
  const items = getItems();
  const next = items.filter((item) => item.id !== id);
  setItems(next);
  renderTable();
  setMessage('Data berhasil dihapus.');
}

function getCurrentLocation() {
  if (!('geolocation' in navigator)) {
    setMessage('Geolocation tidak didukung browser ini.', true);
    return;
  }

  setMessage('Mengambil lokasi...');

  navigator.geolocation.getCurrentPosition(
    (position) => {
      fields.latitude.value = String(position.coords.latitude);
      fields.longitude.value = String(position.coords.longitude);
      setMessage('Lokasi berhasil diambil.');
    },
    (error) => {
      setMessage(`Gagal mengambil lokasi: ${error.message}`, true);
    },
    { enableHighAccuracy: true, timeout: 10000 }
  );
}

form.addEventListener('submit', saveData);
gpsButton.addEventListener('click', getCurrentLocation);

dataBody.addEventListener('click', (event) => {
  const target = event.target;
  if (!(target instanceof HTMLButtonElement)) return;
  const id = target.getAttribute('data-id');
  if (!id) return;
  removeData(id);
});

renderTable();