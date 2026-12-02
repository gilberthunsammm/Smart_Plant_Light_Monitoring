
/*
 * FILE: app.js
 * FUNGSI:
 * Mengambil data sensor dari Supabase dan menampilkannya
 * pada dashboard Smart Plant Monitoring.
 */

// Mengambil elemen HTML berdasarkan ID
const luxValue = document.getElementById("luxValue");
const statusText = document.getElementById("status");
const sensorTable = document.getElementById("sensorTable");

// Menentukan jumlah data riwayat yang ditampilkan
const MAX_DATA = 10;


// ==========================================
// FUNGSI MENGAMBIL DATA SENSOR
// ==========================================

async function getSensorData() {

    try {

        // Mengambil data dari tabel sensor_data
        // Data diurutkan dari yang terbaru
        // Maksimal mengambil 10 data
        const { data, error } = await supabaseClient
            .from("sensor_data")
            .select("*")
            .order("created_at", { ascending: false })
            .limit(MAX_DATA);

        // Memeriksa apakah terjadi kesalahan
        if (error) {
            throw error;
        }

        // Mengubah status menjadi terhubung
        statusText.textContent = "Database terhubung";

        // Memeriksa apakah tabel memiliki data
        if (!data || data.length === 0) {

            luxValue.textContent = "0 Lux";

            sensorTable.innerHTML = `
                <tr>
                    <td colspan="3">Belum ada data sensor</td>
                </tr>
            `;

            return;
        }

        // Mengambil data Lux paling terbaru
        const latestData = data[0];

        // Menampilkan nilai Lux terbaru
        luxValue.textContent = `${latestData.lux} Lux`;

        // Menghapus isi tabel sebelumnya
        sensorTable.innerHTML = "";

        // Mengulang setiap data sensor
        data.forEach((sensor) => {

            // Membuat baris baru pada tabel
            const row = document.createElement("tr");

            // Membuat kolom ID sensor
            const idCell = document.createElement("td");
            idCell.textContent = sensor.id;

            // Membuat kolom nilai Lux
            const luxCell = document.createElement("td");
            luxCell.textContent = `${sensor.lux} Lux`;

            // Membuat kolom waktu pengukuran
            const timeCell = document.createElement("td");

            // Mengubah waktu database menjadi format lokal
            timeCell.textContent = new Date(
                sensor.created_at
            ).toLocaleString("id-ID");

            // Memasukkan semua kolom ke dalam baris
            row.appendChild(idCell);
            row.appendChild(luxCell);
            row.appendChild(timeCell);

            // Memasukkan baris ke dalam tabel HTML
            sensorTable.appendChild(row);

        });

    } catch (error) {

        // Menampilkan pesan jika koneksi atau query gagal
        console.error("Gagal mengambil data sensor:", error);

        statusText.textContent = "Gagal menghubungkan database";

    }
}


// ==========================================
// MEMPERBARUI DATA SECARA OTOMATIS
// ==========================================

// Mengambil data pertama kali saat halaman dibuka
getSensorData();

// Mengambil ulang data setiap 5 detik
setInterval(getSensorData, 5000);
