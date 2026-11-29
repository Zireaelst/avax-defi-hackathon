// ─────────────────────────────────────────────────────────────
// Tüm hackathon içeriği burada. app.js'e dokunmadan bu dosyayı düzenle.
// Kaynak: 4visiontalks.com/etkinlikler/4vision-team1-hackathon ve jüri el kitabı (Kasım 2026).
// ─────────────────────────────────────────────────────────────
window.HACKATHON = {
  name: "DeFi Hackathon",
  hosts: "4Vision × Team1 Türkiye",
  tagline: "Avalanche üzerinde DeFi. Bir hafta online, bir gün İstanbul'da.",
  applyUrl: "https://4visiontalks.com/etkinlikler/hackathon",
  eventUrl: "https://4visiontalks.com/etkinlikler/4vision-team1-hackathon",
  dayUrl: "https://4visiontalks.com/etkinlikler",
  submitUrl: "", // Teslim dashboard'u kickoff'ta paylaşılacak. Hazır olunca linki buraya koy.

  venue: {
    name: "Arkhaus İstanbul",
    url: "https://arkhaus.io/",
    address: "Terrace Fulya Center 2, Hakkı Yeten Cad. No: 13, Kat 18, Teşvikiye, Şişli / İstanbul",
  },

  // Tüm saatler UTC olarak; sayfada İstanbul saatiyle (UTC+3) gösteriliyor.
  schedule: {
    kickoff:  "2026-12-02T16:00:00Z", // 2 Aralık Çarşamba 19.00 online kickoff
    dayStart: "2026-12-05T08:00:00Z", // 5 Aralık Cumartesi 11.00 Arkhaus
    submit:   "2026-12-05T13:30:00Z", // 16.30 teslimler kapanıyor
    results:  "2026-12-05T15:00:00Z", // 18.00 kazananlar kesinleşiyor
  },

  stats: [
    ["30–40", "katılımcı"],
    ["1–3", "kişilik takım"],
    ["6", "track"],
    ["5", "jüri"],
  ],

  marquee: ["BİR HAFTA ONLINE", "BİR GÜN ARKHAUS", "AVALANCHE ÜZERİNDE DEFI", "KAZANANLAR 4VISION LIVE SAHNESİNDE"],

  prizeHeadline: "2.000 $ nakit + 100.000 $'a varan kredi",
  prizes: [
    { place: "1. takım", cash: 1000, dt: 10000, boundless: 150 },
    { place: "2. takım", cash: 600,  dt: 10000, boundless: 100 },
    { place: "3. takım", cash: 400,  dt: 10000, boundless: 100 },
  ],
  prizeExtras: [
    ["ScaleX Build Forward Ödülü", "Kazanan ekip ScaleX yatırım ekibiyle özel bir çalışma seansı, ihtiyacına uygun bir portföy kurucusuyla deneyim paylaşımı ve 30 gün sonra bir takip görüşmesi kazanıyor."],
    ["Her katılımcıya", "2.000 $ değerinde DT Cloud indirim kodu."],
    ["Boundless kredileri", "Qwen, GLM, MiniMax ve Kimi modellerinde kullanılabiliyor. Boundless'ın hesabına göre 100 $, GLM-5.3 Flash'ta yaklaşık 260.000 isteğe yetiyor."],
    ["Community Favorite", "Topluluk oylarıyla belirlenmesi planlanıyor; detayları henüz kesinleşmedi."],
  ],

  tracks: [
    { id: "trading", code: "TRD", title: "Trading & Liquidity", hook: "Likidite nerede, fiyat orada",
      body: "Spot DEX, perp, RFQ, intent tabanlı yürütme, likidite yönetimi ve trading araçları. Mock fiyat değil, gerçek fill göster.",
      tags: ["AMM / CLOB", "PERPS", "ORACLE"] },
    { id: "lending", code: "LND", title: "Lending & Yield", hook: "Teminatı daha iyi kullan",
      body: "Para piyasaları, izole havuzlar, vault ve getiri stratejileri, liquidation araçları. Risk modelinin nasıl dayandığını göster.",
      tags: ["LENDING", "VAULTS", "LIQUIDATION"] },
    { id: "payments", code: "PAY", title: "Payments & Stablecoins", hook: "Bir şirketin yarın kullanacağı para",
      body: "Maaş, fatura, merchant ödemeleri, havale ve stablecoin rayları. Gasless UX ve fiat geçişleri dahil.",
      tags: ["STABLECOIN", "ERC-4337", "x402"] },
    { id: "infra", code: "INF", title: "DeFi Infrastructure & Risk", hook: "Herkesin ihtiyaç duyduğu araçlar",
      body: "Risk dashboard'ları, simülasyon, izleme, güvenlik araçları ve geliştirici altyapısı. Gerektiğinde kendi Avalanche L1'in.",
      tags: ["RİSK", "GÜVENLİK", "AVALANCHE L1"] },
    { id: "rwa", code: "RWA", title: "Real-World Assets", hook: "Getiriyi zincire taşı",
      body: "Tokenize tahvil, fon, fatura ve emtia için vault, teminat adaptörü ve uyumluluk katmanları. Gerçek bir finansal kullanım bekliyoruz.",
      tags: ["RWA", "TEMİNAT", "UYUMLULUK"] },
    { id: "tokenization", code: "TKN", title: "Tokenization", hook: "Varlık oluşturmak yetmez",
      body: "Tokenize edilen varlığın ne işe yaradığını göster: transfer kuralları, izinli erişim, ikincil piyasa, getiri dağıtımı.",
      tags: ["TOKEN STANDARTLARI", "İZİNLİ ERİŞİM", "ICTT"] },
  ],
  trackNote: "Track'ler yön göstermek için var; ayrı ödül kategorisi yok. Tüm projeler aynı kriterlerle puanlanıyor.",

  // Hafta + cumartesi programı (İstanbul saati). Son alan: başlangıç anı (UTC), "şimdi" işareti için.
  program: [
    ["2 Ara · Çarşamba", "19.00", "Online kickoff", "Hackathon başlıyor; takımlar hafta boyunca online geliştiriyor.", "2026-12-02T16:00:00Z"],
    ["5 Ara · Cumartesi", "11.00", "Açılış ve bilgilendirme", "Arkhaus İstanbul.", "2026-12-05T08:00:00Z"],
    ["", "11.45", "Geliştirme ve mentor session", "Projeleri tamamlama, mentorlarla çalışma.", "2026-12-05T08:45:00Z"],
    ["", "16.30", "Teslimler kapanıyor · jüri değerlendirmesi", "Repo, demo videosu (en fazla 2,5 dk) ve açıklama dashboard'da. Her takım için demo + 2 dakika soru-cevap.", "2026-12-05T13:30:00Z"],
    ["", "18.00", "Kazananlar kesinleşiyor", "", "2026-12-05T15:00:00Z"],
    ["", "Akşam", "4Vision Live sahnesi", "Kazananlar özenle seçilmiş 150 kişinin önünde açıklanıyor.", "2026-12-05T15:30:00Z"],
  ],

  // Değerlendirme (jüri el kitabında "öneri aşamasında"; değişirse güncelle)
  criteria: [
    ["Technical Execution & Security", 25, "Çalışan MVP, deploy edilmiş contract'lar, düşünülmüş DeFi riskleri (reentrancy, oracle, liquidation)."],
    ["Market Need & Problem", 20, "Belli bir kullanıcının gerçek bir problemi ve mevcut çözümlerin neden yetmediği."],
    ["Avalanche Integration", 20, "Avalanche ürünün temel işlevine katkı sağlıyor mu, deployment doğrulanabiliyor mu?"],
    ["Business Plan & Commercial Viability", 10, "Gelir modeli ve hedef kullanıcı."],
    ["UI/UX & Branding", 10, "Kullanılabilir ve derli toplu bir ürün."],
    ["Pitching & Presentation", 10, "Net anlatım, iyi demo, sorulara açık cevap."],
    ["Innovation & Originality", 5, "Mevcut çözümlerden farkı."],
  ],
  criteriaNote: "Kriterler ve ağırlıklar taslak; değişirse etkinlikten önce duyurulacak.",
  l1Bonus: "Çoğu proje doğrudan C-Chain üzerinde çalışır ve bu tamamen yeterli. Ürünün gerçekten kendi kurallarına ihtiyaç duyuyorsa, L1 kurup aşağıdaki üç koşulu sağlayan projeler 100 üzerinden puanlarına +5 alır.",
  l1Checks: [
    ["L1 çalışıyor", "Demo sırasında L1 üzerinde gerçek işlem yapılıyor. Yalnızca deploy edilmiş olması yetmiyor.", "canlı tx"],
    ["Doğrulanabiliyor", "L1'in varlığı ve üzerindeki aktivite RPC, explorer veya judge tool özeti üzerinden görülebiliyor.", "RPC · explorer"],
    ["Teknik gerekçesi var", "Ekip, ürünün neden C-Chain yerine kendi L1'ine ihtiyaç duyduğunu açıklayabiliyor.", "neden C-Chain değil?"],
  ],
  l1Why: ["Kendi gas token'ı", "İzinli erişim", "Uyumluluk gereksinimi", "Özel ücret yapısı", "Özel VM"],

  judges: [
    { name: "Mert Zamir", role: "Co-Founder & CTO", org: "Complizen", url: "https://www.linkedin.com/in/mertzamir/" },
    { name: "Şafak Tüfekçi", role: "Principal", org: "ScaleX Ventures", url: "https://www.linkedin.com/in/safaktufekci/" },
    { name: "Melisa Güvenç", role: "Investment Associate", org: "Arya VC", url: "https://www.linkedin.com/in/melisa-g%C3%BCven%C3%A7-968a3b1bb/" },
    { name: "Can Deniz Tokman", role: "Investment Associate", org: "212", url: "https://www.linkedin.com/in/can-deniz-tokman-74751a155/" },
    { name: "Ömer Aksu", role: "Developer Relations", org: "Avalanche Team1", url: "" },
  ],

  partners: [
    ["4Vision", "Organizatör", "https://4visiontalks.com"],
    ["Team1 Türkiye", "Organizatör", ""],
    ["DT Cloud", "Destekçi", ""],
    ["Boundless", "Destekçi", ""],
    ["ScaleX Ventures", "Build Forward Ödülü", ""],
    ["Arkhaus", "Mekân", "https://arkhaus.io/"],
  ],

  toolkit: [
    ["Avalanche Builder Hub", "Docs, academy, console", "https://build.avax.network/docs"],
    ["Fuji faucet", "Test AVAX al", "https://build.avax.network/console/primary-network/faucet"],
    ["Avalanche L1 oluştur", "Kendi zincirin (L1 bonusu için)", "https://build.avax.network/docs/tooling"],
    ["ICM / ICTT", "L1'ler arası mesaj ve token", "https://build.avax.network/docs/cross-chain"],
    ["Snowtrace", "Explorer (C-Chain ve Fuji)", "https://testnet.snowtrace.io"],
    ["Foundry", "Solidity test ve deploy", "https://book.getfoundry.sh"],
  ],

  faq: [
    ["Kimler katılabilir?", "Herkes. Bireysel ya da 2–3 kişilik takımla başvurabilirsin; takımdaki herkes kendi başvurusunu yapar."],
    ["Nasıl başvururum?", "Başvurular yalnızca 4Vision sitesindeki formla alınıyor. Luma'daki kayıt başvuru yerine geçmiyor."],
    ["Hackathon ne zaman, nerede?", "2 Aralık Çarşamba 19.00'da online kickoff ile başlıyor, hafta boyunca online ilerliyor ve 5 Aralık Cumartesi Arkhaus İstanbul'da bitiyor."],
    ["Ne teslim ediyoruz?", "Proje açıklaması, public GitHub repository, en fazla 2,5 dakikalık demo videosu ve varsa canlı demo linki. Teslim dashboard'u kickoff'ta paylaşılacak."],
    ["Mainnet gerekli mi?", "Hayır, Fuji yeterli. Önemli olan contract'ların deploy edilmiş ve doğrulanabilir olması."],
    ["Eski kodumu kullanabilir miyim?", "Kütüphaneler ve açık kaynak kod evet. Ama yalnızca hackathon haftasında geliştirilen kısım puanlanıyor; önceden var olanı açıkça belirt."],
    ["AI veya B2B projesi yapabilir miyim?", "DeFi ile anlamlı bir bağ kurduğu sürece evet. Bağ zayıfsa bu Market Need ve Avalanche Integration puanına yansır."],
    ["Track seçmek puanı etkiler mi?", "Hayır. Track'ler yön göstermek için; ayrı ödül kategorisi yok."],
  ],
  // Agentic geliştirme bölümü
  siteUrl: "https://avax-defi-hackathon.vercel.app",
  agentPrompt: "{site}/HACKATHON.md dosyasını oku. 4Vision × Team1 Türkiye DeFi Hackathon'una katılıyorum; Avalanche üzerinde birlikte geliştireceğiz. Önce bana 3. bölümdeki soruları sor, kararları ben vereyim. Sonra Fuji kurulumunu yap ve AGENTS.md'yi repoya ekle.",
  agentCurl: "curl -sL {site}/AGENTS.md -o AGENTS.md",
  agentKnows: [
    ["Kurallar ve zaman çizelgesi", "Kickoff, feature freeze, 16.30 teslim. Neyin sayılıp neyin sayılmadığı, PRIOR_WORK.md."],
    ["Avalanche kurulumu", "Fuji RPC ve chain id, faucet, Foundry ile deploy, Snowtrace doğrulama, ne zaman kendi L1'in."],
    ["Jürinin baktığı şey", "Her kriter bir \"definition of done\"a çevrilmiş: testler, RISKS.md, doğrulanabilir deployment, L1 bonusu."],
    ["Teslim paketi", "README, PROBLEM, RISKS, DEPLOYMENTS, QA dosyaları; 2:30 demo video senaryosu; 16.00 kontrol listesi."],
    ["Güvenlik sınırları", "Mainnet, para harcama ve teslim senin onayın olmadan yapılmaz. Anahtarlar asla repoya girmez."],
  ],
  agentTools: ["Claude Code", "Codex", "Cursor", "Gemini CLI", "Windsurf", "Boundless modelleri"],
};
