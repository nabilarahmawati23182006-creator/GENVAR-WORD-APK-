export interface LiveGiftItem {
  id: string;
  index: number;
  name: string;
  category: GiftCategoryName;
  coins: number;
  icon: string;
  animType: 'sparkle' | 'float' | 'burst' | 'crown' | 'cinema' | 'combo' | 'wave' | 'orbit';
  accent: string;
  isFree?: boolean;
  isVip?: boolean;
  isAnimated3D?: boolean;
  description: string;
}

export const GIFT_CATEGORIES = [
  'Hadiah Gratis',
  'Bunga',
  'Cinta',
  'Hati',
  'Hewan',
  'Makanan',
  'Minuman',
  'Kendaraan',
  'Musik',
  'Hiburan',
  'Hadiah Lucu',
  'Hadiah Romantis',
  'Hadiah Premium',
  'Hadiah Eksklusif',
  'Hadiah Legendaris',
  'Hadiah Animasi 3D',
  'Hadiah Kejutan',
  'Hadiah Event',
  'Hadiah Musiman',
  'Spesial Kreator',
] as const;

export type GiftCategoryName = (typeof GIFT_CATEGORIES)[number];

interface CategorySeed {
  icons: string[];
  accent: string;
  baseCoins: number;
  stepCoins: number;
  animType: LiveGiftItem['animType'];
  items: string[];
}

// 20 categories × 50 distinct handcrafted unique gift names = EXACTLY 1,000 unique items (zero duplicates)
const CATEGORY_SEEDS: Record<GiftCategoryName, CategorySeed> = {
  'Hadiah Gratis': {
    icons: ['🎁', '✨', '🌟', '👏', '🙌', '💫', '🍀', '🎀'],
    accent: '#10b981',
    baseCoins: 0,
    stepCoins: 0,
    animType: 'float',
    items: [
      'Sapaan Emerald', 'Tepuk Tangan Cepat', 'Senyum Nusantara', 'Bintang Mini Gratis', 'Daun Keberuntungan',
      'Klip Cahaya', 'Cahaya Pagi', 'Angin Segar', 'Salam Hangat', 'Semangat Pagi',
      'Sorak Kecil', 'Kilau Zamrud', 'Percik Harapan', 'Suara Hati', 'Sinyal Baik',
      'Langkah Awal', 'Embun Subuh', 'Tanda Cinta Mini', 'Pita Hijau', 'Gelembung Ceria',
      'Komentar Emas', 'Kembang Mini', 'Lampu Saku', 'Sayap Kecil', 'Awan Lembut',
      'Pelangi Mini', 'Stiker Salam', 'Bunga Kertas', 'Ranting Damai', 'Bola Sabun',
      'Kilat Mini', 'Nada Awal', 'Tetesan Segar', 'Sinar Mentari', 'Koin Harian',
      'Kopi Sapaan', 'Tepuk Semangat', 'Lencana Baru', 'Kartu Ucapan', 'Pesan Damai',
      'Apresiasi Harian', 'Cahaya Bintang', 'Rasa Terima Kasih', 'Salam Kenal', 'Kejutan Kecil',
      'Pena Kreator', 'Lampu Meja', 'Buku Catatan', 'Bendera Sapa', 'Mahkota Kertas',
    ],
  },
  Bunga: {
    icons: ['🌹', '🌷', '🌸', '🌺', '🌻', '💐', '🪷', '🌼'],
    accent: '#059669',
    baseCoins: 1,
    stepCoins: 2,
    animType: 'sparkle',
    items: [
      'Mawar Emerald', 'Melati Nusantara', 'Tulip Putih', 'Sakura Merah Muda', 'Anggrek Bulan',
      'Teratai Zamrud', 'Matahari Pagi', 'Kamboja Bali', 'Dahlia Ungu', 'Lavender Segar',
      'Peony Sutera', 'Hibiscus Tropis', 'Gardenia Wangi', 'Krisan Emas', 'Aster Langit',
      'Magnolia Bersih', 'Kenanga Asri', 'Mawar Hitam', 'Mawar Biru', 'Mawar Pelangi',
      'Buket Pengantin', 'Buket Perak', 'Buket 99 Mawar', 'Taman Vertikal', 'Karangan Duka Damai',
      'Bunga Edelweiss', 'Bunga Rafflesia Mini', 'Bunga Sedap Malam', 'Bunga Wijaya Kusuma', 'Bunga Alamanda',
      'Bunga Sepatu', 'Bunga Bougenville', 'Bunga Kertas Pink', 'Bunga Sakura Emas', 'Bunga Lotus Kristal',
      'Bunga Teratai Neon', 'Kelopak Angin', 'Hujan Kelopak', 'Mahkota Bunga', 'Kalung Bunga Bali',
      'Vas Kristal Tulip', 'Keranjang Mawar', 'Pohon Sakura Mini', 'Kebun Melati', 'Rangkaian Hijau',
      'Kuncup Pertama', 'Mekar Sempurna', 'Sari Bunga', 'Nektar Emas', 'Bunga Abadi Kaca',
    ],
  },
  Cinta: {
    icons: ['💌', '😘', '🥰', '💕', '💘', '😍', '🫶', '💞'],
    accent: '#047857',
    baseCoins: 5,
    stepCoins: 4,
    animType: 'float',
    items: [
      'Surat Cinta Emerald', 'Pelukan Hangat', 'Tatapan Manis', 'Janji Setia', 'Rindu Mendalam',
      'Senyum Manja', 'Cinta Pertama', 'Ciuman Jauh', 'Genggaman Tangan', 'Bisikan Lembut',
      'Pesan Rahasia', 'Cincin Janji', 'Gembok Cinta', 'Kunci Perasaan', 'Bantal Cinta',
      'Balon Sayang', 'Pita Asmara', 'Lagu Rindu', 'Puisi Malam', 'Bintang Berdua',
      'Bulan Sabit Kita', 'Payung Hujan Berdua', 'Bangku Taman', 'Surat Berparfum', 'Foto Polaroid Cinta',
      'Kalung Liontin', 'Gelang Pasangan', 'Jam Pasangan', 'Kopi Berdua', 'Makan Malam Lilin',
      'Lilin Aroma', 'Kelopak di Lantai', 'Jembatan Cinta', 'Perahu Berdua', 'Langit Senja',
      'Hujan Rindu', 'Pelangi Setelah Hujan', 'Cahaya Dua Jiwa', 'Detik Bermakna', 'Kisah Indah',
      'Cinta Sejati', 'Sayang Tanpa Batas', 'Teman Hidup', 'Saksi Bintang', 'Harmoni Rasa',
      'Kasih Abadi', 'Puncak Asmara', 'Pelabuhan Terakhir', 'Cinta Nusantara', 'Semesta Berdua',
    ],
  },
  Hati: {
    icons: ['💚', '💖', '❤️', '🧡', '💙', '💜', '🤍', '💗'],
    accent: '#10b981',
    baseCoins: 2,
    stepCoins: 3,
    animType: 'combo',
    items: [
      'Hati Zamrud', 'Hati Kristal', 'Hati Emas', 'Hati Berlian', 'Hati Pelangi',
      'Hati Api Hijau', 'Hati Es Biru', 'Hati Neon', 'Hati Putih Suci', 'Hati Merah Delima',
      'Hati Ungu Royal', 'Hati Sayap Malaikat', 'Hati Berdetak', 'Hati Kembar', 'Hati Terbang',
      'Hati Melayang', 'Hati Bintang', 'Hati Panah', 'Hati Pita', 'Hati Mahkota',
      'Hati Galaksi', 'Hati Aurora', 'Hati Laser', 'Hati Hologram', 'Hati 3D Glossy',
      'Hati Balon', 'Hati Kaca', 'Hati Permata', 'Hati Safir', 'Hati Rubi',
      'Hati Giok', 'Hati Mutiara', 'Hati Perak', 'Hati Perunggu', 'Hati Magnet',
      'Hati Musik', 'Hati Cahaya', 'Hati Lentera', 'Hati Awan', 'Hati Ombak',
      'Hati Bunga', 'Hati Petir', 'Hati Bening', 'Hati Sakura', 'Hati Salju',
      'Hati Mentari', 'Hati Bulan', 'Hati Hujan', 'Hati Harmoni', 'Hati Tak Terhingga',
    ],
  },
  Hewan: {
    icons: ['🐱', '🐶', '🐼', '🦁', '🦄', '🦋', '🐉', '🐬'],
    accent: '#059669',
    baseCoins: 10,
    stepCoins: 6,
    animType: 'burst',
    items: [
      'Kucing Emerald', 'Anjing Corgi Lucu', 'Panda Bambu', 'Kelinci Salju', 'Hamster Pipi',
      'Burung Hantu Bijak', 'Garuda Emas Mini', 'Komodo Nusantara', 'Orangutan Rimba', 'Cenderawasih Papua',
      'Harimau Sumatra', 'Badak Jawa Mini', 'Lumba-Lumba Biru', 'Paus Biru', 'Penyu Hijau',
      'Kupu-Kupu Neon', 'Kunang-Kunang Malam', 'Lebah Madu', 'Kuda Poni Putih', 'Unicorn Pelangi',
      'Naga Zamrud', 'Phoenix Api', 'Rubah Ekor Sembilan', 'Serigala Perak', 'Singa Mahkota',
      'Gajah Putih', 'Jerapah Tinggi', 'Penguin Kutub', 'Beruang Madu', 'Koala Mengantuk',
      'Tupai Lincah', 'Merak Indah', 'Angsa Putih', 'Flamingo Pink', 'Elang Perkasa',
      'Kakatua Bicara', 'Kura-Kura Emas', 'Koi Keberuntungan', 'Cupang Halfmoon', 'Ubur-Ubur Cahaya',
      'Gurita Cerdas', 'Kuda Laut', 'Capung Hijau', 'Belalang Sembah', 'Rusa Bertanduk',
      'Kambing Gunung', 'Alpaka Lembut', 'Berang-Berang Lucu', 'Bunglon Ajaib', 'Kucing Keberuntungan',
    ],
  },
  Makanan: {
    icons: ['🍜', '🍣', '🍕', '🍔', '🍰', '🍩', '🍱', '🥟'],
    accent: '#047857',
    baseCoins: 5,
    stepCoins: 5,
    animType: 'float',
    items: [
      'Bakso Spesial', 'Mie Ayam Jamur', 'Nasi Goreng Kampung', 'Sate Ayam Madura', 'Rendang Padang',
      'Soto Lamongan', 'Gado-Gado Jakarta', 'Pempek Palembang', 'Gudeg Jogja', 'Rawon Surabaya',
      'Seblak Bandung', 'Ubi Lumer GLAN', 'Pecel Bebek Golik', 'Martabak Manis', 'Pisang Goreng Keju',
      'Klepon Hijau', 'Serabi Solo', 'Lupis Gula Merah', 'Dadar Gulung', 'Onde-Onde Wijen',
      'Burger Keju Ganda', 'Pizza Pepperoni', 'Sushi Salmon', 'Ramen Pedas', 'Dimsum Mentai',
      'Takoyaki Gurita', 'Tteokbokki Korea', 'Croissant Mentega', 'Donat Coklat', 'Kue Ulang Tahun',
      'Macaron Paris', 'Tiramisu Italia', 'Waffle Es Krim', 'Pancake Madu', 'Steak Wagyu',
      'Lobster Bakar', 'Kepiting Saus Padang', 'Kebab Turki', 'Taco Meksiko', 'Pasta Carbonara',
      'Salad Buah Segar', 'Roti Bakar Coklat', 'Kue Lapis Legit', 'Nastar Nanas', 'Brownies Kukus',
      'Puding Mangga', 'Coklat Dubai', 'Mochi Matcha', 'Kopi Croissant', 'Tumpeng Nusantara',
    ],
  },
  Minuman: {
    icons: ['☕', '🧋', '🍵', '🧃', '🥤', '🍸', '🥥', '🥛'],
    accent: '#10b981',
    baseCoins: 3,
    stepCoins: 3,
    animType: 'float',
    items: [
      'Kopi Susu Gula Aren', 'Es Teh Tarik', 'Matcha Latte', 'Boba Brown Sugar', 'Es Cendol Dawet',
      'Es Kelapa Muda', 'Jus Alpukat', 'Jus Mangga Harum', 'Smoothie Berry', 'Thai Tea Segar',
      'Cappuccino Seni', 'Espresso Double', 'Americano Dingin', 'Latte Vanilla', 'Mocha Coklat',
      'Wedang Jahe', 'Bajigur Sunda', 'Bandrek Hangat', 'Sekoteng Malam', 'Es Doger Bandung',
      'Es Campur Komplit', 'Es Buah Naga', 'Es Jeruk Peras', 'Lemon Tea Mint', 'Lychee Tea',
      'Peach Tea', 'Soda Gembira', 'Mojito Virgin Emerald', 'Mocktail Tropis', 'Kombucha Segar',
      'Milkshake Coklat', 'Milkshake Stroberi', 'Frappe Karamel', 'Susu Murni Segar', 'Yakult Mangga',
      'Jus Semangka', 'Jus Melon Hijau', 'Jus Jambu Merah', 'Infused Water Mint', 'Teh Hijau Oolong',
      'Teh Melati Hangat', 'Teh Bunga Telang', 'Coklat Panas', 'Kopi Tubruk', 'Cold Brew Citrus',
      'V60 Gayo', 'Es Kopi Pandan', 'Dalgona Coffee', 'Air Mineral Kristal', 'Champagne Zero Emas',
    ],
  },
  Kendaraan: {
    icons: ['🚗', '🏎️', '🏍️', '🚁', '✈️', '🚀', '🛥️', '🚂'],
    accent: '#059669',
    baseCoins: 50,
    stepCoins: 35,
    animType: 'cinema',
    items: [
      'Sepeda Lipat Kota', 'Vespa Hijau Klasik', 'Skuter Listrik', 'Motor Sport 250cc', 'Superbike Emerald',
      'Mobil Kota Kompak', 'Sedan Eksekutif', 'SUV Off-Road', 'Jip Petualang', 'Campervan Wisata',
      'Supercar Merah', 'Hypercar Emerald', 'Mobil Balap F1', 'Mobil Listrik Masa Depan', 'Limousine VIP',
      'Truk Monster', 'Bus Pariwisata Mewah', 'Kereta Cepat Whoosh', 'Tram Kota Eropa', 'Kapal Layar Kayu',
      'Speedboat Sport', 'Jet Ski Turbo', 'Yacht Putih 3 Lantai', 'Kapal Pesiar Dunia', 'Kapal Selam Mini',
      'Balon Udara Pelangi', 'Paralayang Gunung', 'Pesawat Cessna', 'Pesawat Jet Pribadi', 'Pesawat Komersial',
      'Helikopter VIP', 'Drone Kamera 8K', 'Roket Nusantara', 'Pesawat Ulang-Alik', 'Stasiun Luar Angkasa',
      'Mobil Terbang 2030', 'Hoverboard Neon', 'Skateboard Pro', 'Segway Pintar', 'ATV Pantai',
      'Buggy Gurun', 'Truk Kontainer', 'Ambulans Cepat', 'Pemadam Hero', 'Mobil Polisi Patroli',
      'Kereta Kencana', 'Perahu Naga Emas', 'Kapsul Waktu', 'UFO Hijau', 'Kapal Induk Galaksi',
    ],
  },
  Musik: {
    icons: ['🎵', '🎸', '🎹', '🎤', '🎧', '🥁', '🎻', '🎺'],
    accent: '#047857',
    baseCoins: 8,
    stepCoins: 6,
    animType: 'wave',
    items: [
      'Mic Kondensor Pro', 'Mic Emas Studio', 'Headphone DJ', 'Speaker Bass', 'Gitar Akustik',
      'Gitar Listrik Neon', 'Bass 5 Senar', 'Ukulele Pantai', 'Piano Grand Putih', 'Keyboard Synth',
      'Drum Set Lengkap', 'Ketipung Dangdut', 'Kendang Sunda', 'Angklung Jawa Barat', 'Gamelan Emas',
      'Sasando NTT', 'Suling Bambu', 'Kolintang Minahasa', 'Tifa Papua', 'Biola Klasik',
      'Cello Romantis', 'Harpa Malaikat', 'Saksofon Jazz', 'Terompet Emas', 'Flute Perak',
      'Turntable Vinyl', 'Mixer Audio 16ch', 'Piringan Hitam Emas', 'Kaset Retro', 'Radio Vintage',
      'Equalizer Emerald', 'Gelombang Suara', 'Not Balok Terbang', 'Konser Stadion', 'Panggung Festival',
      'Lampu Sorot Beat', 'Bola Disko', 'Kembang Nada', 'Piala Musik', 'Album Platinum',
      'Tiket VIP Konser', 'Backstage Pass', 'Aplaus Penonton', 'Lagu Trending #1', 'Remix Club',
      'Beatbox Turbo', 'Paduan Suara', 'Orkestra Simfoni', 'Harmoni Nusantara', 'Mahkota Nada',
    ],
  },
  Hiburan: {
    icons: ['🎬', '🎮', '🎪', '🎭', '🎯', '🏆', '🎲', '🎟️'],
    accent: '#10b981',
    baseCoins: 15,
    stepCoins: 12,
    animType: 'burst',
    items: [
      'Clapperboard Film', 'Kamera Bioskop 8K', 'Proyektor Klasik', 'Popcorn Jumbo', 'Tiket Premiere',
      'Karpet Merah', 'Bintang Walk of Fame', 'Piala Oscar Mini', 'Gamepad Pro', 'Konsol Next-Gen',
      'VR Headset Futuristik', 'Joystick Arcade', 'Dadu Emas', 'Catur Raja', 'Kartu As Hati',
      'Panah Tepat Sasaran', 'Bola Bowling Strike', 'Raket Badminton', 'Bola Sepak Emas', 'Bola Basket',
      'Sarung Tinju', 'Papan Selancar', 'Topeng Teater', 'Topi Sulap', 'Tongkat Sihir',
      'Kartu Tarot Misteri', 'Sirkus Besar', 'Bianglala Kota', 'Roller Coaster', 'Korsel Kuda',
      'Tenda Camping', 'Api Unggun', 'Pesta Kembang Api', 'Confetti Shower', 'Balon Pesta',
      'Pinata Permen', 'Karaoke Malam', 'Stand-Up Mic', 'Kacamata 3D', 'Foto Studio',
      'Lampu Ring Light', 'Green Screen', 'Studio Podcast', 'Siaran TV HD', 'Trophy Turnamen',
      'Medali Juara 1', 'Sabuk Juara Dunia', 'Papan Skor PK', 'Panggung Utama', 'Festival Dunia',
    ],
  },
  'Hadiah Lucu': {
    icons: ['😂', '🤣', '😜', '🤪', '🦆', '🐸', '🍌', '🤡'],
    accent: '#059669',
    baseCoins: 1,
    stepCoins: 2,
    animType: 'combo',
    items: [
      'Bebek Karet Joget', 'Kodok Senyum', 'Pisang Terpeleset', 'Sendal Jepit Sakti', 'Gayung Hati',
      'Ember Ajaib', 'Kacamata Pixel', 'Topi Caping Keren', 'Kumis Tebal', 'Hidung Badut',
      'Ayam Berkokok', 'Kambing Senyum', 'Sapi Joget', 'Tawon Kepo', 'Cicak Nempel',
      'Nyamuk Kabur', 'Lampu Ide Nyala', 'Tanda Tanya Besar', 'Tombol Ketawa', 'Meme Viral',
      'Wajan Terbang', 'Sapu Nenek', 'Bantal Guling', 'Selimut Hangat', 'Kaos Kaki Bolong',
      'Payung Terbalik', 'Balon Meletus', 'Kertas Konfeti', 'Trompet Pesta', 'Korek Gas Mini',
      'Botol Saus', 'Kerupuk Kaleng', 'Tahu Bulat', 'Es Krim Leleh', 'Permen Kapas',
      'Boneka Jari', 'Gigi Palsu Ketawa', 'Rambut Kribo', 'Helm Proyek Lucu', 'Baju Super Santai',
      'Sarung Ninja', 'Kipas Sate', 'Panci Presto', 'Ketel Bunyi', 'Alarm Pagi',
      'Kopi Tumpah', 'Dompet Tipis', 'Kucing Oren Barbar', 'Anjing Melirik', 'Stiker Wkwk',
    ],
  },
  'Hadiah Romantis': {
    icons: ['💍', '🥂', '🕯️', '🌌', '🏰', '🌹', '🎆', '🕊️'],
    accent: '#047857',
    baseCoins: 25,
    stepCoins: 20,
    animType: 'sparkle',
    items: [
      'Cincin Solitaire', 'Cincin Berlian Emerald', 'Mahkota Pengantin', 'Gaun Pengantin', 'Jas Tuxedo',
      'Kue Pernikahan 5 Tingkat', 'Pelaminan Mewah', 'Lentera Terbang Berdua', 'Makan Malam Rooftop', 'Piknik Bintang',
      'Perahu Gondola Venesia', 'Menara Eiffel Malam', 'Jembatan Gembok Paris', 'Pulau Pribadi', 'Vila Atas Air',
      'Kastil Dongeng', 'Kereta Kuda Putih', 'Hujan Mawar Merah', 'Kelopak Emas Jatuh', 'Karangan Cinta 1000',
      'Kalung Berlian Hati', 'Anting Mutiara Laut', 'Gelang Emas Putih', 'Parfum Mewah', 'Botol Pesan Cinta',
      'Kotak Musik Antik', 'Bola Salju Romantis', 'Cermin Ajaib', 'Merpati Putih Sepasang', 'Angsa Danau',
      'Langit Penuh Bintang', 'Bulan Purnama Emas', 'Kembang Api Cinta', 'Aurora Borealis', 'Hujan Meteor',
      'Pantai Senja Bali', 'Gazebo Tepi Laut', 'Ayunan Awan', 'Taman Rahasia', 'Air Mancur Harapan',
      'Surat Emas Abadi', 'Lagu Biola Malam', 'Dansa Pertama', 'Janji Seumur Hidup', 'Cahaya Lilin 100',
      'Piala Pasangan Terbaik', 'Foto Bingkai Emas', 'Bintang Bernama Kita', 'Mahligai Bahagia', 'Romansa Abadi',
    ],
  },
  'Hadiah Premium': {
    icons: ['💎', '👑', '⚜️', '🪙', '🏅', '🛡️', '🔮', '💳'],
    accent: '#10b981',
    baseCoins: 100,
    stepCoins: 60,
    animType: 'crown',
    items: [
      'Kartu Black Emerald', 'Batang Emas 1kg', 'Berlian Biru', 'Zamrud Kolombia', 'Rubi Burma',
      'Safir Sri Lanka', 'Jam Tangan Tourbillon', 'Kacamata Titanium', 'Tas Kulit Mewah', 'Sepatu Edisi Terbatas',
      'Parfum Oud Royal', 'Cincin Stempel Raja', 'Bros Permata', 'Tongkat Emas', 'Piala Platinum',
      'Medali Kehormatan', 'Lencana VIP Perak', 'Lencana VIP Emas', 'Lencana VIP Emerald', 'Kunci Penthouse',
      'Apartemen Langit', 'Kantor Lantai 88', 'Ruang Studio Pro', 'Kapal Layar Mewah', 'Set Golf Emas',
      'Piano Crystal', 'Catur Berlian', 'Vase Ming', 'Lukisan Maestro', 'Patung Marmer',
      'Bola Kristal Murni', 'Koper Bisnis VIP', 'Pulpen Emas 24K', 'Dompet Kulit Buaya', 'Sabuk Gesper Emas',
      'Jaket Sutra Royal', 'Jas Bespoke', 'Mahkota Perak', 'Mahkota Emas 24K', 'Perisai Kehormatan',
      'Lambang Dinasti', 'Sertifikat Sultan', 'Koin Emas Langka', 'Brankas Berlian', 'Menara Jam Emas',
      'Akses Lounge Dunia', 'Tiket First Class', 'Red Carpet Pass', 'Singgasana Kristal', 'Empire Emerald',
    ],
  },
  'Hadiah Eksklusif': {
    icons: ['🌟', '🦅', '🐉', '🏛️', '🗽', '🛸', '⚡', '🧿'],
    accent: '#059669',
    baseCoins: 250,
    stepCoins: 110,
    animType: 'cinema',
    items: [
      'Edisi Pendiri GENVAR', 'Segel PT GENVAR WORD', 'Piala CEO Dunia', 'Monumen Nasional Emas', 'Candi Borobudur Cahaya',
      'Garuda Wisnu Kencana', 'Gedung Pencakar Langit', 'Stadion Dunia Penuh', 'Jembatan Internasional', 'Pulau Emerald Eksklusif',
      'Istana Negara Virtual', 'Konferensi PBB VIP', 'Global Summit Badge', 'Kunci Kota Jakarta', 'Kunci Kota Sukabumi',
      'Kunci Kota Tokyo', 'Kunci Kota Dubai', 'Kunci Kota London', 'Kunci Kota New York', 'Kunci Kota Paris',
      'Elang Emas Nusantara', 'Naga Perak Langit', 'Singa Emas Penjaga', 'Phoenix Zamrud', 'Kuda Pegasus Putih',
      'Pedang Cahaya', 'Perisai Aegis', 'Helm Spartan Emas', 'Zirah Kristal', 'Sayap Seraphim',
      'Orb Energi Hijau', 'Cincin Planet Saturnus', 'Kompas Penjelajah', 'Teleskop Bintang', 'Peta Harta Karun',
      'Peti Emas Tertutup', 'Bola Dunia Berlian', 'Menara Sinyal Global', 'Satelit GENVAR-1', 'Kapsul Antariksa',
      'Jet Supersonik VIP', 'Kapal Induk Emerald', 'Benteng Awan', 'Taman Gantung', 'Piramida Emas',
      'Colosseum Cahaya', 'Gerbang Waktu', 'Tahta Raja Global', 'Simbol Abadi', 'Legenda Eksklusif',
    ],
  },
  'Hadiah Legendaris': {
    icons: ['👑', '🐉', '☄️', '🌌', '🔥', '⚡', '🪐', '🏰'],
    accent: '#047857',
    baseCoins: 500,
    stepCoins: 250,
    animType: 'cinema',
    items: [
      'Mahkota Kaisar Dunia', 'Naga Api Legendaris', 'Naga Zamrud Langit', 'Phoenix Abadi', 'Singa Galaksi',
      'Raja Lautan Poseidon', 'Ratu Langit Aurora', 'Titan Petir', 'Meteor Emas', 'Supernova Hijau',
      'Galaksi Bima Sakti', 'Lubang Hitam Energi', 'Kastil di Awan', 'Istana Berlian', 'Tahta Semesta',
      'Cahaya Penciptaan', 'Bintang Utara Agung', 'Komet 1000 Tahun', 'Cincin Semesta', 'Pedang Excalibur Emas',
      'Perisai Kosmik', 'Sayap Naga Emas', 'Badai Kilat Emerald', 'Samudra Cahaya', 'Gunung Emas',
      'Piramide Kosmos', 'Gerbang Surga Cahaya', 'Pilar Dunia', 'Kristal Keabadian', 'Jantung Galaksi',
      'Armada Bintang', 'Kapal Penjelajah Waktu', 'Stasiun Orbit Agung', 'Sunburst Emas', 'Eclipse Total',
      'Pohon Kehidupan', 'Air Terjun Bintang', 'Jembatan Pelangi', 'Cakra Sakti', 'Trisula Emas',
      'Mahkota Dewa', 'Segel Penguasa', 'Piala Abadi #1', 'Patung Emas Legend', 'Bendera Pemenang Dunia',
      'Cahaya Tanpa Batas', 'Harmoni Semesta', 'Kejayaan GENVAR', 'Takhta Dunia', 'Universe Emerald',
    ],
  },
  'Hadiah Animasi 3D': {
    icons: ['🌀', '🎆', '🦋', '🛸', '🐬', '🏎️', '🎠', '🦚'],
    accent: '#10b981',
    baseCoins: 150,
    stepCoins: 90,
    animType: 'orbit',
    items: [
      '3D Portal Emerald', '3D Naga Melingkar', '3D Kupu-Kupu Neon', '3D Hypercar Drift', '3D Roket Lepas Landas',
      '3D Helikopter Mendarat', '3D Paus Melompat', '3D Lumba-Lumba Atraksi', '3D Merak Membuka Ekor', '3D Bunga Mekar Cepat',
      '3D Hati Berputar', '3D Cincin Muncul', '3D Mahkota Turun', '3D Hujan Berlian', '3D Ledakan Konfeti',
      '3D Kastil Terbangun', '3D Bianglala Berputar', '3D Bola Disko Laser', '3D Planet Orbit', '3D Komet Melintas',
      '3D Petir Menyambar', '3D Gelombang Tsunami', '3D Tornado Hijau', '3D Aurora Menari', '3D Lentera Massal',
      '3D Kembang Api 360', '3D Hologram Wajah', '3D Robot Menari', '3D Drone Formasi', '3D Pesawat Akrobat',
      '3D Balon Udara Naik', '3D Kapal Layar Berlayar', '3D Kereta Cepat Lewat', '3D Naga Air', '3D Phoenix Terbang',
      '3D Unicorn Melompat', '3D Kuda Kencana', '3D Tiranosaurus', '3D Ubur-Ubur Menyala', '3D Kristal Pecah',
      '3D Kotak Hadiah Meledak', '3D Koin Hujan Deras', '3D Piala Naik Panggung', '3D Mic Turun dari Langit', '3D Guitar Solo Api',
      '3D DJ Booth Laser', '3D Lampu Sorot Konser', '3D Logo GN Berputar', '3D Bumi Berputar Cepat', '3D Matrix Emerald',
    ],
  },
  'Hadiah Kejutan': {
    icons: ['🎊', '🎉', '🎈', '📦', '🎀', '🔮', '🎰', '🧩'],
    accent: '#059669',
    baseCoins: 20,
    stepCoins: 15,
    animType: 'burst',
    items: [
      'Kotak Misteri Hijau', 'Kotak Misteri Perak', 'Kotak Misteri Emas', 'Kotak Misteri Berlian', 'Amplop Kejutan',
      'Telur Paskah Ajaib', 'Balon Hadiah Pecah', 'Kapsul Gacha Mini', 'Kapsul Gacha Mega', 'Roda Keberuntungan',
      'Mesin Jackpot 777', 'Tas Ajaib Dora', 'Topi Kejutan', 'Kado Pita Ganda', 'Kado Bertingkat',
      'Kue Isi Cincin', 'Buku Rahasia Terbuka', 'Peti Bajak Laut', 'Botol Jin Ajaib', 'Lampu Aladin',
      'Kartu Lucky Draw', 'Voucher Rahasia', 'Kunci Misteri', 'Pintu Rahasia', 'Pecahan Puzzle Emas',
      'Bola Kejutan', 'Kaleng Confetti', 'Trompet Kejutan', 'Bintang Jatuh Cepat', 'Pelangi Mendadak',
      'Kilat Rezeki', 'Hujan Koin Acak', 'Bonus 2x Menit', 'Combo Acak', 'Jackpot Kreator',
      'Harta Tersembunyi', 'Parcel Spesial', 'Keranjang Kejutan', 'Surat Tak Terduga', 'Telepon Emas',
      'Pesta Dadakan', 'Musik Kejutan', 'Lampu Pesta', 'Kembang Api Mini', 'Kembang Api Raksasa',
      'Hadiah Misteri #1', 'Hadiah Misteri #2', 'Hadiah Misteri VIP', 'Mega Surprise Box', 'Ultra Mystery Emerald',
    ],
  },
  'Hadiah Event': {
    icons: ['🏅', '🎖️', '🎯', '🏟️', '🗓️', '📣', '🌟', '🔥'],
    accent: '#047857',
    baseCoins: 30,
    stepCoins: 20,
    animType: 'crown',
    items: [
      'Piala Liga C4', 'Lencana Top 10%', 'Mahkota Juara Harian', 'Piala Juara Mingguan', 'Piala Juara Bulanan',
      'Piala Juara Tahunan', 'Bendera Final PK', 'Pedang Battle 1v1', 'Perisai Pertahanan PK', 'Boost Poin PK 2x',
      'Booster Penonton', 'Tiket Grand Final', 'Banner Event Utama', 'Lampu Panggung Event', 'Medali Emas Event',
      'Medali Perak Event', 'Medali Perunggu Event', 'Sertifikat Peserta', 'Trofi Fan Club', 'Bendera Komunitas',
      'Oborkemeriahan', 'Kembang Api Pembukaan', 'Kembang Api Penutupan', 'Balon Udara Event', 'Spanduk Dukungan',
      'Megafon Sorak', 'Plakat Penghargaan', 'Pita Peresmian', 'Gunting Emas', 'Tanda Tangan VIP',
      'Foto Bersama Stage', 'Bintang Festival', 'Maskot Event Hijau', 'Maskot Event Biru', 'Gantungan Kunci Event',
      'Topi Event Edisi', 'Jaket Event Resmi', 'Tali Lanyard VIP', 'Kartu Pass All-Access', 'Kue Hari Jadi GENVAR',
      'Lilin 23 Des 2026', 'Logo Event Emerald', 'Lencana Sukabumi Fest', 'Lencana Nusantara Fest', 'Lencana Asia Summit',
      'Lencana World Cup', 'Piala Global Creator', 'Piala Best Host', 'Piala Top Gifter', 'Grand Event Champion',
    ],
  },
  'Hadiah Musiman': {
    icons: ['🎄', '🎆', '🧧', '🌙', '☀️', '🍂', '❄️', '🌸'],
    accent: '#10b981',
    baseCoins: 15,
    stepCoins: 12,
    animType: 'sparkle',
    items: [
      'Pohon Natal Emerald', 'Bintang Natal', 'Rusa Kutub', 'Kaos Kaki Natal', 'Lonceng Natal',
      'Manusia Salju', 'Kepingan Salju', 'Kembang Api Tahun Baru', 'Terompet 2026', 'Kalender Emas',
      'Angpao Merah Emas', 'Lampion Imlek', 'Barongsai Menari', 'Kue Keranjang', 'Ketupat Lebaran',
      'Bedug Malam Takbir', 'Bulan Sabit Ramadan', 'Lentera Idul Fitri', 'Kue Nastar Musim', 'Parcel Hari Raya',
      'Bendera Merah Putih', 'Panjat Pinang', 'Lomba Balap Karung', 'Kembang Api 17an', 'Lampu Hias Malam',
      'Bunga Sakura Musim Semi', 'Payung Hujan', 'Daun Maple Musim Gugur', 'Labu Halloween Lucu', 'Topi Penyihir Mini',
      'Matahari Musim Panas', 'Kacamata Pantai', 'Istana Pasir', 'Ombak Pantai', 'Es Krim Musim Panas',
      'Angin Musim Dingin', 'Syal Hangat', 'Sarung Tangan Rajut', 'Cangkir Coklat Salju', 'Perapian Hangat',
      'Pelangi Musim Hujan', 'Lampu Jalan Berkabut', 'Bunga Matahari Juli', 'Bintang Agustus', 'Embun Desember',
      'Malam Pergantian Tahun', 'Pesta Pantai Bali', 'Festival Salju', 'Panen Raya', 'Four Seasons Crown',
    ],
  },
  'Spesial Kreator': {
    icons: ['✨', '🎥', '🎙️', '👑', '💎', '🚀', '🛡️', '🌐'],
    accent: '#059669',
    baseCoins: 25,
    stepCoins: 18,
    animType: 'crown',
    items: [
      'Centang Emas Kreator', 'Mahkota Host Terbaik', 'Bintang FYP #1', 'Tombol Play Perak', 'Tombol Play Emas',
      'Tombol Play Berlian', 'Tombol Play Emerald', 'Lampu Ide Kreator', 'Penghargaan Virality', 'Piala Konten Edukasi',
      'Piala Konten Komedi', 'Piala Konten Musik', 'Piala Konten Kuliner', 'Piala Konten Travel', 'Piala Konten Gaming',
      'Piala Konten Fashion', 'Piala Konten Berita', 'Piala Konten Kartun', 'Piala Konten Teknologi', 'Piala Konten UMKM',
      'Kartu Pendukung Setia', 'Lencana Fan Club Lv.1', 'Lencana Fan Club Lv.5', 'Lencana Fan Club Lv.10', 'Lencana Moderator Pro',
      'Kopi Penyemangat Host', 'Snack Lembur Edit', 'Kursi Gaming Sultan', 'Meja Studio Minimalis', 'Monitor Ultrawide 4K',
      'Kamera Mirrorless Pro', 'Lensa Bokeh Tajam', 'Gimbal Stabilizer', 'Tripod Karbon', 'Softbox Studio',
      'Laptop Render Cepat', 'Hardisk Arsip 10TB', 'Kartu Memori V90', 'Lencana Verified Green', 'Sertifikat Original',
      'Boost Algoritma Saran', 'Pin Komentar Emas', 'Kunci Studio LIVE', 'Banner Promo Kanal', 'Stiker Eksklusif Host',
      'Apresiasi 1 Juta Views', 'Apresiasi 10 Juta Views', 'Apresiasi 100 Juta', 'Creator of the Year', 'GENVAR Legend Host',
    ],
  },
};

export const LIVE_GIFTS_1000: LiveGiftItem[] = (() => {
  const result: LiveGiftItem[] = [];
  let globalIdx = 1;
  for (const cat of GIFT_CATEGORIES) {
    const seed = CATEGORY_SEEDS[cat];
    seed.items.forEach((name, idx) => {
      const id = `gift-${String(globalIdx).padStart(4, '0')}`;
      const isFree = cat === 'Hadiah Gratis';
      const coins = isFree ? 0 : seed.baseCoins + idx * seed.stepCoins;
      result.push({
        id,
        index: globalIdx,
        name,
        category: cat,
        coins,
        icon: seed.icons[idx % seed.icons.length],
        animType: seed.animType,
        accent: seed.accent,
        isFree,
        isVip: coins >= 250 || cat === 'Hadiah Premium' || cat === 'Hadiah Eksklusif' || cat === 'Hadiah Legendaris',
        isAnimated3D: cat === 'Hadiah Animasi 3D' || cat === 'Hadiah Legendaris',
        description: `Hadiah virtual eksklusif kategori ${cat} — GENVAR WORD LIVE.`,
      });
      globalIdx++;
    });
  }
  return result;
})();

export type MusicCategory =
  | 'Trending'
  | 'Terbaru'
  | 'Dangdut'
  | 'Pop'
  | 'Akustik'
  | 'Beat/DJ';

export interface MusicTrackItem {
  id: string;
  title: string;
  artist: string;
  duration: string;
  durationSec: number;
  postsLabel: string;
  category: MusicCategory;
  bpm: string;
  accent: string;
  coverGradient: [string, string];
  audioUrl: string;
  licenseLabel: string;
}

export const MUSIC_CATEGORIES: MusicCategory[] = [
  'Trending',
  'Terbaru',
  'Dangdut',
  'Pop',
  'Akustik',
  'Beat/DJ',
];

export const MUSIC_LIBRARY: MusicTrackItem[] = [
  // ── TRENDING (5 lagu) ──
  {
    id: 'trk-01',
    title: 'Hangout Vibes',
    artist: 'Dhalius Music',
    duration: '0:55',
    durationSec: 55,
    postsLabel: '412K postingan',
    category: 'Trending',
    bpm: '118 BPM',
    accent: '#059669',
    coverGradient: ['#047857', '#10b981'],
    audioUrl: 'https://archive.org/download/FREE_background_music_dhalius/Hangout.mp3',
    licenseLabel: 'Bebas Hak Cipta · Internet Archive',
  },
  {
    id: 'trk-02',
    title: 'How Lovely Day',
    artist: 'Dhalius Music',
    duration: '1:42',
    durationSec: 102,
    postsLabel: '328K postingan',
    category: 'Trending',
    bpm: '112 BPM',
    accent: '#047857',
    coverGradient: ['#065f46', '#34d399'],
    audioUrl: 'https://archive.org/download/FREE_background_music_dhalius/HowLovely.mp3',
    licenseLabel: 'Bebas Hak Cipta · Internet Archive',
  },
  {
    id: 'trk-03',
    title: 'Formula Fantasy',
    artist: 'Dhalius Music',
    duration: '1:38',
    durationSec: 98,
    postsLabel: '390K postingan',
    category: 'Trending',
    bpm: '126 BPM',
    accent: '#10b981',
    coverGradient: ['#047857', '#0284c7'],
    audioUrl: 'https://archive.org/download/FREE_background_music_dhalius/FormulaFantasy.mp3',
    licenseLabel: 'Bebas Hak Cipta · Internet Archive',
  },
  {
    id: 'trk-04',
    title: 'Future Bass Drop',
    artist: 'Nver Avetyan',
    duration: '2:12',
    durationSec: 132,
    postsLabel: '860K postingan',
    category: 'Trending',
    bpm: '130 BPM',
    accent: '#059669',
    coverGradient: ['#064e3b', '#10b981'],
    audioUrl: 'https://archive.org/download/royalty-free-music/A%20Future%20Bass%20(Royalty%20Free%20Music).mp3',
    licenseLabel: 'Royalty Free · Internet Archive',
  },
  {
    id: 'trk-05',
    title: 'Cinematic Pulse',
    artist: 'Nver Avetyan',
    duration: '1:30',
    durationSec: 90,
    postsLabel: '510K postingan',
    category: 'Trending',
    bpm: '120 BPM',
    accent: '#0f766e',
    coverGradient: ['#0f766e', '#059669'],
    audioUrl: 'https://archive.org/download/royalty-free-music/A%20Electronic%20Cinematic%20(Royalty%20Free%20Music).mp3',
    licenseLabel: 'Royalty Free · Internet Archive',
  },

  // ── TERBARU (4 lagu) ──
  {
    id: 'trk-06',
    title: 'Future Soul Groove',
    artist: 'Nver Avetyan',
    duration: '2:29',
    durationSec: 149,
    postsLabel: '142K postingan',
    category: 'Terbaru',
    bpm: '104 BPM',
    accent: '#059669',
    coverGradient: ['#065f46', '#0ea5e9'],
    audioUrl: 'https://archive.org/download/royalty-free-music/A%20Future%20Soul%20(Royalty%20Free%20Music).mp3',
    licenseLabel: 'Royalty Free · Internet Archive',
  },
  {
    id: 'trk-07',
    title: 'Future Garage Night',
    artist: 'Nver Avetyan',
    duration: '2:43',
    durationSec: 163,
    postsLabel: '98K postingan',
    category: 'Terbaru',
    bpm: '128 BPM',
    accent: '#047857',
    coverGradient: ['#022c22', '#059669'],
    audioUrl: 'https://archive.org/download/royalty-free-music/A%20Future%20Garage.mp3',
    licenseLabel: 'Royalty Free · Internet Archive',
  },
  {
    id: 'trk-08',
    title: 'Director Cut Beat',
    artist: 'Dhalius Music',
    duration: '2:42',
    durationSec: 162,
    postsLabel: '215K postingan',
    category: 'Terbaru',
    bpm: '116 BPM',
    accent: '#10b981',
    coverGradient: ['#064e3b', '#14b8a6'],
    audioUrl: 'https://archive.org/download/FREE_background_music_dhalius/Director.mp3',
    licenseLabel: 'Bebas Hak Cipta · Internet Archive',
  },
  {
    id: 'trk-09',
    title: 'Guilt Melancholy',
    artist: 'Dhalius Music',
    duration: '3:05',
    durationSec: 185,
    postsLabel: '76K postingan',
    category: 'Terbaru',
    bpm: '88 BPM',
    accent: '#0f766e',
    coverGradient: ['#0f172a', '#059669'],
    audioUrl: 'https://archive.org/download/FREE_background_music_dhalius/Guilt.mp3',
    licenseLabel: 'Bebas Hak Cipta · Internet Archive',
  },

  // ── DANGDUT & MELAYU NUSANTARA (6 lagu) ──
  {
    id: 'trk-10',
    title: 'Pembukaan Orkes Melayu',
    artist: 'Nur Ainun Instrumental',
    duration: '1:52',
    durationSec: 112,
    postsLabel: '284K postingan',
    category: 'Dangdut',
    bpm: '118 BPM',
    accent: '#059669',
    coverGradient: ['#b45309', '#059669'],
    audioUrl: 'https://archive.org/download/nur-ainun-orkes-melayu-dendang-asli-instrumental/1%20pembukaan.mp3',
    licenseLabel: 'Arsip Terbuka · Internet Archive',
  },
  {
    id: 'trk-11',
    title: 'Anak Kala Dendang Asli',
    artist: 'Nur Ainun Instrumental',
    duration: '2:38',
    durationSec: 158,
    postsLabel: '196K postingan',
    category: 'Dangdut',
    bpm: '124 BPM',
    accent: '#d97706',
    coverGradient: ['#9f1239', '#d97706'],
    audioUrl: 'https://archive.org/download/nur-ainun-orkes-melayu-dendang-asli-instrumental/10%20anak%20kala.mp3',
    licenseLabel: 'Arsip Terbuka · Internet Archive',
  },
  {
    id: 'trk-12',
    title: 'Mas Merah Melayu',
    artist: 'Nur Ainun Instrumental',
    duration: '2:25',
    durationSec: 145,
    postsLabel: '231K postingan',
    category: 'Dangdut',
    bpm: '120 BPM',
    accent: '#e11d48',
    coverGradient: ['#be123c', '#059669'],
    audioUrl: 'https://archive.org/download/nur-ainun-orkes-melayu-dendang-asli-instrumental/11%20mas%20merah.mp3',
    licenseLabel: 'Arsip Terbuka · Internet Archive',
  },
  {
    id: 'trk-13',
    title: 'Bunga Melati Klasik',
    artist: 'Nur Ainun Instrumental',
    duration: '2:29',
    durationSec: 149,
    postsLabel: '175K postingan',
    category: 'Dangdut',
    bpm: '115 BPM',
    accent: '#047857',
    coverGradient: ['#047857', '#d97706'],
    audioUrl: 'https://archive.org/download/nur-ainun-orkes-melayu-dendang-asli-instrumental/13%20bunga%20melati.mp3',
    licenseLabel: 'Arsip Terbuka · Internet Archive',
  },
  {
    id: 'trk-14',
    title: 'Air Pasang Pagi (Zapin)',
    artist: 'Irama Melayu Nusantara',
    duration: '3:01',
    durationSec: 181,
    postsLabel: '308K postingan',
    category: 'Dangdut',
    bpm: '122 BPM',
    accent: '#059669',
    coverGradient: ['#065f46', '#f59e0b'],
    audioUrl: 'https://archive.org/download/ArtFazil-IramaMelayuAsli-Zapin/Art%20Fazil/Syair%20Melayu/air-pasang-pagi.mp3',
    licenseLabel: 'Arsip Terbuka · Internet Archive',
  },
  {
    id: 'trk-15',
    title: 'Ikan Kekek Goyang',
    artist: 'Irama Melayu Nusantara',
    duration: '3:54',
    durationSec: 234,
    postsLabel: '412K postingan',
    category: 'Dangdut',
    bpm: '126 BPM',
    accent: '#10b981',
    coverGradient: ['#047857', '#e11d48'],
    audioUrl: 'https://archive.org/download/ArtFazil-IramaMelayuAsli-Zapin/Art%20Fazil/Syair%20Melayu/ikan-kekek.mp3',
    licenseLabel: 'Arsip Terbuka · Internet Archive',
  },

  // ── POP (4 lagu) ──
  {
    id: 'trk-16',
    title: 'La Recompensa',
    artist: 'Dhalius Music',
    duration: '2:01',
    durationSec: 121,
    postsLabel: '188K postingan',
    category: 'Pop',
    bpm: '114 BPM',
    accent: '#059669',
    coverGradient: ['#0284c7', '#10b981'],
    audioUrl: 'https://archive.org/download/FREE_background_music_dhalius/LaRecompensa.mp3',
    licenseLabel: 'Bebas Hak Cipta · Internet Archive',
  },
  {
    id: 'trk-17',
    title: 'Funky Daylight',
    artist: 'Nver Avetyan',
    duration: '2:00',
    durationSec: 120,
    postsLabel: '264K postingan',
    category: 'Pop',
    bpm: '116 BPM',
    accent: '#0284c7',
    coverGradient: ['#0369a1', '#059669'],
    audioUrl: 'https://archive.org/download/royalty-free-music/A%20Funky%20(Royalty%20Free%20Music).mp3',
    licenseLabel: 'Royalty Free · Internet Archive',
  },
  {
    id: 'trk-18',
    title: 'Blood City Neon',
    artist: 'Dhalius Music',
    duration: '2:10',
    durationSec: 130,
    postsLabel: '154K postingan',
    category: 'Pop',
    bpm: '122 BPM',
    accent: '#0f766e',
    coverGradient: ['#be123c', '#0f766e'],
    audioUrl: 'https://archive.org/download/FREE_background_music_dhalius/BloodCity.mp3',
    licenseLabel: 'Bebas Hak Cipta · Internet Archive',
  },
  {
    id: 'trk-19',
    title: 'Chill Hop Coffee',
    artist: 'Nver Avetyan',
    duration: '2:23',
    durationSec: 143,
    postsLabel: '540K postingan',
    category: 'Pop',
    bpm: '94 BPM',
    accent: '#047857',
    coverGradient: ['#065f46', '#0ea5e9'],
    audioUrl: 'https://archive.org/download/royalty-free-music/A%20Chill%20Hop%20(Royalty%20Free%20Music).mp3',
    licenseLabel: 'Royalty Free · Internet Archive',
  },

  // ── AKUSTIK (3 lagu) ──
  {
    id: 'trk-20',
    title: 'Inspiring Acoustic Guitar',
    artist: 'AShamaluevMusic',
    duration: '1:47',
    durationSec: 107,
    postsLabel: '420K postingan',
    category: 'Akustik',
    bpm: '92 BPM',
    accent: '#059669',
    coverGradient: ['#047857', '#d97706'],
    audioUrl: 'https://archive.org/download/soundcloud-164702103/Inspiring_Acoustic_Guitar_and_Choir_-_Free_Background_Music_No_Copyright_Music_Free_Download-164702103.mp3',
    licenseLabel: 'No Copyright Music · Internet Archive',
  },
  {
    id: 'trk-21',
    title: 'Ocean Breeze Acoustic',
    artist: 'Sergio Caragliano',
    duration: '2:48',
    durationSec: 168,
    postsLabel: '112K postingan',
    category: 'Akustik',
    bpm: '82 BPM',
    accent: '#0284c7',
    coverGradient: ['#0e7490', '#059669'],
    audioUrl: 'https://archive.org/download/SergioCaraglianoOceanInstrumental/Sergio%20Caragliano%20-%20Ocean%20Instrumental.mp3',
    licenseLabel: 'Creative Commons · Internet Archive',
  },
  {
    id: 'trk-22',
    title: 'Farmhouse Morning',
    artist: 'Sergio Caragliano',
    duration: '2:15',
    durationSec: 135,
    postsLabel: '88K postingan',
    category: 'Akustik',
    bpm: '86 BPM',
    accent: '#10b981',
    coverGradient: ['#065f46', '#84cc16'],
    audioUrl: 'https://archive.org/download/SergioCaraglianoFarmhouseInstrumental/Sergio%20Caragliano%20-%20Farmhouse%20Instrumental.mp3',
    licenseLabel: 'Creative Commons · Internet Archive',
  },

  // ── BEAT/DJ (4 lagu) ──
  {
    id: 'trk-23',
    title: 'Face Bang Sonic DJ',
    artist: 'Dhalius Music',
    duration: '1:19',
    durationSec: 79,
    postsLabel: '620K postingan',
    category: 'Beat/DJ',
    bpm: '136 BPM',
    accent: '#059669',
    coverGradient: ['#047857', '#6366f1'],
    audioUrl: 'https://archive.org/download/FREE_background_music_dhalius/FaceBangSonic.mp3',
    licenseLabel: 'Bebas Hak Cipta · Internet Archive',
  },
  {
    id: 'trk-24',
    title: 'Chill Trap Remix',
    artist: 'Nver Avetyan',
    duration: '1:45',
    durationSec: 105,
    postsLabel: '482K postingan',
    category: 'Beat/DJ',
    bpm: '140 BPM',
    accent: '#10b981',
    coverGradient: ['#0f172a', '#10b981'],
    audioUrl: 'https://archive.org/download/royalty-free-music/A%20Chill%20Trap%20(Royalty%20Free%20Music).mp3',
    licenseLabel: 'Royalty Free · Internet Archive',
  },
  {
    id: 'trk-25',
    title: 'Calm Hip Hop Beat',
    artist: 'Nver Avetyan',
    duration: '2:08',
    durationSec: 128,
    postsLabel: '351K postingan',
    category: 'Beat/DJ',
    bpm: '96 BPM',
    accent: '#047857',
    coverGradient: ['#064e3b', '#0284c7'],
    audioUrl: 'https://archive.org/download/royalty-free-music/A%20Calm%20Hip%20Hop.mp3',
    licenseLabel: 'Royalty Free · Internet Archive',
  },
  {
    id: 'trk-26',
    title: 'Street Hip Hop Bounce',
    artist: 'Nver Avetyan',
    duration: '2:08',
    durationSec: 128,
    postsLabel: '295K postingan',
    category: 'Beat/DJ',
    bpm: '102 BPM',
    accent: '#0f766e',
    coverGradient: ['#0f766e', '#1e3a8a'],
    audioUrl: 'https://archive.org/download/royalty-free-music/A%20Hip%20Hop.mp3',
    licenseLabel: 'Royalty Free · Internet Archive',
  },
];

export interface ArEffectItem {
  id: string;
  name: string;
  creator: string;
  category: 'Musik' | 'New' | 'Vibe' | 'AI';
  filterCss: string;
  badge: string;
  icon: string;
  gradient: [string, string];
}

export const AR_EFFECTS_CATALOG: ArEffectItem[] = [
  { id: 'fx-01', name: 'Emerald Glow HD', creator: 'GENVAR Labs', category: 'New', filterCss: 'contrast(1.08) saturate(1.22) brightness(1.04)', badge: 'Baru', icon: '✨', gradient: ['#047857', '#10b981'] },
  { id: 'fx-02', name: 'Sub Picture Face', creator: 'Studio Kreator', category: 'Vibe', filterCss: 'contrast(1.1) saturate(1.1) sepia(0.08)', badge: 'Populer', icon: '🪞', gradient: ['#065f46', '#059669'] },
  { id: 'fx-03', name: 'AI Portrait Crisp', creator: 'GENVAR Vision', category: 'AI', filterCss: 'brightness(1.06) contrast(1.12) saturate(1.16)', badge: 'AI', icon: '🤖', gradient: ['#0f766e', '#10b981'] },
  { id: 'fx-04', name: 'Beat Pulse Neon', creator: 'DJ Studio', category: 'Musik', filterCss: 'hue-rotate(12deg) saturate(1.35) contrast(1.12)', badge: 'Beat', icon: '🎵', gradient: ['#047857', '#14b8a6'] },
  { id: 'fx-05', name: 'Cine Emerald 4K', creator: 'Sinema ID', category: 'Vibe', filterCss: 'contrast(1.18) brightness(0.96) saturate(1.08)', badge: '4K', icon: '🎬', gradient: ['#064e3b', '#059669'] },
  { id: 'fx-06', name: 'Soft Skin Natural', creator: 'Beauty Lab', category: 'New', filterCss: 'brightness(1.07) saturate(1.05) contrast(0.98)', badge: 'HD', icon: '🌿', gradient: ['#059669', '#34d399'] },
  { id: 'fx-07', name: 'AI Golden Hour', creator: 'GENVAR Vision', category: 'AI', filterCss: 'sepia(0.22) saturate(1.28) brightness(1.05)', badge: 'AI', icon: '🌅', gradient: ['#065f46', '#d97706'] },
  { id: 'fx-08', name: 'Equalizer Aura', creator: 'Audio FX', category: 'Musik', filterCss: 'contrast(1.14) saturate(1.3)', badge: 'Audio', icon: '🎧', gradient: ['#047857', '#0284c7'] },
  { id: 'fx-09', name: 'Monochrome Pro', creator: 'Classic Cam', category: 'Vibe', filterCss: 'grayscale(1) contrast(1.18)', badge: 'Pro', icon: '📷', gradient: ['#0f172a', '#059669'] },
  { id: 'fx-10', name: 'AI Cartoonify', creator: 'GENVAR Anim', category: 'AI', filterCss: 'saturate(1.6) contrast(1.2) brightness(1.05)', badge: 'AI', icon: '🎨', gradient: ['#047857', '#6366f1'] },
  { id: 'fx-11', name: 'Christmas Frost', creator: 'Seasonal Lab', category: 'New', filterCss: 'brightness(1.08) hue-rotate(-10deg) saturate(1.08)', badge: 'Event', icon: '❄️', gradient: ['#065f46', '#38bdf8'] },
  { id: 'fx-12', name: 'Disco Beat Flash', creator: 'Party Studio', category: 'Musik', filterCss: 'saturate(1.42) contrast(1.16) brightness(1.06)', badge: 'LIVE', icon: '🪩', gradient: ['#059669', '#a855f7'] },
];

export interface CreateTemplateItem {
  id: string;
  title: string;
  category: 'Saran' | 'Christmas' | 'New Year' | 'Lagu Viral';
  clipsCount: string;
  usesLabel: string;
  duration: string;
  gradient: [string, string, string];
  musicTitle: string;
  tag: string;
}

export const CREATE_TEMPLATES: CreateTemplateItem[] = [
  { id: 'tpl-01', title: 'Kata-Kata Estetik Emerald', category: 'Saran', clipsCount: '2 klip', usesLabel: '1,4 jt digunakan', duration: '0:15', gradient: ['#022c22', '#047857', '#10b981'], musicTitle: 'Aku tersungkur merindu', tag: '#genvar' },
  { id: 'tpl-02', title: 'Transisi Cepat Bisnis UMKM', category: 'Saran', clipsCount: '4 klip', usesLabel: '820 rb digunakan', duration: '0:24', gradient: ['#064e3b', '#059669', '#34d399'], musicTitle: 'Cahaya Hijau Emerald', tag: '#genvarmart' },
  { id: 'tpl-03', title: 'Rekap Natal Hangat 2026', category: 'Christmas', clipsCount: '5 klip', usesLabel: '410 rb digunakan', duration: '0:30', gradient: ['#064e3b', '#047857', '#0f766e'], musicTitle: 'Lofi Kopi Pagi', tag: '#christmas2026' },
  { id: 'tpl-04', title: 'Ucapan Selamat Natal HD', category: 'Christmas', clipsCount: '3 klip', usesLabel: '295 rb digunakan', duration: '0:18', gradient: ['#022c22', '#065f46', '#10b981'], musicTitle: 'Langit Nusantara HD', tag: '#natalgenvar' },
  { id: 'tpl-05', title: 'Countdown Tahun Baru 2026', category: 'New Year', clipsCount: '6 klip', usesLabel: '1,9 jt digunakan', duration: '0:32', gradient: ['#022c22', '#059669', '#d97706'], musicTitle: 'Bintang Tahun Baru 2026', tag: '#newyear2026' },
  { id: 'tpl-06', title: 'Kaleidoskop Perjalananmu', category: 'New Year', clipsCount: '8 klip', usesLabel: '980 rb digunakan', duration: '0:45', gradient: ['#064e3b', '#0f766e', '#10b981'], musicTitle: 'Harmoni Kampung Halaman', tag: '#rekap2026' },
  { id: 'tpl-07', title: 'Jedag Jedug Viral 2026', category: 'Lagu Viral', clipsCount: '3 klip', usesLabel: '3,2 jt digunakan', duration: '0:15', gradient: ['#022c22', '#047857', '#059669'], musicTitle: 'Remix JJ 2026 - Suara Asli', tag: '#laguviral' },
  { id: 'tpl-08', title: 'POV Senja Nusantara', category: 'Lagu Viral', clipsCount: '2 klip', usesLabel: '1,1 jt digunakan', duration: '0:20', gradient: ['#065f46', '#047857', '#34d399'], musicTitle: 'Senja di Pelabuhan Ratu', tag: '#genvardunia' },
];

export interface GpsPlaceItem {
  id: string;
  name: string;
  category: string;
  address: string;
  distanceLabel: string;
  city: string;
  postsCount: string;
  gradient: [string, string];
  icon: string;
}

export const NEARBY_GPS_PLACES: GpsPlaceItem[] = [
  { id: 'plc-01', name: 'Genvar. KEBUN BANTAR CAP...', category: 'Nature and Wildlife Attraction', address: 'Jl. Bantar Cap, Sukabumi, Jawa Barat', distanceLabel: '690 m', city: 'Sukabumi', postsCount: '4.820 postingan', gradient: ['#047857', '#10b981'], icon: '🌿' },
  { id: 'plc-02', name: 'Pantai Pelabuhan Ratu', category: 'Wisata Alam & Pantai', address: 'Palabuhanratu, Sukabumi, Jawa Barat', distanceLabel: '30,6 km', city: 'Sukabumi', postsCount: '184K postingan', gradient: ['#065f46', '#0ea5e9'], icon: '🏖️' },
  { id: 'plc-03', name: 'Sungai Cicatih', category: 'Arung Jeram & Wisata Air', address: 'Warungkiara, Cibadak, Sukabumi', distanceLabel: '1,8 km', city: 'Sukabumi', postsCount: '12,4K postingan', gradient: ['#047857', '#14b8a6'], icon: '🌊' },
  { id: 'plc-04', name: 'Gunung Salak', category: 'Taman Nasional & Pendakian', address: 'Perbatasan Sukabumi & Bogor, Jawa Barat', distanceLabel: '10,2 km', city: 'Sukabumi', postsCount: '96,2K postingan', gradient: ['#022c22', '#059669'], icon: '⛰️' },
  { id: 'plc-05', name: 'GLAN (UBI LUMER) - Jayabakti', category: 'Kuliner & UMKM Lokal', address: 'Jl. Jayabakti, Cidahu, Sukabumi', distanceLabel: '1,8 km', city: 'Sukabumi', postsCount: '3.140 postingan', gradient: ['#065f46', '#d97706'], icon: '🍠' },
  { id: 'plc-06', name: 'Gunung Gede Pangrango', category: 'Taman Nasional', address: 'Cibodas, Cipanas, Cianjur – Sukabumi', distanceLabel: '23,7 km', city: 'Sukabumi', postsCount: '240K postingan', gradient: ['#064e3b', '#10b981'], icon: '🏔️' },
  { id: 'plc-07', name: 'Toko kue R.O', category: 'Toko Roti & Kue', address: 'Jl. Surya Kencana, Cicurug, Sukabumi', distanceLabel: '2,1 km', city: 'Sukabumi', postsCount: '1.280 postingan', gradient: ['#047857', '#34d399'], icon: '🧁' },
  { id: 'plc-08', name: 'Warung', category: 'Kuliner Harian', address: 'Jl. Cicurug – Cibadak, Jawa Barat', distanceLabel: '850 m', city: 'Sukabumi', postsCount: '6.400 postingan', gradient: ['#065f46', '#10b981'], icon: '🍜' },
  { id: 'plc-09', name: 'Dhana kue', category: 'Bakery & Dessert', address: 'Perum Bukit Indah, Sukabumi', distanceLabel: '3,4 km', city: 'Sukabumi', postsCount: '920 postingan', gradient: ['#047857', '#6ee7b7'], icon: '🍰' },
  { id: 'plc-10', name: 'Jual beli ayam potong', category: 'Pasar & Bahan Pokok', address: 'Pasar Cicurug, Sukabumi', distanceLabel: '1,2 km', city: 'Sukabumi', postsCount: '540 postingan', gradient: ['#064e3b', '#059669'], icon: '🏪' },
  { id: 'plc-11', name: 'Pecel Bebek Golik2', category: 'Rumah Makan Populer', address: 'Jl. Raya Siliwangi, Sukabumi', distanceLabel: '4,6 km', city: 'Sukabumi', postsCount: '7.820 postingan', gradient: ['#065f46', '#047857'], icon: '🍽️' },
];

export interface HashtagEntry {
  id: string;
  tag: string;
  postsLabel: string;
  viewsLabel: string;
  category: string;
}

export const HASHTAG_DIRECTORY: HashtagEntry[] = [
  { id: 'tag-01', tag: 'genvar', postsLabel: '12 postingan', viewsLabel: '4,2 jt tayangan', category: 'Resmi' },
  { id: 'tag-02', tag: 'genvägar', postsLabel: '64 postingan', viewsLabel: '820 rb tayangan', category: 'Global' },
  { id: 'tag-03', tag: 'genv', postsLabel: '80.6K postingan', viewsLabel: '92 jt tayangan', category: 'Populer' },
  { id: 'tag-04', tag: 'genvarkova', postsLabel: '13 postingan', viewsLabel: '110 rb tayangan', category: 'Kreator' },
  { id: 'tag-05', tag: 'genvardunia', postsLabel: '2 postingan', viewsLabel: '45 rb tayangan', category: 'Global' },
  { id: 'tag-06', tag: 'gencesehidinvar', postsLabel: '308 postingan', viewsLabel: '2,1 jt tayangan', category: 'Tren' },
  { id: 'tag-07', tag: 'genval', postsLabel: '1063 postingan', viewsLabel: '5,4 jt tayangan', category: 'Populer' },
  { id: 'tag-08', tag: 'ptgenvarworld', postsLabel: '2 postingan', viewsLabel: '380 rb tayangan', category: 'Resmi' },
  { id: 'tag-09', tag: 'gentar', postsLabel: '15.5K postingan', viewsLabel: '28 jt tayangan', category: 'Musik' },
  { id: 'tag-10', tag: 'gen', postsLabel: '436.2K postingan', viewsLabel: '410 jt tayangan', category: 'Global' },
  { id: 'tag-11', tag: 'genvarmart', postsLabel: '29.4K postingan', viewsLabel: '51 jt tayangan', category: 'Belanja' },
  { id: 'tag-12', tag: 'genvarlive', postsLabel: '18.9K postingan', viewsLabel: '34 jt tayangan', category: 'LIVE' },
  { id: 'tag-13', tag: 'sukabumi', postsLabel: '124K postingan', viewsLabel: '180 jt tayangan', category: 'Lokal' },
  { id: 'tag-14', tag: 'kreatornusantara', postsLabel: '62.1K postingan', viewsLabel: '88 jt tayangan', category: 'Komunitas' },
];

export const LIVE_TOPICS = [
  'Obrolan & Komunitas',
  'Belanja LIVE UMKM',
  'Musik & Karaoke',
  'Gaming & Esports',
  'Kuliner & Masak',
  'Edukasi & Bisnis',
  'Berita & Publik',
  'Travel & Wisata',
  'Olahraga',
  'Comedy & Drama',
];

export const LIVE_SHARE_FRIENDS = [
  { id: 'fr-1', name: 'Nabila Rahmawati', handle: '@nabila.rahmawati', online: true, initials: 'NR', color: '#059669' },
  { id: 'fr-2', name: 'Daffa Pratama', handle: '@daffa.sukabumi', online: true, initials: 'DP', color: '#047857' },
  { id: 'fr-3', name: 'Global Official', handle: '@genvar.global', online: true, initials: 'GO', color: '#10b981' },
  { id: 'fr-4', name: 'Rina Marlina', handle: '@rina.umkm', online: true, initials: 'RM', color: '#065f46' },
  { id: 'fr-5', name: 'Fajar Nugroho', handle: '@fajar.music', online: false, initials: 'FN', color: '#0f766e' },
  { id: 'fr-6', name: 'Dewi Kartika', handle: '@dewi.kuliner', online: true, initials: 'DK', color: '#059669' },
];
