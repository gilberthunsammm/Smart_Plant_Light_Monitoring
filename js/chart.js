
/*
=================================================
FILE: chart.js
PROJECT: Smart Plant Monitoring

FUNGSI:
1. Mengambil data sensor dari Supabase.
2. Menampilkan nilai Lux terbaru.
3. Membuat grafik garis menggunakan Chart.js.
4. Menampilkan riwayat sensor.
5. Memperbarui data setiap 5 detik.
=================================================
*/


// ================================================
// BAGIAN 1: PERSIAPAN VARIABEL
// ================================================

// Mengambil koneksi database dari supabase.js.
const database = window.supabaseClient;

// Variabel untuk menyimpan objek grafik.
let luxChart = null;


// ================================================
// BAGIAN 2: MENGAMBIL DATA SENSOR
// ================================================

async function getSensorData() {

    try {

        // Mengambil data dari tabel sensor_data.
        const { data, error } = await database

            .from('sensor_data')

            .select('id, lux, created_at')

            // Mengurutkan berdasarkan waktu terbaru.
            .order('created_at', { ascending: false })

            // Membatasi data maksimal 20 baris.
            .limit(20);


        // Jika terjadi error, hentikan proses.
        if (error) {

            throw error;

        }


        // Mengembalikan data.
        return data || [];


    } catch (error) {

        // Menampilkan error pada console browser.
        console.error('Gagal mengambil data sensor:', error);

        throw error;

    }

}


// ================================================
// BAGIAN 3: MENAMPILKAN NILAI LUX TERBARU
// ================================================

function updateCurrentLux(data) {

    // Mengambil elemen nilai Lux dari HTML.
    const luxElement = document.getElementById('currentLux');

    // Memastikan elemen tersedia.
    if (!luxElement) return;

    // Jika belum ada data sensor.
    if (data.length === 0) {

        luxElement.textContent = '0 Lux';

        return;

    }

    // Mengambil data sensor paling terbaru.
    const latestLux = Number(data[0].lux);

    // Menampilkan nilai Lux pada website.
    luxElement.textContent = latestLux + ' Lux';

}


// ================================================
// BAGIAN 4: MENGATUR STATUS KONEKSI
// ================================================

function updateConnectionStatus(message, connected) {

    // Mengambil elemen status koneksi.
    const statusElement = document.getElementById(
        'connectionStatus'
    );

    // Memastikan elemen tersedia.
    if (!statusElement) return;

    // Menampilkan pesan status.
    statusElement.textContent = message;

    // Mengatur warna berdasarkan kondisi koneksi.
    statusElement.style.color = connected
        ? '#25845c'
        : '#dc2626';

}


// ================================================
// BAGIAN 5: MENAMPILKAN RIWAYAT SENSOR
// ================================================

function updateSensorTable(data) {

    // Mengambil bagian tabel dari HTML.
    const tableBody = document.getElementById(
        'sensorTableBody'
    );

    // Memastikan elemen tabel tersedia.
    if (!tableBody) return;

    // Jika data kosong.
    if (data.length === 0) {

        tableBody.innerHTML = `
            <tr>
                <td colspan="3">
                    Belum ada data sensor
                </td>
            </tr>
        `;

        return;

    }

    // Mengosongkan isi tabel sebelumnya.
    tableBody.innerHTML = '';

    // Menampilkan setiap data sensor.
    data.forEach(item => {

        // Mengubah waktu database menjadi format lokal.
        const waktu = new Date(
            item.created_at
        ).toLocaleString('id-ID');

        // Membuat baris tabel.
        const row = document.createElement('tr');

        // Mengisi kolom tabel.
        const idCell = document.createElement('td');
        idCell.textContent = item.id;

        const luxCell = document.createElement('td');
        luxCell.textContent = Number(item.lux) + ' Lux';

        const timeCell = document.createElement('td');
        timeCell.textContent = waktu;

        // Memasukkan kolom ke dalam baris.
        row.appendChild(idCell);
        row.appendChild(luxCell);
        row.appendChild(timeCell);

        // Memasukkan baris ke dalam tabel.
        tableBody.appendChild(row);

    });

}


// ================================================
// BAGIAN 6: MEMBUAT GRAFIK GARIS
// ================================================

function createLuxChart(data) {

    // Mengambil elemen canvas grafik.
    const canvas = document.getElementById('luxChart');

    // Memastikan canvas tersedia.
    if (!canvas) {

        console.error('Elemen grafik tidak ditemukan!');

        return;

    }

    // Membalik urutan agar data lama berada di kiri.
    const sortedData = [...data].reverse();

    // Mengubah waktu menjadi label grafik.
    const labels = sortedData.map(item => {

        return new Date(
            item.created_at
        ).toLocaleTimeString('id-ID', {

            hour: '2-digit',

            minute: '2-digit',

            second: '2-digit'

        });

    });

    // Mengambil nilai intensitas cahaya.
    const luxValues = sortedData.map(item => {

        return Number(item.lux);

    });


    // Jika grafik sudah dibuat sebelumnya.
    if (luxChart) {

        // Memperbarui label waktu.
        luxChart.data.labels = labels;

        // Memperbarui nilai Lux.
        luxChart.data.datasets[0].data = luxValues;

        // Menggambar ulang grafik.
        luxChart.update();

        return;

    }


    // Membuat grafik baru menggunakan Chart.js.
    luxChart = new Chart(canvas, {

        // Menentukan jenis grafik garis.
        type: 'line',

        // Data yang ditampilkan pada grafik.
        data: {

            // Label sumbu X.
            labels: labels,

            // Dataset intensitas cahaya.
            datasets: [

                {

                    // Nama data grafik.
                    label: 'Intensitas Cahaya (Lux)',

                    // Nilai sensor.
                    data: luxValues,

                    // Warna garis.
                    borderColor: '#16a34a',

                    // Warna area di bawah garis.
                    backgroundColor: 'rgba(22, 163, 74, 0.12)',

                    // Mengaktifkan warna area.
                    fill: true,

                    // Membuat garis lebih halus.
                    tension: 0.4,

                    // Ukuran titik pengukuran.
                    pointRadius: 4,

                    // Ukuran titik ketika diarahkan.
                    pointHoverRadius: 7,

                    // Ketebalan garis.
                    borderWidth: 3

                }

            ]

        },


        // Pengaturan tampilan grafik.
        options: {

            // Grafik menyesuaikan ukuran layar.
            responsive: true,

            // Mengikuti ukuran container.
            maintainAspectRatio: false,

            // Animasi saat grafik diperbarui.
            animation: {

                duration: 500

            },

            // Pengaturan sumbu grafik.
            scales: {

                // Sumbu horizontal.
                x: {

                    title: {

                        display: true,

                        text: 'Waktu Pengukuran'

                    }

                },

                // Sumbu vertikal.
                y: {

                    beginAtZero: true,

                    title: {

                        display: true,

                        text: 'Intensitas Cahaya (Lux)'

                    }

                }

            },

            // Pengaturan keterangan grafik.
            plugins: {

                legend: {

                    display: true,

                    position: 'top'

                },

                // Menampilkan informasi ketika titik grafik
                // diarahkan menggunakan mouse.
                tooltip: {

                    enabled: true

                }

            }

        }

    });

}


// ================================================
// BAGIAN 7: MEMPERBARUI SELURUH DATA
// ================================================

async function refreshMonitoring() {

    try {

        // Mengambil data terbaru dari Supabase.
        const sensorData = await getSensorData();

        // Memperbarui nilai Lux terbaru.
        updateCurrentLux(sensorData);

        // Memperbarui tabel riwayat sensor.
        updateSensorTable(sensorData);

        // Memperbarui grafik garis.
        createLuxChart(sensorData);

        // Menampilkan status koneksi berhasil.
        updateConnectionStatus(
            'Database terhubung',
            true
        );

    } catch (error) {

        // Menampilkan status koneksi gagal.
        updateConnectionStatus(
            'Gagal menghubungkan database',
            false
        );

    }

}


// ================================================
// BAGIAN 8: MENJALANKAN MONITORING
// ================================================

document.addEventListener('DOMContentLoaded', () => {

    // Mengambil data pertama kali ketika website dibuka.
    refreshMonitoring();

    // Memperbarui data setiap 5 detik.
    setInterval(() => {

        refreshMonitoring();

    }, 5000);

});
