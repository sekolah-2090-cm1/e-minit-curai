import { MinitCuraiRecord } from '../types';

export const INITIAL_RECORDS: MinitCuraiRecord[] = [
  {
    id: 'MC-2026-001',
    timestamp: '2026-08-01 09:30:00',
    kategori: 'Pelaporan Taklimat',
    kepada: 'Guru Besar, SK Morib',
    daripada: 'Cikgu Ahmad Razak bin Hashim',
    salinanKepada: 'Penolong Kanan Pentadbiran, Fail Minit Curai',
    tajuk: 'Taklimat Pelaksanaan Modul Pentaksiran Bilik Darjah (PBD) KSSR Semakan 2026',
    tarikhHariMasa: '01.08.2026 / Sabtu / 8:30 Pagi - 12:30 Tengah Hari',
    tarikhPelaksanaan: '01.08.2026',
    tempat: 'Dewan Gemilang PPD Kuala Langat',
    anjuran: 'Sektor Pembelajaran, PPD Kuala Langat',
    pengerusiUrusetia: 'En. Mohamad Zaki bin Ismail (SISC+ PPD Kuala Langat)',
    kehadiran: 'Semua Ketua Panitia Sekolah Rendah Daerah Kuala Langat (45 orang)',
    perkaraList: [
      {
        id: 'p1',
        bil: 1,
        perkara: 'Penetapan Format Pentaksiran Bilik Darjah (PBD) Penggal 2 tahun 2026 bagi subjek Teras dan Elektif.'
      },
      {
        id: 'p2',
        bil: 2,
        perkara: 'Penggunaan borang perekodan transit secara dalam talian (Google Sheet Panitia) berpusat.'
      },
      {
        id: 'p3',
        bil: 3,
        perkara: 'Pelaksanaan moderasi penskoran penjaminan kualiti PBD peringkat sekolah wajib dilaksanakan dua kali semesta.'
      }
    ],
    implikasiTindakan: '1. Mengadakan taklimat dalaman kepada semua guru mata pelajaran SK Morib pada 10.08.2026.\n2. Mengemaskini borang transit PBD Panitia Bahasa Melayu & Sains.',
    pegawaiPelaporNama: 'Ahmad Razak bin Hashim',
    pegawaiPelaporJawatan: 'Ketua Panitia Bahasa Melayu',
    tarikhLaporanDisediakan: '02.08.2026',
    disemakOlehJawatan: 'Penolong Kanan Pentadbiran',
    ulasanGuruBesar: 'Tindakan susulan taklimat dalaman perlu disegerakan sebelum pertengahan bulan.',
    namaGuruBesar: 'Pn. Hajah Siti Zubaidah binti Rahman',
    tarikhSemakan: '03.08.2026',
    syncStatus: 'synced'
  },
  {
    id: 'MC-2026-002',
    timestamp: '2026-07-20 14:15:00',
    kategori: 'Pelaporan Mesyuarat',
    kepada: 'Guru Besar, SK Morib',
    daripada: 'Puan Noraini binti Yusof',
    salinanKepada: 'Penolong Kanan HEM, Fail Hal Ehwal Murid',
    tajuk: 'Mesyuarat Penyelarasan Rancangan Makanan Tambahan (RMT) & Kantin Sehat Daerah',
    tarikhHariMasa: '20.07.2026 / Isnin / 2:00 Petang - 4:30 Petang',
    tarikhPelaksanaan: '20.07.2026',
    tempat: 'Bilik Mesyuarat Utama PPD Kuala Langat',
    anjuran: 'Unit Hal Ehwal Murid PPD Kuala Langat',
    pengerusiUrusetia: 'Tn. Hj. Kamaruddin bin Ali (KPP Hal Ehwal Murid)',
    kehadiran: 'Penolong Kanan HEM & Penyelaras RMT Sekolah Daerah',
    perkaraList: [
      {
        id: 'p1',
        bil: 1,
        perkara: 'Penetapan kadar harga baru RMT RM3.50 semurid dan spesifikasi menu berprestasi tinggi.'
      },
      {
        id: 'p2',
        bil: 2,
        perkara: 'Pemantauan kebersihan kendiri pengusaha kantin & ujian sampel makanan secara berkala oleh Pejabat Kesihatan Daerah Banting.'
      }
    ],
    implikasiTindakan: '1. Menyerahkan jadual menu baharu RMT kepada pengusaha kantin SK Morib.\n2. Menyedia borang pemantauan harian RMT bagi Ogos - Disember 2026.',
    pegawaiPelaporNama: 'Noraini binti Yusof',
    pegawaiPelaporJawatan: 'Penyelaras RMT / Guru HEM',
    tarikhLaporanDisediakan: '21.07.2026',
    disemakOlehJawatan: 'Penolong Kanan HEM',
    ulasanGuruBesar: 'Pastikan kualiti RMT sentiasa dipantau demi kesihatan murid.',
    namaGuruBesar: 'Pn. Hajah Siti Zubaidah binti Rahman',
    tarikhSemakan: '22.07.2026',
    syncStatus: 'synced'
  },
  {
    id: 'MC-2026-003',
    timestamp: '2026-06-15 11:00:00',
    kategori: 'Pelaporan Bengkel',
    kepada: 'Guru Besar, SK Morib',
    daripada: 'Encik Muhammad Ridzuan bin Rosli',
    salinanKepada: 'Penolong Kanan Kokurikulum, Unit Sukan SK Morib',
    tajuk: 'Bengkel Kejurulatihan & Kehakiman Olahraga MSSD Kuala Langat 2026',
    tarikhHariMasa: '15.06.2026 / Isnin / 8:00 Pagi - 5:00 Petang',
    tarikhPelaksanaan: '15.06.2026',
    tempat: 'Stadium Jugra, Banting, Selangor',
    anjuran: 'Majlis Sukan Sekolah Daerah (MSSD) Kuala Langat',
    pengerusiUrusetia: 'Penyelaras Sukan MSSD Kuala Langat',
    kehadiran: 'Guru Pengiring & Jurulatih Olahraga Sekolah Daerah',
    perkaraList: [
      {
        id: 'p1',
        bil: 1,
        perkara: 'Penerangan peraturan baharu World Athletics bagi acara padang dan balapan peringkat sekolah rendah.'
      },
      {
        id: 'p2',
        bil: 2,
        perkara: 'Penyelarasan penetapan tarikh Kejohanan Olahraga MSSD Kuala Langat pada 25-28 Ogos 2026.'
      }
    ],
    implikasiTindakan: '1. Menyediakan senarai nama murid atlet SK Morib bagi latihan intensif.\n2. Menyediakan permohonan peralatan balapan baharu.',
    pegawaiPelaporNama: 'Muhammad Ridzuan bin Rosli',
    pegawaiPelaporJawatan: 'Setiausaha Sukan / Guru PJ',
    tarikhLaporanDisediakan: '16.06.2026',
    disemakOlehJawatan: 'Penolong Kanan Kokurikulum',
    ulasanGuruBesar: 'Disokong. Teruskan latihan persediaan atlet sekolah.',
    namaGuruBesar: 'Pn. Hajah Siti Zubaidah binti Rahman',
    tarikhSemakan: '17.06.2026',
    syncStatus: 'synced'
  },
  {
    id: 'MC-2026-004',
    timestamp: '2026-05-12 16:00:00',
    kategori: 'Pelaporan Kursus',
    kepada: 'Guru Besar, SK Morib',
    daripada: 'Puan Nurul Huda binti Othman',
    salinanKepada: 'Penolong Kanan PPKI, Fail Pendidikan Khas',
    tajuk: 'Kursus Pemantapan Rancangan Pendidikan Individu (RPI) Online PPKI',
    tarikhHariMasa: '12.05.2026 / Selasa / 9:00 Pagi - 1:00 Tengah Hari',
    tarikhPelaksanaan: '12.05.2026',
    tempat: 'Pusat Kegiatan Guru (PKG) Banting',
    anjuran: 'Sektor Pendidikan Khas JPN Selangor',
    pengerusiUrusetia: 'Pn. Azlina binti Mansor (Penolong Pengarah Pendidikan Khas JPN)',
    kehadiran: 'Guru-guru PPKI Daerah Kuala Langat',
    perkaraList: [
      {
        id: 'p1',
        bil: 1,
        perkara: 'Pengenalan fungsi baharu dalam portal RPI Online bagi pendaftaran Murid Berkeperluan Pendidikan Khas (MBPK).'
      },
      {
        id: 'p2',
        bil: 2,
        perkara: 'Penetapan sasaran RPI mengikut keupayaan domain utama murid.'
      }
    ],
    implikasiTindakan: '1. Mengemaskini akaun RPI Online murid PPKI SK Morib.\n2. Mengadakan perbincangan RPI bersama ibu bapa murid PPKI.',
    pegawaiPelaporNama: 'Nurul Huda binti Othman',
    pegawaiPelaporJawatan: 'Penyelaras PPKI SK Morib',
    tarikhLaporanDisediakan: '13.05.2026',
    disemakOlehJawatan: 'Penolong Kanan PPKI',
    ulasanGuruBesar: 'Tahniah. Pastikan RPI siap mengikut jadual yang ditetapkan.',
    namaGuruBesar: 'Pn. Hajah Siti Zubaidah binti Rahman',
    tarikhSemakan: '14.05.2026',
    syncStatus: 'synced'
  }
];
