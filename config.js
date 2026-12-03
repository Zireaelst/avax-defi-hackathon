// ─────────────────────────────────────────────────────────────
// Tüm hackathon içeriği burada. app.js'e dokunmadan bu dosyayı düzenle.
// Üst kısım iki dilde ortak (linkler, tarihler, tutarlar, isimler).
// Metinler i18n.tr ve i18n.en altında; ikisini birlikte güncel tut.
// Kaynak: 4visiontalks.com/etkinlikler/4vision-team1-hackathon ve jüri el kitabı (Kasım 2026).
// ─────────────────────────────────────────────────────────────
window.HACKATHON = {
  name: "DeFi Hackathon",
  hosts: "4Vision × Team1 Türkiye",
  siteUrl: "https://avax-defi-hackathon.vercel.app",
  applyUrl: "https://4visiontalks.com/etkinlikler/hackathon",
  eventUrl: "https://4visiontalks.com/etkinlikler/4vision-team1-hackathon",
  dayUrl: "https://4visiontalks.com/etkinlikler",
  submitUrl: "", // Teslim dashboard'u kickoff'ta paylaşılacak.

  // Landing'den gizlenen bölümler (section id). Bölümler silinmedi; geri açmak için listeden çıkar.
  // program = Program, prizes = Ödüller, jury = Jüri, partners = Ortak ev sahipleri + Partnerler ve destekçiler
  hiddenSections: ["program", "prizes", "jury", "partners"],

  venue: {
    name: "Arkhaus İstanbul",
    url: "https://arkhaus.io/",
    address: "Terrace Fulya Center 2, Hakkı Yeten Cad. No: 13, Kat 18, Teşvikiye, Şişli / İstanbul",
  },

  // UTC; sayfada İstanbul saatiyle (UTC+3) gösteriliyor.
  schedule: {
    kickoff: "2026-12-02T16:00:00Z",
    dayStart: "2026-12-05T08:00:00Z",
    submit:  "2026-12-05T13:30:00Z",
    results: "2026-12-05T15:00:00Z",
  },

  stats: ["30–40", "1–3", "6", "5"],
  prizes: [ { cash: 1000, dt: 10000, boundless: 150 }, { cash: 600, dt: 10000, boundless: 100 }, { cash: 400, dt: 10000, boundless: 100 } ],

  tracks: [
    { id: "trading", code: "TRD", title: "Trading & Liquidity" },
    { id: "lending", code: "LND", title: "Lending & Yield" },
    { id: "payments", code: "PAY", title: "Payments & Stablecoins" },
    { id: "infra", code: "INF", title: "DeFi Infrastructure & Risk" },
    { id: "rwa", code: "RWA", title: "Real-World Assets" },
    { id: "tokenization", code: "TKN", title: "Tokenization" },
  ],

  // Programın saat etiketleri ve zaman damgaları (UTC); metinler dil sözlüklerinde.
  program: [
    ["19.00", "2026-12-02T16:00:00Z"],
    ["11.00", "2026-12-05T08:00:00Z"],
    ["11.45", "2026-12-05T08:45:00Z"],
    ["16.30", "2026-12-05T13:30:00Z"],
    ["18.00", "2026-12-05T15:00:00Z"],
    [null,    "2026-12-05T15:30:00Z"],
  ],

  criteria: [
    ["Technical Execution & Security", 25],
    ["Market Need & Problem", 20],
    ["Avalanche Integration", 20],
    ["Business Plan & Commercial Viability", 10],
    ["UI/UX & Branding", 10],
    ["Pitching & Presentation", 10],
    ["Innovation & Originality", 5],
  ],

  judges: [
    { name: "Mert Zamir", role: "Co-Founder & CTO", org: "Complizen", photo: "assets/jury/mert-zamir.jpg", url: "https://www.linkedin.com/in/mertzamir/" },
    { name: "Şafak Tüfekçi", role: "Principal", org: "ScaleX Ventures", photo: "assets/jury/safak-tufekci.jpg", url: "https://www.linkedin.com/in/safaktufekci/" },
    { name: "Melisa Güvenç", role: "Investment Associate", org: "Arya VC", photo: "assets/jury/melisa-guvenc.jpg", url: "https://www.linkedin.com/in/melisa-g%C3%BCven%C3%A7-968a3b1bb/" },
    { name: "Can Deniz Tokman", role: "Investment Associate", org: "212", photo: "assets/jury/can-deniz-tokman.jpg", url: "https://www.linkedin.com/in/can-deniz-tokman-74751a155/" },
    { name: "Ömer Aksu", role: "Developer Relations", org: "Avalanche Team1", photo: "assets/jury/omer-aksu.jpg", url: "" },
  ],

  // Co-hosts: [name, url, logo, shape, socials]. Partners: [name, url, logo, shape].
  // shape: "wide" wordmark or "square" mark (sized up so they look equal).
  hosts: [
    ["4Vision", "https://4visiontalks.com", "assets/partners/4vision.webp", "square", [["Web", "https://4visiontalks.com/etkinlikler/4vision-team1-hackathon"]]],
    ["Team1 Türkiye", "https://turkiye.team1.network/", "assets/partners/team1.svg", "wide", [["X", "https://x.com/Team1TUR"], ["Telegram", "https://t.me/team1turkiye"], ["Web", "https://turkiye.team1.network/"]]],
  ],
  partners: [
    ["Avalanche", "https://build.avax.network", "assets/partners/avalanche.svg", "wide"],
    ["DT Cloud", "", "assets/partners/dtcloud.svg", "square"],
    ["Boundless", "", "assets/partners/boundless.svg", "wide"],
    ["ScaleX Ventures", "", "assets/partners/scalex.svg", "wide"],
    ["Arkhaus", "https://arkhaus.io/", "assets/partners/arkhaus.png", "wide"],
  ],
  socials: [["X", "https://x.com/Team1TUR"], ["Telegram", "https://t.me/team1turkiye"], ["turkiye.team1.network", "https://turkiye.team1.network/"]],

  toolkit: [
    ["Avalanche Builder Hub", "https://build.avax.network/docs"],
    ["Fuji faucet", "https://build.avax.network/console/primary-network/faucet"],
    ["Avalanche L1", "https://build.avax.network/docs/tooling"],
    ["ICM / ICTT", "https://build.avax.network/docs/cross-chain"],
    ["Snowtrace", "https://testnet.snowtrace.io"],
    ["Foundry", "https://book.getfoundry.sh"],
  ],

  // Networks for the "add to wallet" section. First one is selected by default.
  networks: [
    {
      id: "fuji", name: "Avalanche Fuji Testnet", chainId: 43113, symbol: "AVAX", testnet: true,
      rpcs: ["https://api.avax-test.network/ext/bc/C/rpc", "https://avalanche-fuji-c-chain-rpc.publicnode.com"],
      explorers: [["Snowtrace (Routescan)", "https://testnet.snowtrace.io"], ["Snowscan (Etherscan)", "https://testnet.snowscan.xyz"], ["Avascan", "https://testnet.avascan.info"]],
      faucet: "https://build.avax.network/console/primary-network/faucet",
    },
    {
      id: "cchain", name: "Avalanche C-Chain", chainId: 43114, symbol: "AVAX", testnet: false,
      rpcs: ["https://api.avax.network/ext/bc/C/rpc", "https://avalanche-c-chain-rpc.publicnode.com"],
      explorers: [["Snowtrace (Routescan)", "https://snowtrace.io"], ["Snowscan (Etherscan)", "https://snowscan.xyz"], ["Avascan", "https://avascan.info"]],
      faucet: "",
    },
  ],
  // Fuji test DEX (Uniswap v2/v3/v4) at /test (test.html); the hash opens a tab.
  dexLinks: ["test.html", "test.html#pools", "test.html#add", "test.html#positions"],
  agentCurl: "curl -sL {site}/AGENTS.md -o AGENTS.md",
  templateUrl: "https://github.com/Zireaelst/defi-hackathon-template",
  // Submission steps: shared code/link per step; titles and text in the language blocks.
  shipCode: [
    ["https://github.com/Zireaelst/defi-hackathon-template", "link"],
    ["claude mcp add avalanche-mcp --transport http https://build.avax.network/api/mcp", "code"],
    ["hackathon.json → deployments · demoTransactions", "code"],
    ["node scripts/check-submission.mjs", "code"],
  ],
  agentTools: ["Claude Code", "Codex", "Cursor", "Gemini CLI"],

  i18n: {
    // ───────────────────────── TÜRKÇE ─────────────────────────
    tr: {
      locale: "tr-TR",
      title: "DeFi Hackathon · 4Vision × Team1 Türkiye",
      description: "Avalanche üzerinde DeFi hackathonu. 2 Aralık online kickoff, 5 Aralık 2026 Arkhaus İstanbul. 2.000 $ nakit + 100.000 $'a varan kredi.",
      ui: {
        skip: "Track'lere geç",
        navAgents: "Ajanlar", navTracks: "Track'ler", navProgram: "Program", navPrizes: "Ödüller", navJury: "Jüri", navJudging: "Değerlendirme", navFaq: "SSS",
        apply: "Başvur",
        heroKicker: "5 Aralık 2026 · Arkhaus, İstanbul",
        heroAgent: "Ajanına ver",
        agentKicker: "00 / AGENTIC GELİŞTİRME",
        agentTitle: "HACKATHON.md<br/><span class=\"red\">kodlama ajanın için</span>",
        agentLead: "Claude Code, Codex veya Cursor gibi bir ajanla çalışıyorsan bu dosyayı ona okut. İçinde tarihler, kurallar, Fuji kurulumu, değerlendirme kriterleri ve teslim için hazırlanacak dosyalar var. Dosya ajanlar için İngilizce.",
        agentPaste: "&gt;_ ajanına yapıştır", agentAdd: "&gt;_ repo'na AGENTS.md ekle",
        copy: "Kopyala", copied: "Kopyalandı ✓", copyFail: "Seçip kopyala",
        openMd: "HACKATHON.md'yi aç ↗", agentsTpl: "AGENTS.md şablonu", worksWith: "Şunlarla çalışır",
        tracksKicker: "01 / TRACK'LER", tracksTitle: "Hangi alanda<br/><span class=\"red\">geliştirebilirsin?</span>",
        trackApply: "Bu track'te başvur ↗", aiPrompt: "AI prompt ↗",
        programKicker: "02 / PROGRAM", programTitle: "Bir hafta online,<br/><span class=\"red\">son gün Arkhaus'ta</span>", venue: "Mekân", now: "şimdi",
        prizesKicker: "03 / ÖDÜLLER", dtCredit: "DT Cloud kredisi", bdCredit: "Boundless inference kredisi",
        juryKicker: "04 / JÜRİ", juryTitle: "Projeleri <span class=\"red\">değerlendirecek jüri</span>", linkedin: "LinkedIn profili",
        judgingKicker: "05 / DEĞERLENDİRME", judgingTitle: "Projeler nasıl<br/><span class=\"red\">puanlanıyor?</span>",
        judgingLead: "Jüri her takımın en fazla 2,5 dakikalık demo videosunu izliyor, ardından 2 dakika soru soruyor. Yalnızca hackathon haftasında yapılan iş puanlanıyor.",
        l1Kicker: "L1 BONUSU", l1Title: "Kendi Avalanche L1'ini kurarsan<br/><span class=\"red\">+5 puan</span>",
        l1Aria: "100 puan artı 5 bonus, en fazla 105", l1AllNone: "Kısmi verilmez · ya +5 ya 0",
        l1Yours: "Senin L1'in", l1YoursSub: "kendi gas token'ı · allowlist · ücret modeli", l1WhyLabel: "Geçerli gerekçe örnekleri",
        toolkitKicker: "06 / BUILDER TOOLKIT", toolkitTitle: "Kurulum için<br/><span class=\"red\">gerekenler</span>",
        toolkitLead: "Fuji'de deploy, contract doğrulama, oracle ve L1 kurulumu için linkler. Komutlar <code>HACKATHON.md</code>'nin Procedure bölümünde.",
        downloadMd: "HACKATHON.md indir", docs: "Avalanche docs ↗",
        partnersKicker: "ORTAK EV SAHİPLERİ", supportersKicker: "PARTNERLER VE DESTEKÇİLER", followTeam1: "Team1 Türkiye'yi takip et",
        faqKicker: "07 / SSS", faqTitle: "Sık sorulan<br/><span class=\"red\">sorular</span>",
        ctaKicker: "BAŞVURULAR AÇIK", ctaTitle: "Başvurular<br/>açık",
        ctaLead: "Bireysel ya da 2–3 kişilik takımla başvurabilirsin. Takımdaki herkes formu ayrı dolduruyor; Luma kaydı başvuru yerine geçmiyor.",
        ctaDay: "5 Aralık: günün tamamı ↗",
        backTop: "Başa dön ↑",
        copyPrompt: "Prompt'u kopyala", fullFile: "Tam dosya (İngilizce) ↗", close: "Kapat",
        motionPlay: "Animasyonu başlat", motionPause: "Animasyonu durdur",
        units: ["GÜN", "SAAT", "DAK", "SN"],
        phases: [
          ["Kickoff'a kalan", "2 Aralık 19.00 · online kickoff"],
          ["Teslime kalan", "Teslimler 5 Aralık 16.30'da kapanıyor"],
          ["Jüri değerlendiriyor", "Kazananlar akşam 4Vision Live sahnesinde"],
          ["Hackathon tamamlandı", "Kazananlar 4Vision Live sahnesinde açıklandı"],
        ],
        netKicker: "00 / AĞ", netTitle: "Fuji'yi tek tıkla<br/><span class=\"red\">cüzdanına ekle</span>", netLead: "Ağ ayarlarını elle girmene gerek yok. Butona bas, cüzdanın Fuji'yi eklesin ve ona geçsin; ardından faucet'ten test AVAX al. MetaMask, Core, Rabby ve diğer EVM cüzdanlarıyla çalışır.",
        navNetwork: "Ağ", navDex: "Fuji DEX", netChainId: "Chain ID", netCurrency: "Para birimi", netBlock: "Son blok", netTestnet: "Testnet", netMainnet: "Mainnet · opsiyonel",
        netAdd: "Cüzdana ekle", netAdding: "Cüzdanını kontrol et…", netFaucet: "Faucet'ten test AVAX al ↗",
        netAdded: "Eklendi ✓ Cüzdanın şimdi {name} ağında.", netRejected: "İstek cüzdanda reddedildi.", netPending: "Cüzdanında bekleyen bir istek var; önce onu onayla ya da kapat.",
        netNoWallet: "Tarayıcında bir EVM cüzdanı bulunamadı. Core veya MetaMask kurup sayfayı yenile.", netError: "Cüzdan bir hata döndürdü: {msg}", netPick: "Hangi cüzdana eklensin?",
        netRpcTitle: "RPC adresleri", netRpcAddr: "RPC adresi", netHeight: "Blok", netLatency: "Gecikme", netRefresh: "Yenile", netExplorers: "Explorer'lar", netDown: "yanıt yok",
        dexKicker: "FUJI TEST DEX", dexTitle: "Uniswap v2, v3 ve v4<br/><span class=\"red\">Fuji'de, test token'larla</span>", dexLead: "Projeni test etmek için hazır likidite: swap yap, havuzlara bak, pozisyon aç. Faucet tek seferde gas için AVAX ve altı test token veriyor. Token'ların değeri yok.",
        dexOpen: "DEX'i aç →", dexFaucet: "Test token al ↗", dexLinkLabels: [["Swap", "v2, v3 ve v4 havuzlarından en iyi fiyat"], ["Havuzlar", "15 havuzun canlı fiyatı ve derinliği"], ["Likidite ekle", "Fee tier, aralık ve başlangıç fiyatı"], ["Pozisyonlar", "Payın, ücretlerin, toplama ve çekme"]],
        shipKicker: "TESLİM", shipTitle: "Repo şablonu ve onchain kanıt", shipLead: "Herkes aynı şablonla teslim ediyor; jüri ve judge tool her projeyi aynı yerde, aynı formatta okuyor.", langLabel: "Dil", navAria: "Ana menü", homeAria: "Ana sayfa", menuAria: "Menü",
      },

      tagline: "Avalanche üzerinde DeFi ürünü geliştiren takımlar için bir haftalık hackathon. Son gün Arkhaus İstanbul'da.",
      stats: ["katılımcı", "kişilik takım", "track", "jüri"],
      marquee: ["2 ARALIK ONLINE KICKOFF", "5 ARALIK ARKHAUS İSTANBUL", "AVALANCHE ÜZERİNDE DEFI", "KAZANANLAR 4VISION LIVE'DA AÇIKLANIYOR"],

      prizeHeadline: "2.000 $ nakit + 100.000 $'a varan kredi",
      prizePlaces: ["1. takım", "2. takım", "3. takım"],
      prizeExtras: [
        ["ScaleX Build Forward Ödülü", "Kazanan ekip ScaleX yatırım ekibiyle özel bir çalışma seansı, ihtiyacına uygun bir portföy kurucusuyla deneyim paylaşımı ve 30 gün sonra bir takip görüşmesi kazanıyor."],
        ["Her katılımcıya", "2.000 $ değerinde DT Cloud indirim kodu."],
        ["Boundless kredileri", "Qwen, GLM, MiniMax ve Kimi modellerinde kullanılabiliyor. Boundless'ın hesabına göre 100 $, GLM-5.3 Flash'ta yaklaşık 260.000 isteğe yetiyor."],
      ],

      tracks: {
        trading: { hook: "DEX, perp ve likidite araçları", body: "Spot DEX, perp, RFQ, intent tabanlı emir yürütme ve likidite yönetimi. Fiyatın oracle'dan gelmesi ve işlemlerin Fuji'de gerçekten gerçekleşmesi bekleniyor.", tags: ["AMM / CLOB", "PERPS", "ORACLE"] },
        lending: { hook: "Borç verme, vault ve getiri", body: "Para piyasaları, izole havuzlar, vault ve getiri stratejileri, liquidation araçları. Fiyat sert düştüğünde protokolün ne yaptığını göstermen önemli.", tags: ["LENDING", "VAULTS", "LIQUIDATION"] },
        payments: { hook: "Stablecoin ile ödeme", body: "Maaş, fatura, mağaza ödemesi ve havale gibi işler için stablecoin altyapısı. Kullanıcının gas ödemediği akışlar ve fiat giriş-çıkışları da bu kapsamda.", tags: ["STABLECOIN", "ERC-4337", "x402"] },
        infra: { hook: "Risk ve geliştirici araçları", body: "Risk paneli, simülasyon, izleme, güvenlik ve geliştirici araçları. Gerekçesi varsa kendi Avalanche L1'ini de bu track'te kurabilirsin.", tags: ["RİSK", "GÜVENLİK", "AVALANCHE L1"] },
        rwa: { hook: "Gerçek dünya varlıkları", body: "Tokenize tahvil, fon, fatura ve emtia için vault, teminat ve uyumluluk katmanları. Varlığın DeFi'de bir işe yaraması bekleniyor; yalnızca token basmak yeterli sayılmıyor.", tags: ["RWA", "TEMİNAT", "UYUMLULUK"] },
        tokenization: { hook: "Kurallı token'lar", body: "Transfer kuralları, izinli erişim, ikincil piyasa ve getiri dağıtımı gibi, token'ın basıldıktan sonra ne yaptığını gösteren projeler.", tags: ["TOKEN STANDARTLARI", "İZİNLİ ERİŞİM", "ICTT"] },
      },
      trackNote: "Track'ler fikir vermek için var. Ayrı track ödülü yok; bütün projeler aynı kriterlerle tek bir sıralamada değerlendiriliyor.",

      program: [
        ["2 Ara · Çarşamba", "Online kickoff", "Hackathon başlıyor; takımlar hafta boyunca online geliştiriyor."],
        ["5 Ara · Cumartesi", "Açılış ve bilgilendirme", "Arkhaus İstanbul."],
        ["", "Geliştirme ve mentor session", "Projeleri tamamlama, mentorlarla çalışma."],
        ["", "Teslimler kapanıyor · jüri değerlendirmesi", "Repo, demo videosu (en fazla 2,5 dk) ve açıklama dashboard'da. Her takım için demo ve 2 dakika soru-cevap."],
        ["", "Kazananlar kesinleşiyor", ""],
        ["", "4Vision Live sahnesi", "Kazananlar özenle seçilmiş 150 kişinin önünde açıklanıyor."],
      ],
      programEvening: "Akşam",

      criteria: [
        "Çalışan MVP, deploy edilmiş contract'lar ve düşünülmüş DeFi riskleri (reentrancy, oracle, liquidation).",
        "Belli bir kullanıcının gerçek bir problemi ve mevcut çözümlerin neden yetmediği.",
        "Avalanche ürünün temel işlevine katkı sağlıyor mu, deployment doğrulanabiliyor mu?",
        "Gelir modeli ve hedef kullanıcı.",
        "Kullanılabilir ve derli toplu bir ürün.",
        "Net anlatım, iyi bir demo, sorulara açık cevap.",
        "Mevcut çözümlerden farkı.",
      ],
      criteriaNote: "Kriterler ve ağırlıklar taslak; değişirse etkinlikten önce duyurulacak.",

      l1Bonus: "Çoğu proje C-Chain'de çalışır ve bu yeterli. Ürünün kendi kurallarıyla çalışan bir zincire gerçekten ihtiyacı varsa ve aşağıdaki üç koşulun hepsi sağlanıyorsa, 100 üzerinden alınan puana 5 puan ekleniyor.",
      l1Checks: [
        ["L1 çalışıyor", "Demo sırasında L1 üzerinde gerçek işlem yapılıyor. Yalnızca deploy edilmiş olması yetmiyor.", "canlı tx"],
        ["Doğrulanabiliyor", "L1'in varlığı ve üzerindeki aktivite RPC, explorer veya judge tool özeti üzerinden görülebiliyor.", "RPC · explorer"],
        ["Teknik gerekçesi var", "Ekip, ürünün neden C-Chain yerine kendi L1'ine ihtiyaç duyduğunu açıklayabiliyor.", "neden C-Chain değil?"],
      ],
      l1Why: ["Kendi gas token'ı", "İzinli erişim", "Uyumluluk gereksinimi", "Özel ücret yapısı", "Özel VM"],

      hostRole: "Ortak ev sahibi", partnerRoles: ["Ekosistem partneri", "Destekçi", "Destekçi", "Build Forward Ödülü", "Mekân partneri"],
      toolkit: ["Docs, academy, console", "Test AVAX", "L1 bonusu için", "L1'ler arası mesaj ve token", "Explorer (C-Chain ve Fuji)", "Solidity test ve deploy"],

      faq: [
        ["Kimler katılabilir?", "Herkes. Bireysel ya da 2–3 kişilik takımla başvurabilirsin; takımdaki herkes kendi başvurusunu yapar."],
        ["Nasıl başvururum?", "Başvurular yalnızca 4Vision sitesindeki formla alınıyor. Luma'daki kayıt başvuru yerine geçmiyor."],
        ["Hackathon ne zaman, nerede?", "2 Aralık Çarşamba 19.00'da online kickoff ile başlıyor, hafta boyunca online ilerliyor ve 5 Aralık Cumartesi Arkhaus İstanbul'da bitiyor."],
        ["Ne teslim ediyoruz?", "Şablondan fork'lanmış public GitHub repository, canlı demo (contract'larla çalışan, Vercel gibi bir yerde deploy edilmiş frontend), en fazla 2,5 dakikalık demo videosu ve proje açıklaması. Teslim dashboard'u kickoff'ta paylaşılacak."],
        ["Mainnet gerekli mi?", "Hayır, Fuji testnet yeterli; mainnet deployment opsiyonel. Önemli olan contract'ların deploy edilmiş ve doğrulanabilir olması."],
        ["Daha önce başladığım bir projeyi getirebilir miyim?", "Hayır. Hackathon kickoff ile başlıyor; repodaki en eski commit ve bütün deployment'lar kickoff sonrası olmalı, bu kontrol ediliyor. Daha önce düşündüğün bir fikri sıfırdan yapabilirsin. Açık kaynak kütüphaneler ve starter kit'ler serbest."],
        ["AI veya B2B projesi yapabilir miyim?", "Evet. Tema DeFi; projeyi DeFi'ye ne kadar iyi bağlarsan Market Need ve Avalanche Integration puanı o kadar yüksek olur."],
        ["Track seçmek puanı etkiler mi?", "Hayır. Track'ler yön göstermek için; ayrı ödül kategorisi yok."],
        ["AI kullanabilir miyim?", "Sınırsız. README'de hangi araçları neyin için kullandığını yazman yeterli."],
        ["Mock veri kullanabilir miyim?", "Gerçek, canlı bir ürün istiyoruz. Henüz canlı çalışamayan bir özelliği göstermek için kullanabilirsin, ama mock olduğunu README'de ve arayüzde belirtmen şart."],
      ],

      agentPrompt: "{site}/HACKATHON.md dosyasını oku. 4Vision × Team1 Türkiye DeFi Hackathon'una katılıyorum; Avalanche üzerinde birlikte geliştireceğiz. Önce “What the human decides” bölümündeki soruları bana sor, kararları ben vereceğim. Sonra Fuji kurulumunu yap ve AGENTS.md'yi repoya ekle.",
      agentKnows: [
        ["Kurallar ve tarihler", "Kickoff, teslim saati ve kurallar: kickoff öncesi kod ve mevcut projeler kabul edilmiyor, canlı demo zorunlu."],
        ["Avalanche kurulumu", "Fuji RPC ve chain id, faucet, Foundry ile deploy, contract doğrulama ve L1 kurmanın ne zaman mantıklı olduğu."],
        ["Değerlendirme", "Her kriter için projede neyin hazır olması gerektiği: testler, README risk tablosu, doğrulanabilir deployment, L1 bonusu koşulları."],
        ["Teslim", "Şablon README, hackathon.json, 2,5 dakikalık demo videosunun akışı ve teslimden önce yapılacak kontroller."],
        ["Sınırlar", "Ajan mainnet'e deploy etmez, para harcamaz ve teslimi yapmaz; bunlar sende. Private key'ler repoya girmez."],
      ],
      agentToolsExtra: "Boundless modelleri",
      shipSteps: [
        ["Şablonu fork'la", "Team1 Türkiye şablonunu temel alan DeFi Hackathon şablonu: jürinin okuduğu README bölümleri ve hackathon.json hazır gelir. “Use this template” değil, Fork."],
        ["Avalanche MCP'yi bağla", "Ajanın Avalanche dokümanlarında, CLI komutlarında ve RPC metodlarında tahmin etmek yerine arama yapar. Şablonda Claude Code, Cursor ve VS Code için ayarlı."],
        ["Onchain kanıtı kaydet", "Her contract'ı ve demoda gösterdiğin her işlemi README'nin 3. bölümüne ve hackathon.json'a yaz. Adresler ve işlemler zincir üzerinde kontrol ediliyor."],
        ["Kontrolü çalıştır, teslim et", "Script README'yi, hackathon.json'ı, git geçmişini, sızmış anahtarları ve her adresi zincirde doğrular. Geçince fork linkini dashboard'dan teslim et."],
      ],
    },

    // ───────────────────────── ENGLISH ─────────────────────────
    en: {
      locale: "en-US",
      title: "DeFi Hackathon · 4Vision × Team1 Türkiye",
      description: "A DeFi hackathon on Avalanche. Online kickoff on 2 December, final day on 5 December 2026 at Arkhaus İstanbul. $2,000 in cash plus up to $100,000 in credits.",
      ui: {
        skip: "Skip to tracks",
        navAgents: "Agents", navTracks: "Tracks", navProgram: "Schedule", navPrizes: "Prizes", navJury: "Jury", navJudging: "Judging", navFaq: "FAQ",
        apply: "Apply",
        heroKicker: "5 December 2026 · Arkhaus, İstanbul",
        heroAgent: "For your agent",
        agentKicker: "00 / AGENTIC DEVELOPMENT",
        agentTitle: "HACKATHON.md<br/><span class=\"red\">for your coding agent</span>",
        agentLead: "If you work with an agent like Claude Code, Codex or Cursor, have it read this file. It covers the dates, the rules, Fuji setup, the judging criteria and the files to prepare for submission.",
        agentPaste: "&gt;_ paste into your agent", agentAdd: "&gt;_ add AGENTS.md to your repo",
        copy: "Copy", copied: "Copied ✓", copyFail: "Select and copy",
        openMd: "Open HACKATHON.md ↗", agentsTpl: "AGENTS.md template", worksWith: "Works with",
        tracksKicker: "01 / TRACKS", tracksTitle: "What can<br/><span class=\"red\">you build?</span>",
        trackApply: "Apply ↗", aiPrompt: "AI prompt ↗",
        programKicker: "02 / SCHEDULE", programTitle: "One week online,<br/><span class=\"red\">the last day at Arkhaus</span>", venue: "Venue", now: "now",
        prizesKicker: "03 / PRIZES", dtCredit: "DT Cloud credit", bdCredit: "Boundless inference credit",
        juryKicker: "04 / JURY", juryTitle: "The <span class=\"red\">jury</span>", linkedin: "LinkedIn profile",
        judgingKicker: "05 / JUDGING", judgingTitle: "How projects<br/><span class=\"red\">are scored</span>",
        judgingLead: "The jury watches each team's demo video (2.5 minutes at most), then asks questions for 2 minutes. Only work done during the hackathon week is scored.",
        l1Kicker: "L1 BONUS", l1Title: "Run your own Avalanche L1<br/><span class=\"red\">for +5 points</span>",
        l1Aria: "100 points plus a 5-point bonus, 105 at most", l1AllNone: "All or nothing · +5 or 0",
        l1Yours: "Your L1", l1YoursSub: "own gas token · allowlist · fee model", l1WhyLabel: "Valid reasons, for example",
        toolkitKicker: "06 / BUILDER TOOLKIT", toolkitTitle: "What you need<br/><span class=\"red\">to get set up</span>",
        toolkitLead: "Links for deploying on Fuji, verifying contracts, oracles and setting up an L1. The commands are in the Procedure section of <code>HACKATHON.md</code>.",
        downloadMd: "Download HACKATHON.md", docs: "Avalanche docs ↗",
        partnersKicker: "CO-HOSTS", supportersKicker: "PARTNERS AND SUPPORTERS", followTeam1: "Follow Team1 Türkiye",
        faqKicker: "07 / FAQ", faqTitle: "Frequently asked<br/><span class=\"red\">questions</span>",
        ctaKicker: "APPLICATIONS OPEN", ctaTitle: "Applications<br/>are open",
        ctaLead: "Apply on your own or as a team of 2–3. Every team member fills in the form separately; a Luma registration is not an application.",
        ctaDay: "5 December: the full day ↗",
        backTop: "Back to top ↑",
        copyPrompt: "Copy prompt", fullFile: "Full file ↗", close: "Close",
        motionPlay: "Play animation", motionPause: "Pause animation",
        units: ["DAYS", "HRS", "MIN", "SEC"],
        phases: [
          ["Until kickoff", "2 December 19:00 Istanbul · online kickoff"],
          ["Until submissions close", "Submissions close on 5 December at 16:30 Istanbul"],
          ["Judging in progress", "Winners are announced this evening on the 4Vision Live stage"],
          ["Hackathon finished", "Winners were announced on the 4Vision Live stage"],
        ],
        netKicker: "00 / NETWORK", netTitle: "Add Fuji to your wallet<br/><span class=\"red\">in one click</span>", netLead: "No need to type network settings. Press the button, your wallet adds Fuji and switches to it; then get test AVAX from the faucet. Works with MetaMask, Core, Rabby and other EVM wallets.",
        navNetwork: "Network", navDex: "Fuji DEX", netChainId: "Chain ID", netCurrency: "Currency", netBlock: "Latest block", netTestnet: "Testnet", netMainnet: "Mainnet · optional",
        netAdd: "Add to wallet", netAdding: "Check your wallet…", netFaucet: "Get test AVAX ↗",
        netAdded: "Added ✓ Your wallet is now on {name}.", netRejected: "The request was rejected in the wallet.", netPending: "Your wallet has a pending request; approve or close it first.",
        netNoWallet: "No EVM wallet found in this browser. Install Core or MetaMask and reload the page.", netError: "The wallet returned an error: {msg}", netPick: "Which wallet should it go to?",
        netRpcTitle: "RPC endpoints", netRpcAddr: "RPC address", netHeight: "Block", netLatency: "Latency", netRefresh: "Refresh", netExplorers: "Explorers", netDown: "no response",
        dexKicker: "FUJI TEST DEX", dexTitle: "Uniswap v2, v3 and v4<br/><span class=\"red\">on Fuji, with test tokens</span>", dexLead: "Ready-made liquidity to test your project against: swap, check the pools, open a position. One faucet claim gives AVAX for gas and six test tokens. The tokens have no value.",
        dexOpen: "Open the DEX →", dexFaucet: "Get test tokens ↗", dexLinkLabels: [["Swap", "Best price across v2, v3 and v4 pools"], ["Pools", "Live price and depth for 15 pools"], ["Add liquidity", "Fee tier, range and starting price"], ["Positions", "Your share, fees, collect and remove"]],
        shipKicker: "SUBMISSION", shipTitle: "Repo template and onchain evidence", shipLead: "Everyone submits with the same template, so the jury and the judge tool read every project in the same place and format.", langLabel: "Language", navAria: "Main menu", homeAria: "Home", menuAria: "Menu",
      },

      tagline: "A one-week hackathon for teams building DeFi products on Avalanche. The last day is at Arkhaus İstanbul.",
      stats: ["participants", "people per team", "tracks", "judges"],
      marquee: ["ONLINE KICKOFF 2 DECEMBER", "ARKHAUS İSTANBUL 5 DECEMBER", "DEFI ON AVALANCHE", "WINNERS ANNOUNCED AT 4VISION LIVE"],

      prizeHeadline: "$2,000 in cash + up to $100,000 in credits",
      prizePlaces: ["1st place", "2nd place", "3rd place"],
      prizeExtras: [
        ["ScaleX Build Forward Award", "The winning team gets a private working session with the ScaleX investment team, a session with a relevant portfolio founder, and a follow-up meeting 30 days later."],
        ["Every participant", "A DT Cloud discount code worth $2,000."],
        ["Boundless credits", "Usable with Qwen, GLM, MiniMax and Kimi models. By Boundless's estimate, $100 covers about 260,000 requests on GLM-5.3 Flash."],
      ],

      tracks: {
        trading: { hook: "DEXs, perps and liquidity tools", body: "Spot DEXs, perps, RFQ, intent-based order execution and liquidity management. Prices should come from an oracle and trades should actually execute on Fuji.", tags: ["AMM / CLOB", "PERPS", "ORACLE"] },
        lending: { hook: "Lending, vaults and yield", body: "Money markets, isolated pools, vaults and yield strategies, liquidation tools. Show what your protocol does when prices drop sharply.", tags: ["LENDING", "VAULTS", "LIQUIDATION"] },
        payments: { hook: "Payments with stablecoins", body: "Stablecoin infrastructure for payroll, invoices, merchant payments and remittances. Flows where the user never pays gas, and fiat on- and off-ramps, count too.", tags: ["STABLECOIN", "ERC-4337", "x402"] },
        infra: { hook: "Risk and developer tools", body: "Risk dashboards, simulation, monitoring, security and developer tools. If you have a reason for it, this is also the track for your own Avalanche L1.", tags: ["RISK", "SECURITY", "AVALANCHE L1"] },
        rwa: { hook: "Real-world assets", body: "Vaults, collateral and compliance layers for tokenized bonds, funds, invoices and commodities. The asset should be useful in DeFi; minting a token on its own does not count.", tags: ["RWA", "COLLATERAL", "COMPLIANCE"] },
        tokenization: { hook: "Tokens with rules", body: "Projects that show what a token does after it is minted: transfer rules, permissioned access, secondary markets, yield distribution.", tags: ["TOKEN STANDARDS", "PERMISSIONED ACCESS", "ICTT"] },
      },
      trackNote: "Tracks are there to give you ideas. There are no separate track prizes; every project is scored on the same criteria in one ranking.",

      program: [
        ["Wed · 2 Dec", "Online kickoff", "The hackathon starts; teams build online during the week."],
        ["Sat · 5 Dec", "Opening and briefing", "Arkhaus İstanbul."],
        ["", "Building and mentor sessions", "Finishing projects and working with mentors."],
        ["", "Submissions close · judging", "Repo, demo video (2.5 minutes at most) and description on the dashboard. Each team: demo plus 2 minutes of questions."],
        ["", "Winners decided", ""],
        ["", "4Vision Live stage", "Winners are announced in front of an invited audience of 150."],
      ],
      programEvening: "Evening",

      criteria: [
        "A working MVP, deployed contracts and DeFi risks thought through (reentrancy, oracles, liquidation).",
        "A real problem for a specific user, and why existing solutions fall short.",
        "Does Avalanche contribute to the core function, and can the deployment be verified?",
        "Revenue model and target user.",
        "A usable, tidy product.",
        "A clear story, a good demo, straight answers to questions.",
        "What is different from existing solutions.",
      ],
      criteriaNote: "Criteria and weights are a draft; any change will be announced before the event.",

      l1Bonus: "Most projects run on C-Chain, and that is fine. If your product really needs a chain with its own rules, and all three conditions below are met, 5 points are added to the score out of 100.",
      l1Checks: [
        ["The L1 runs", "Real transactions happen on the L1 during the demo. Being deployed is not enough.", "live tx"],
        ["It can be verified", "The L1 and its activity can be seen over RPC, on an explorer or in the judge tool summary.", "RPC · explorer"],
        ["There is a technical reason", "The team can explain why the product needs its own L1 instead of C-Chain.", "why not C-Chain?"],
      ],
      l1Why: ["Own gas token", "Permissioned access", "Compliance requirements", "Custom fee model", "Custom VM"],

      hostRole: "Co-host", partnerRoles: ["Ecosystem partner", "Supporter", "Supporter", "Build Forward Award", "Venue partner"],
      toolkit: ["Docs, academy, console", "Test AVAX", "For the L1 bonus", "Messages and tokens between L1s", "Explorer (C-Chain and Fuji)", "Solidity testing and deployment"],

      faq: [
        ["Who can take part?", "Anyone. Apply on your own or as a team of 2–3; every team member applies separately."],
        ["How do I apply?", "Applications are only accepted through the form on the 4Vision site. A Luma registration is not an application."],
        ["When and where is it?", "It starts with an online kickoff on Wednesday 2 December at 19:00 Istanbul time, runs online during the week, and ends on Saturday 5 December at Arkhaus İstanbul."],
        ["What do we submit?", "A public GitHub repository forked from the template, a live demo (a frontend deployed on Vercel or similar that talks to your contracts), a demo video of 2.5 minutes at most, and a project description. The submission dashboard is shared at kickoff."],
        ["Do we need mainnet?", "No, Fuji testnet is enough; mainnet deployment is optional. What matters is that the contracts are deployed and can be verified."],
        ["Can I bring a project I already started?", "No. The hackathon starts at kickoff; the oldest commit in the repo and every deployment must be after kickoff, and this is checked. You can build an idea you had before from scratch. Open-source libraries and starter kits are fine."],
        ["Can we build an AI or B2B project?", "Yes. The theme is DeFi; the better you connect the project to it, the higher the Market Need and Avalanche Integration scores."],
        ["Does the track affect the score?", "No. Tracks are for direction; there are no separate track prizes."],
        ["Can we use AI?", "As much as you like. Write in the README which tools you used and what for."],
        ["Can we use mock data?", "We want a real, live product. You can use mocks to show a feature that cannot run live yet, as long as you say so in the README and the UI."],
      ],

      agentPrompt: "Read {site}/HACKATHON.md. I'm taking part in the DeFi Hackathon by 4Vision × Team1 Türkiye, and we'll build on Avalanche together. First ask me the questions under “What the human decides”; I make those decisions. Then set up Fuji and add AGENTS.md to the repo.",
      agentKnows: [
        ["Rules and dates", "Kickoff, the submission deadline and the rules: no code from before kickoff, no existing projects, a live demo is required."],
        ["Avalanche setup", "Fuji RPC and chain ID, the faucet, deploying with Foundry, verifying contracts, and when an L1 makes sense."],
        ["Judging", "What needs to be in place for each criterion: tests, the README risk table, a verifiable deployment, the L1 bonus conditions."],
        ["Submission", "The template README, hackathon.json, a flow for the 2.5-minute demo video, and the checks to run before submitting."],
        ["Limits", "The agent does not deploy to mainnet, spend funds or submit; those stay with you. Private keys never go into the repo."],
      ],
      agentToolsExtra: "Boundless models",
      shipSteps: [
        ["Fork the template", "The DeFi Hackathon template, based on the Team1 Türkiye one: the README sections the jury reads and hackathon.json come ready. Fork it; don't use “Use this template”."],
        ["Connect the Avalanche MCP", "Your agent searches Avalanche docs, CLI commands and RPC methods instead of guessing. The template has it set up for Claude Code, Cursor and VS Code."],
        ["Record onchain evidence", "Every contract and every transaction your demo shows goes into README section 3 and hackathon.json. Addresses and transactions are checked on chain."],
        ["Run the check, submit", "The script verifies the README, hackathon.json, git history, leaked keys and every address on chain. When it passes, submit your fork's link on the dashboard."],
      ],
    },
  },
};
