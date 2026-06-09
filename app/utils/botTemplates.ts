export interface BotTemplate {
  name: string
  description: string
  icon: string
  data: {
    description: string
    sessionConfig: {
      timeoutMinutes: number
      maxIdleMinutes: number
      idleMessage: string
    }
    fallbackConfig: {
      unknownInputMessage: string
      maxRetries: number
      fallbackNodeCode: string
    }
    nodes: any[]
  }
}

export const BOT_TEMPLATES: BotTemplate[] = [
  {
    name: 'Kalista for Travel / Umroh',
    description: 'Template bot untuk travel agent dan umroh, lengkap dengan info paket dan hotel.',
    icon: 'plane',
    data: {
      description: 'Bot untuk layanan customer dan informasi produk travel/umroh',
      sessionConfig: {
        timeoutMinutes: 30,
        maxIdleMinutes: 5,
        idleMessage: 'Apakah Anda masih di sana? Ketik \'hai\' untuk melanjutkan.',
      },
      fallbackConfig: {
        unknownInputMessage: 'Maaf, saya tidak mengerti. Silahkan pilih opsi yang tersedia.',
        maxRetries: 3,
        fallbackNodeCode: 'end_fallback',
      },
      nodes: [
        {
          code: 'greeting',
          name: 'Greeting',
          position: { x: 100, y: 50 },
          description: 'Pesan selamat datang',
          nodeType: 'message',
          bodyText: [
            {
              type: 'button',
              body: { text: 'Hai! Ada yang bisa kami bantu? 🙏' },
              action: {
                buttons: [
                  { reply: { id: 'customer_cek_status', title: 'Cek Status' }, type: 'reply' },
                  { reply: { id: 'informasi_lainnya', title: 'Info Lainnya' }, type: 'reply' },
                ],
              },
            },
          ],
          nextNodes: [
            { condition: 'default', matchValue: '', targetNode: 'wait_main_menu' },
          ],
        },
        {
          code: 'wait_main_menu',
          name: 'Wait Main Menu',
          position: { x: 100, y: 250 },
          description: 'Tunggu pilihan menu utama',
          nodeType: 'wait_input',
          inputValidation: {
            retryCount: 3,
            saveAs: 'mainChoice',
             pattern: '^.*$',
             errorMessage: 'Input tidak valid',
          },
          nextNodes: [
            { condition: 'user_input', matchValue: 'customer_cek_status', targetNode: 'ask_customer_number' },
            { condition: 'user_input', matchValue: 'informasi_lainnya', targetNode: 'info_menu' },
          ],
        },
        {
          code: 'ask_customer_number',
          name: 'Ask Customer Number',
          position: { x: -150, y: 450 },
          description: 'Minta nomor customer',
          nodeType: 'message',
          bodyText: [
            {
              type: 'text',
              body: { text: 'Silahkan masukkan nomor customer Anda, diawali dengan c-xxxxx' },
            },
          ],
          nextNodes: [{ condition: 'default', matchValue: '', targetNode: 'wait_customer_number' }],
        },
        {
          code: 'wait_customer_number',
          name: 'Wait Customer Number',
          position: { x: -150, y: 650 },
          description: 'Tunggu dan validasi nomor customer',
          nodeType: 'wait_input',
          inputValidation: {
            pattern: '^c-[a-zA-Z0-9]+$',
            errorMessage: 'Format tidak valid. Gunakan format c-xxxxx (contoh: c-12345)',
            retryCount: 3,
            saveAs: 'customerNumber',
          },
          nextNodes: [{ condition: 'default', matchValue: '', targetNode: 'lookup_customer' }],
        },
        {
          code: 'lookup_customer',
          name: 'Lookup Customer',
          position: { x: -150, y: 850 },
          description: 'Cari customer di database',
          nodeType: 'db_lookup',
          dbLookupConfig: {
            collection: 'customers',
            queryTemplate: '{"custId": "{{session.customerNumber}}"}',
            resultVariable: 'customer',
            selectFields: ['custId', 'name', 'email', 'phone'],
            multiple: false,
          },
          nextNodes: [
            { condition: 'variable_exists', matchValue: 'customer', targetNode: 'welcome_customer' },
            { condition: 'variable_empty', matchValue: 'customer', targetNode: 'customer_not_found' },
          ],
        },
        {
          code: 'welcome_customer',
          name: 'Welcome Customer',
          position: { x: -350, y: 1050 },
          description: 'Sambut customer yang ditemukan',
          nodeType: 'message',
          bodyText: [
             {
               type: 'button',
               body: { text: 'Selamat datang {{customer.name}}! 🎉\n\nAda yang bisa kami bantu?' },
               action: {
                 buttons: [
                   { reply: { id: 'informasi_layanan', title: 'Info Layanan' }, type: 'reply' },
                   { reply: { id: 'hubungi_agent', title: 'Hubungi Agent' }, type: 'reply' },
                 ],
               },
             },
          ],
          nextNodes: [{ condition: 'default', matchValue: '', targetNode: 'wait_customer_choice' }],
        },
        {
          code: 'wait_customer_choice',
          name: 'Wait Customer Choice',
          position: { x: -350, y: 1250 },
          description: 'Tunggu pilihan customer',
          nodeType: 'wait_input',
          inputValidation: {
            retryCount: 3,
            saveAs: 'customerChoice',
            pattern: '^.*$',
             errorMessage: 'Input tidak valid',
          },
          nextNodes: [
            { condition: 'user_input', matchValue: 'informasi_layanan', targetNode: 'customer_info' },
            { condition: 'user_input', matchValue: 'hubungi_agent', targetNode: 'handoff_agent' },
          ],
        },
        {
          code: 'customer_info',
          name: 'Customer Info',
          position: { x: -500, y: 1450 },
          description: 'Informasi layanan untuk customer',
          nodeType: 'message',
          bodyText: [
            {
              type: 'text',
              body: { text: 'Berikut informasi layanan untuk Anda, {{customer.name}}:\n\n📋 Status: Aktif\n📧 Email: {{customer.email}}\n📱 Phone: {{customer.phone}}\n\nTerima kasih telah menggunakan layanan kami! 🙏' },
            },
          ],
          nextNodes: [{ condition: 'default', matchValue: '', targetNode: 'end_success' }],
        },
        {
          code: 'handoff_agent',
          name: 'Handoff to Agent',
          position: { x: -200, y: 1450 },
          description: 'Transfer ke human agent',
          nodeType: 'handoff',
          handoffConfig: {
            departmentId: 'customer-support',
            message: 'Customer {{customer.name}} ({{session.customerNumber}}) membutuhkan bantuan',
            priority: 'normal',
          },
          nextNodes: [],
        },
        {
          code: 'customer_not_found',
          name: 'Customer Not Found',
          position: { x: 50, y: 1050 },
          description: 'Nomor customer tidak ditemukan',
          nodeType: 'message',
          bodyText: [
            {
              type: 'text',
              body: { text: 'Maaf, nomor customer tidak ditemukan. 😔\n\nPastikan Anda memasukkan nomor yang benar dengan format c-xxxxx.\n\nTerima kasih.' },
            },
          ],
          nextNodes: [{ condition: 'default', matchValue: '', targetNode: 'end_not_found' }],
        },
        {
          code: 'info_menu',
          name: 'Info Menu',
          position: { x: 350, y: 450 },
          description: 'Menu informasi produk',
          nodeType: 'message',
          bodyText: [
            {
              type: 'list',
              header: { type: 'text', text: 'Menu Informasi' },
              body: { text: 'Silahkan pilih informasi yang Anda butuhkan:' },
              footer: { text: 'Powered by CS Bot' },
              action: {
                button: 'Lihat Pilihan',
                sections: [
                  {
                    title: 'Kategori Informasi',
                    rows: [
                      { id: 'info_umroh', title: 'Info Umroh', description: 'Paket dan jadwal umroh' },
                      { id: 'info_hotel', title: 'Info Hotel', description: 'Rekomendasi hotel' },
                      { id: 'info_pesawat', title: 'Info Pesawat', description: 'Jadwal penerbangan' },
                    ],
                  },
                ],
              },
            },
          ],
          nextNodes: [{ condition: 'default', matchValue: '', targetNode: 'wait_info_choice' }],
        },
        {
          code: 'wait_info_choice',
          name: 'Wait Info Choice',
          position: { x: 350, y: 650 },
          description: 'Tunggu pilihan informasi',
          nodeType: 'wait_input',
          inputValidation: {
            retryCount: 3,
            saveAs: 'infoChoice',
             pattern: '^.*$',
             errorMessage: 'Input tidak valid',
          },
          nextNodes: [
            { condition: 'user_input', matchValue: 'info_umroh', targetNode: 'info_umroh' },
            { condition: 'user_input', matchValue: 'info_hotel', targetNode: 'info_hotel' },
            { condition: 'user_input', matchValue: 'info_pesawat', targetNode: 'info_pesawat' },
          ],
        },
        {
          code: 'info_umroh',
          name: 'Info Umroh',
          position: { x: 150, y: 850 },
          description: 'Informasi paket umroh',
          nodeType: 'message',
          bodyText: [
            {
              type: 'cta_url',
              header: { type: 'text', text: '🕋 PAKET UMROH 2025' },
              body: { text: '✨ Paket Hemat: Rp 25.000.000\n   - 9 Hari 7 Malam\n   - Hotel Bintang 3\n\n✨ Paket Regular: Rp 35.000.000\n   - 12 Hari 10 Malam\n   - Hotel Bintang 4\n\n✨ Paket VIP: Rp 55.000.000\n   - 12 Hari 10 Malam\n   - Hotel Bintang 5' },
              footer: { text: 'Hubungi kami untuk info lebih lanjut!' },
              action: {
                parameters: {
                  display_text: 'Lihat Detail Paket',
                  url: 'https://example.com/umroh',
                },
              },
            },
          ],
          nextNodes: [{ condition: 'default', matchValue: '', targetNode: 'end_info' }],
        },
        {
          code: 'info_hotel',
          name: 'Info Hotel',
          position: { x: 350, y: 850 },
          description: 'Informasi hotel',
          nodeType: 'message',
          bodyText: [
             {
               type: 'text',
               body: { text: '🏨 **REKOMENDASI HOTEL**\n\n🌟 **Makkah:**\n   - Hilton Suites (⭐⭐⭐⭐⭐) - 200m dari Masjidil Haram\n   - Pullman ZamZam (⭐⭐⭐⭐⭐) - 50m dari Masjidil Haram\n\n🌟 **Madinah:**\n   - Oberoi Hotel (⭐⭐⭐⭐⭐) - 100m dari Masjid Nabawi\n   - Dar Al Taqwa (⭐⭐⭐⭐) - 150m dari Masjid Nabawi\n\n📞 Reservasi hubungi CS kami!\nTerima kasih! 🙏' },
             },
          ],
          nextNodes: [{ condition: 'default', matchValue: '', targetNode: 'end_info' }],
        },
        {
          code: 'info_pesawat',
          name: 'Info Pesawat',
          position: { x: 550, y: 850 },
          description: 'Informasi pesawat',
          nodeType: 'message',
          bodyText: [
            {
               type: 'text',
               body: { text: '✈️ **JADWAL PENERBANGAN**\n\n🛫 **Jakarta - Jeddah:**\n   - Garuda Indonesia: Setiap hari\n   - Saudi Airlines: Sen, Rab, Jum\n   - Emirates (via Dubai): Setiap hari\n\n🛫 **Jakarta - Madinah:**\n   - Garuda Indonesia: Sel, Kam, Sab\n   - Saudi Airlines: Min, Rab\n\n💰 Harga mulai dari Rp 8.500.000 (PP)\n\n📞 Booking sekarang!\nTerima kasih! 🙏' },
            },
          ],
          nextNodes: [{ condition: 'default', matchValue: '', targetNode: 'end_info' }],
        },
        {
          code: 'end_success',
          name: 'End Success',
          position: { x: -500, y: 1650 },
          description: 'Akhir percakapan sukses',
          nodeType: 'end',
          bodyText: [
            { type: 'text', body: { text: 'Terima kasih telah menghubungi kami! Sampai jumpa kembali 👋' } },
          ],
          nextNodes: [],
        },
        {
          code: 'end_not_found',
          name: 'End Not Found',
          position: { x: 50, y: 1250 },
          description: 'Akhir percakapan - customer tidak ditemukan',
          nodeType: 'end',
          nextNodes: [],
        },
        {
          code: 'end_info',
          name: 'End Info',
          position: { x: 350, y: 1050 },
          description: 'Akhir percakapan setelah info',
          nodeType: 'end',
          bodyText: [
            { type: 'text', body: { text: 'Semoga informasi ini bermanfaat! 😊' } },
          ],
          nextNodes: [],
        },
        {
          code: 'end_fallback',
          name: 'End Fallback',
          position: { x: 700, y: 650 },
          description: 'Akhir percakapan karena retry limit',
          nodeType: 'end',
          bodyText: [
            { type: 'text', body: { text: 'Maaf, sesi percakapan berakhir. Silahkan coba lagi nanti. Terima kasih! 🙏' } },
          ],
          nextNodes: [],
        },
      ],
    },
  },
  {
    name: 'Kalista for Hospital',
    description: 'Template bot RS untuk pendaftaran pasien, jadwal dokter, dan info fasilitas.',
    icon: 'heart',
    data: {
      description: 'Bot layanan pasien dan informasi rumah sakit',
      sessionConfig: { timeoutMinutes: 30, maxIdleMinutes: 5, idleMessage: 'Halo? Kami masih di sini jika Anda butuh bantuan.' },
      fallbackConfig: { unknownInputMessage: 'Maaf, silakan pilih menu yang tersedia.', maxRetries: 3, fallbackNodeCode: 'end_fallback' },
      nodes: [
        {
          code: 'greeting',
          name: 'Greeting',
          position: { x: 100, y: 50 },
          description: 'Sapaan awal RS',
          nodeType: 'message',
          bodyText: [{
            type: 'button',
            body: { text: 'Selamat datang di RS Sehat Sentosa 🏥\nMelayani dengan Hati.\n\nAda yang bisa kami bantu?' },
            action: { buttons: [{ reply: { id: 'daftar_online', title: 'Pendaftaran Online' }, type: 'reply' }, { reply: { id: 'jadwal_dokter', title: 'Cek Jadwal Dokter' }, type: 'reply' }] },
          }],
          nextNodes: [{ condition: 'default', matchValue: '', targetNode: 'wait_menu' }],
        },
        {
          code: 'wait_menu',
          name: 'Wait Menu',
          position: { x: 100, y: 250 },
          description: 'Tunggu menu utama',
          nodeType: 'wait_input',
          inputValidation: { retryCount: 3, saveAs: 'menuChoice', pattern: '^.*$', errorMessage: 'Pilihan tidak valid' },
          nextNodes: [{ condition: 'user_input', matchValue: 'daftar_online', targetNode: 'ask_nik' }, { condition: 'user_input', matchValue: 'jadwal_dokter', targetNode: 'select_poli' }],
        },
        {
          code: 'ask_nik',
          name: 'Ask NIK',
          position: { x: -150, y: 450 },
          description: 'Minta NIK Pasien',
          nodeType: 'message',
          bodyText: [{ type: 'text', body: { text: 'Silakan masukkan NIK (Nomor Induk Kependudukan) Anda untuk verifikasi data pasien.' } }],
          nextNodes: [{ condition: 'default', matchValue: '', targetNode: 'wait_nik' }],
        },
        {
          code: 'wait_nik',
          name: 'Wait NIK',
          position: { x: -150, y: 650 },
          description: 'Validasi NIK',
          nodeType: 'wait_input',
          inputValidation: { pattern: '^[0-9]{16}$', errorMessage: 'NIK harus 16 digit angka.', retryCount: 3, saveAs: 'nik' },
          nextNodes: [{ condition: 'default', matchValue: '', targetNode: 'confirm_daftar' }],
        },
        {
          code: 'confirm_daftar',
          name: 'Confirm Registration',
          position: { x: -150, y: 850 },
          description: 'Konfirmasi pendaftaran',
          nodeType: 'message',
          bodyText: [{ type: 'button', body: { text: 'Terima kasih. Apakah Anda ingin mendaftar untuk:\n\n1. Poli Umum\n2. Poli Gigi' }, action: { buttons: [{ reply: { id: 'poli_umum', title: 'Poli Umum' }, type: 'reply' }, { reply: { id: 'poli_gigi', title: 'Poli Gigi' }, type: 'reply' }] } }],
          nextNodes: [{ condition: 'default', matchValue: '', targetNode: 'wait_poli_daftar' }],
        },
        {
            code: 'wait_poli_daftar',
            name: 'Wait Poli Daftar',
            position: { x: -150, y: 1050 },
            nodeType: 'wait_input',
            inputValidation: { retryCount: 3, saveAs: 'poliDaftarChoice', pattern: '^.*$', errorMessage: 'Invalid' },
            nextNodes: [
                { condition: 'user_input', matchValue: 'poli_umum', targetNode: 'success_daftar' },
                { condition: 'user_input', matchValue: 'poli_gigi', targetNode: 'success_daftar' },
            ],
        },
        {
          code: 'success_daftar',
          name: 'Registration Success',
          position: { x: -150, y: 1250 },
          description: 'Pendaftaran berhasil',
          nodeType: 'end',
          bodyText: [{ type: 'text', body: { text: 'Pendaftaran Berhasil! ✅\n\nSilakan datang 30 menit sebelum jadwal pemeriksaan. Tunjukkan pesan ini di loket pendaftaran.\n\nSemoga lekas sembuh! 🙏' } }],
          nextNodes: [],
        },
        {
          code: 'select_poli',
          name: 'Select Poli',
          position: { x: 350, y: 450 },
          description: 'Pilih poli untuk jadwal',
          nodeType: 'message',
          bodyText: [{ type: 'list', header: { type: 'text', text: 'Jadwal Dokter' }, body: { text: 'Pilih poliklinik yang ingin Anda cek:' }, footer: { text: 'Update Hari Ini' }, action: { button: 'Pilih Poli', sections: [{ title: 'Daftar Poli', rows: [{ id: 'j_umum', title: 'Poli Umum', description: 'dr. Andi, dr. Budi' }, { id: 'j_anak', title: 'Poli Anak', description: 'dr. Cici Sp.A' }, { id: 'j_gigi', title: 'Poli Gigi', description: 'drg. Dedi' }] }] } }],
          nextNodes: [{ condition: 'default', matchValue: '', targetNode: 'wait_poli_jadwal' }],
        },
        {
            code: 'wait_poli_jadwal',
            name: 'Wait Poli Jadwal',
             position: { x: 350, y: 650 },
             nodeType: 'wait_input',
             inputValidation: { retryCount: 3, saveAs: 'poliJadwalChoice', pattern: '^.*$', errorMessage: 'Invalid' },
             nextNodes: [
                 { condition: 'user_input', matchValue: 'j_umum', targetNode: 'show_jadwal' },
                 { condition: 'user_input', matchValue: 'j_anak', targetNode: 'show_jadwal' },
                 { condition: 'user_input', matchValue: 'j_gigi', targetNode: 'show_jadwal' },
             ],
        },
        {
          code: 'show_jadwal',
          name: 'Show Schedule',
          position: { x: 350, y: 850 },
          description: 'Tampilkan jadwal',
          nodeType: 'end',
          bodyText: [{ type: 'text', body: { text: '📅 Jadwal Praktek:\n\nSenin - Jumat: 08:00 - 15:00\nSabtu: 08:00 - 12:00\nMinggu: Libur\n\nUntuk info darurat hubungi UGD (021) 555-9999.' } }],
          nextNodes: [],
        },
      ],
    },
  }
]
