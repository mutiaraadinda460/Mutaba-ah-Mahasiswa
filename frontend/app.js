// app.js (Logika Akun dan Data)

// --- Konfigurasi API Data ---
const API_URL = 'PASTE_URL_WEB_APP_YANG_VALID_DI_SINI'; 

function initializeApp() {
    // Menyimpan akun default (jika belum ada)
    if (!localStorage.getItem('userEmail')) {
        localStorage.setItem('userEmail', 'mhs@example.com');
        localStorage.setItem('userPassword', '123456');
        localStorage.setItem('userRole', 'mahasiswa');
        localStorage.setItem('pembinaEmail', 'pembina@example.com');
        localStorage.setItem('pembinaPassword', '123456');
        localStorage.setItem('pembinaRole', 'pembina');
        localStorage.setItem('adminEmail', 'admin@example.com');
        localStorage.setItem('adminPassword', '123456');
        localStorage.setItem('adminRole', 'admin');
    }
}
initializeApp();

// Fungsi untuk toggle password
function togglePassword(id) {
    var passwordField = document.getElementById(id);
    var toggleIcon = passwordField.nextElementSibling;
    
    if (passwordField.type === "password") {
        passwordField.type = "text";
        if (toggleIcon) toggleIcon.innerHTML = '👁️'; 
    } else {
        passwordField.type = "password";
        if (toggleIcon) toggleIcon.innerHTML = '🚫';
    }
}

// Fungsi Logout (Hanya redirect, data tetap tersimpan)
function handleLogout() {
    alert('Anda telah keluar.');
    window.location.href = 'login.html'; 
}


// Fungsi Login
function handleLogin(event) {
    event.preventDefault(); 
    
    const emailInput = document.getElementById('email').value;
    const passwordInput = document.getElementById('password').value;
    
    if (!emailInput || !passwordInput) {
        alert('❌ Mohon isi Email dan Kata Sandi Anda.');
        return;
    }
    
    function redirectToDashboard(role) {
        // Mengubah userRole aktif di localStorage untuk keperluan halaman Pengaturan
        localStorage.setItem('activeRole', role); 
        
        if (role === 'admin') {
            window.location.href = 'MenuUtamaAdmin.html';
        } else if (role === 'pembina') {
            window.location.href = 'menuutamapembina.html';
        } else {
            window.location.href = 'menuutamamahasiswa.html';
        }
    }

    // Cek Akun Mahasiswa/Primary User
    if (emailInput === localStorage.getItem('userEmail') && passwordInput === localStorage.getItem('userPassword')) {
        alert(`✅ Login Berhasil! Selamat datang ${localStorage.getItem('userRole')}.`);
        redirectToDashboard(localStorage.getItem('userRole'));
        return;
    }
    
    // Cek Akun Pembina Default
    if (emailInput === localStorage.getItem('pembinaEmail') && passwordInput === localStorage.getItem('pembinaPassword')) {
        alert('✅ Login Berhasil! Selamat datang Pembina.');
        redirectToDashboard('pembina');
        return;
    }
    
    // Cek Akun Admin Default
    if (emailInput === localStorage.getItem('adminEmail') && passwordInput === localStorage.getItem('adminPassword')) {
        alert('✅ Login Berhasil! Selamat datang Admin.');
        redirectToDashboard('admin');
        return;
    }

    alert('❌ Kata Sandi atau Email salah. Silakan coba lagi.');
}

// Fungsi Registrasi
function handleRegistration(event) {
    event.preventDefault(); 
    
    const nama = document.getElementById('nama').value;
    const peran = document.getElementById('peran').value; 
    const email = document.getElementById('reg-email').value;
    const password = document.getElementById('reg-password').value;
    const confirmation = document.getElementById('konfirmasi').value;

    if (password !== confirmation) {
        alert('❌ Gagal! Kata Sandi dan Konfirmasi harus sama.');
        return;
    }
    if (!peran) {
        alert('❌ Gagal! Mohon pilih peran Anda.');
        return;
    }

    // SIMULASI: Simpan akun baru
    localStorage.setItem('userEmail', email);
    localStorage.setItem('userPassword', password);
    localStorage.setItem('userName', nama);
    localStorage.setItem('userRole', peran); 

    alert(`✅ Pendaftaran sebagai ${peran} Berhasil! Silakan Login.`);
    document.getElementById('registrationForm').reset();
    window.location.href = 'login.html';
}

// Fungsi Reset Password
function handleResetPassword(event) {
    event.preventDefault(); 

    const newPassword = document.getElementById('new-password').value;
    const confirmPassword = document.getElementById('confirm-password').value;
    const email = document.getElementById('reset-email').value;
    
    const storedEmail = localStorage.getItem('userEmail');
    const storedEmailPmb = localStorage.getItem('pembinaEmail');
    const storedEmailAdm = localStorage.getItem('adminEmail'); 

    if (email !== storedEmail && email !== storedEmailPmb && email !== storedEmailAdm) {
         alert('❌ Email tidak terdaftar atau tidak cocok.');
         return;
    }
    
    if (newPassword !== confirmPassword) {
        alert('❌ Gagal! Kata Sandi Baru dan Konfirmasi harus sama.');
        return;
    }

    if (email === storedEmail) {
        localStorage.setItem('userPassword', newPassword); 
    } else if (email === storedEmailPmb) {
        localStorage.setItem('pembinaPassword', newPassword);
    } else if (email === storedEmailAdm) { 
        localStorage.setItem('adminPassword', newPassword);
    }
    
    alert('✅ Kata Sandi berhasil diubah! Silakan Login menggunakan sandi baru.');
    window.location.href = 'login.html'; 
}

// ============== FUNGSI MEMUAT DATA MUTABA'AH (API INTEGRATION) ==============

function loadBinaanData() {
    const tbody = document.querySelector('.binaan-table tbody');
    if (!tbody) return;

    tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; padding: 15px;">⏳ Sedang memuat data dari Google Sheet...</td></tr>';

    fetch(API_URL)
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return response.json();
        })
        .then(data => {
            if (!Array.isArray(data) || data.length === 0) {
                 tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; padding: 15px;">Data mahasiswa binaan masih kosong.</td></tr>';
                 return;
            }
            
            tbody.innerHTML = ''; 

            data.forEach(mhs => {
                const rataShalat = parseFloat(mhs.RataShalat || 0).toFixed(1);
                
                const newRow = `
                    <tr>
                        <td>${mhs.Nama || '-'}</td>
                        <td>${mhs.Kelompok || '-'}</td>
                        <td><span class="rata-rata-box">${rataShalat}</span></td>
                        <td>${mhs.TotalTilawah || '0'} halaman</td>
                        <td>${mhs.Kehadiran || '0'}%</td>
                        <td>${mhs.Catatan || '-'}</td>
                        <td>
                            <a href="lihatgrafik.html?id=${mhs.NIM || mhs.KodeUnik}" class="action-link">
                                Lihat Grafik ➡️
                            </a>
                        </td>
                    </tr>
                `;
                tbody.innerHTML += newRow;
            });
        })
        .catch(error => {
            console.error('Gagal mengambil data Mutaba\'ah:', error);
            tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; color: red; padding: 15px;">❌ Gagal memuat data. Periksa URL API di app.js.</td></tr>';
        });
}