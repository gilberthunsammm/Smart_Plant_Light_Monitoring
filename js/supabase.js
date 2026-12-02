
/*
Membuat koneksi antara website dengan database
Supabase.
=================================================
*/


// Membuat koneksi menggunakan URL dan Publishable Key
// yang sudah disimpan di config.js.
const supabaseClient = window.supabase.createClient(

    window.SUPABASE_CONFIG.url,

    window.SUPABASE_CONFIG.anonKey

);


// Membuat koneksi database bisa digunakan
// oleh file JavaScript lainnya.
window.supabaseClient = supabaseClient;
