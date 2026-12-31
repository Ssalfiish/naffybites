// ========================================
// MY RECIPE BOOK ♡
// SUPABASE CONFIGURATION
// ========================================

const SUPABASE_URL = "https://vqlciqnejwegxfjjiwfp.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_N20SdEcHqNQzo9iOqFwkFg_FyRSQKwL";

// Membuat koneksi Supabase
const sb = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY
);

// Supaya bisa dipanggil oleh index.html
window.sb = sb;

console.log("My Recipe Book ♡ - Supabase connected");
// ========================================
// GOOGLE AUTHENTICATION
// ========================================

// Mengecek pengguna yang sedang login (aman saat belum login)
window.getCurrentUser = async function () {
  const { data: { session }, error: sessionError } = await sb.auth.getSession();
  if (sessionError) throw sessionError;
  if (!session) return null;

  const { data: { user }, error } = await sb.auth.getUser();
  if (error) {
    if (error.name === 'AuthSessionMissingError' || /session missing/i.test(error.message)) {
      return null;
    }
    throw error;
  }

  return user;
};


// Login menggunakan Google (selalu tampilkan pilihan akun)
window.signInWithGoogle = async function () {
  const { error } = await sb.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: window.location.origin + window.location.pathname,
      queryParams: {
        prompt: 'select_account'
      }
    }
  });

  if (error) throw error;
};


// Logout dari akun Google
window.signOutAccount = async function () {
  try {
    const { error } = await sb.auth.signOut();

    if (error) throw error;

    // Kembali ke aplikasi dan Mode Lokal
    window.location.reload();

  } catch (err) {
    console.error("Gagal logout:", err);
    alert("Logout gagal. Silakan coba lagi.");
  }
};

console.log("Google Authentication siap digunakan");
// ========================================
// MY RECIPE BOOK ♡
// CLOUD DATABASE FUNCTIONS
// ========================================

// Mengambil seluruh data dari akun Google aktif
window.loadAllFromSupabase = async function () {
  const user = await window.getCurrentUser();

  if (!user) {
    throw new Error("Pengguna belum login.");
  }

  const { data, error } = await window.sb
    .from("user_data")
    .select("data")
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) throw error;

  // Jika belum punya data cloud, kembalikan null
  return data ? data.data : null;
};


// Menyimpan seluruh data ke akun Google aktif
window.saveAllToSupabase = async function (appData) {
  const user = await window.getCurrentUser();

  if (!user) {
    throw new Error("Pengguna belum login.");
  }

  const { error } = await window.sb
    .from("user_data")
    .upsert(
      {
        user_id: user.id,
        data: appData,
        updated_at: new Date().toISOString()
      },
      {
        onConflict: "user_id"
      }
    );

  if (error) throw error;

  return true;
};

console.log("My Recipe Book ♡ - Cloud Database Functions siap");