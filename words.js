/* ---------- Words ---------- */
const T = {
  id: { title: 'Pintu Rahasia', num: ['nol','satu','dua','tiga','empat','lima'], find: n => `Cari ${n}`, copy: c => `Ayo buka pintunya! ${c}`, look: 'Lihat angkanya, lalu buka pintunya!',
    hello: n => `${n}! Terima kasih!`, night: 'Selamat tidur', nightSay: 'Hore! Semua teman sudah pulang. Selamat tidur!', fedSay: 'Hore! Semua teman sudah kenyang. Selamat tidur!', friends: 'Rumah teman', feed: 'Beri makan teman', send: 'Kirim keranjang',
    hungry: (who, n, food) => `${who} lapar! Mau ${n} ${food}.`, howMany: food => `Ada berapa ${food}?`, full: (n, food) => `${n} ${food}! Kenyang! Terima kasih!`,
    feedLevels: ['Isi keranjang 1–3, suara ikut menghitung','Isi keranjang 1–5, suara ikut menghitung','Isi keranjang 1–5, anak menghitung sendiri','Hitung makanannya, pilih angkanya'], knowCount: 'Hitungan benar pada percobaan pertama',
    adult: 'Orang tua: tahan', play: 'Main', next: 'Lanjut', home: 'Kembali', hear: 'Dengar lagi', who: 'Siapa ya?',
    settings: 'Untuk orang tua', close: 'Tutup', level: 'Level pintu rahasia', feedLevel: 'Level beri makan', levels: ['Cocokkan angka 1–3','Cocokkan angka 1–5','Kode 2 angka, tombol berurutan','Kode 2 angka, tombol diacak','Kode 3 angka, tombol diacak'],
    auto: 'Ganti level otomatis setelah 5 teman', know: 'Angka benar pada ketukan pertama', none: 'belum ada', voice: 'Suara', test: 'Coba suara', built: 'Suara Indonesia sudah ada di dalam game.', has: 'Suara bahasa Indonesia ditemukan di perangkat ini.', hasnt: 'Suara bahasa Indonesia tidak ditemukan di perangkat ini. Pasang lewat pengaturan Text-to-Speech, atau ucapkan angkanya bersama anak.', reset: 'Hapus kemajuan', sure: 'Ketuk lagi untuk menghapus' },
  en: { title: 'Secret Door', num: ['zero','one','two','three','four','five'], find: n => `Find ${n}`, copy: c => `Let's open the door! ${c}`, look: 'Look at the numbers, then open the door!',
    hello: n => `${n}! Thank you!`, night: 'Good night', nightSay: 'Hooray! All the friends are home. Good night!', fedSay: 'Hooray! All the friends are full. Good night!', friends: 'Friends’ house', feed: 'Feed the friends', send: 'Send the basket',
    hungry: (who, n, food) => `${who} is hungry! ${n} ${food}, please.`, howMany: food => `How many ${food}?`, full: (n, food) => `${n} ${food}! I'm full! Thank you!`,
    feedLevels: ['Fill the basket 1–3, voice counts along','Fill the basket 1–5, voice counts along','Fill the basket 1–5, child counts alone','Count the snacks, pick the number'], knowCount: 'Counted right on the first try',
    adult: 'Grown-ups: hold', play: 'Play', next: 'Next', home: 'Back', hear: 'Hear again', who: 'Who is it?',
    settings: 'For grown-ups', close: 'Close', level: 'Secret door level', feedLevel: 'Feeding level', levels: ['Match numbers 1–3','Match numbers 1–5','2-number code, keys in order','2-number code, keys shuffled','3-number code, keys shuffled'],
    auto: 'Change level automatically after 5 friends', know: 'Numbers right on the first tap', none: 'none yet', voice: 'Voice', test: 'Test voice', built: 'The English voice is built into the game.', has: 'An English voice was found on this device.', hasnt: 'No English voice was found on this device. Install one in its Text-to-Speech settings, or say the numbers together.', reset: 'Erase progress', sure: 'Tap again to erase' }
};
