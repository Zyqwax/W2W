import type { LandingMediaItem } from "@/app/api/landing/route";

export type LandingItem = LandingMediaItem;
export type LandingLang = "tr" | "en";

export type LandingViewProps = {
  lang: LandingLang;
  onToggleLang: () => void;
  items: LandingItem[];
  selectedItem: LandingItem | null;
  onSelectItem: (index: number) => void;
  onShuffle: () => void;
  onPrimaryAction: () => void;
  isSignedIn: boolean;
};

export const LANDING_COPY = {
  tr: {
    badge: "SHADE • Shade Helps Audience Discover Entertainment",
    navWhy: "Neden SHADE?",
    navHow: "Nasıl Çalışır?",
    navFaq: "SSS",
    h1: "Kaydırmayı Bırak, İzlemeye Başla.",
    subtitle:
      "Dijital platformlar arasında saatlerce gezinmeyi bırak. Sana en uygun film ve diziyi saniyeler içinde keşfet.",
    primaryCta: "Google ile Hemen Başla",
    primaryCtaSignedIn: "Arşivime Git",
    loginBtn: "Giriş Yap",
    featuredPrefix: "Şu an trend:",
    swapShort: "Değiştir",
    movieLabel: "Film",
    tvLabel: "Dizi",
    trendingEyebrow: "TMDB CANLI VİTRİN",
    trendingTitle: "Bu hafta en çok konuşulanlar",
    trendingHint: "Bir afişe tıkla, üstte öne çıkar",
    antiScrollEyebrow: "LESS SCROLLING • DOOMSCROLLING'E SON",
    antiScrollTitle: "İzlemek için 40 dakika afiş kaydırmaya son ver.",
    antiScrollLead:
      "Akşam yorgun argın ekranı açıp dört farklı platformda sonsuz listeleri kaydırmak (doomscrolling), izleme keyfinin önündeki en büyük engel. SHADE, algoritmaların gürültüsünü kapatır ve kendi listeni sakin bir karar masasına dönüştürür.",
    badCardEyebrow: "DOOMSCROLLING DÖNGÜSÜ",
    badCardTitle: "Sonsuz Kaydırma",
    badPoints: [
      "Platformlar arasında 30+ dakika kararsızca gezinip hiçbir şey açmadan kapatmak",
      "Önerilen filmleri mesajlarda, ekran görüntülerinde ve tarayıcı sekmelerinde kaybetmek",
      "Bir dizide hangi sezonda ve hangi bölümde kaldığını unutmak",
    ],
    goodCardEyebrow: "SHADE YAKLAŞIMI",
    goodCardTitle: "Less Scrolling, More Watching",
    goodPoints: [
      "Kendi seçtiğin film ve dizilerden oluşan tek, sakin ve reklamsız izleme listesi",
      "Kararsız kaldığında 'Ne İzlesem?' düğmesiyle o akşama uygun tek bir net öneri",
      "Film ve dizileri tek çatı altında puan, not ve 5 renkli izleme durumuyla takip etme",
    ],
    howEyebrow: "NASIL ÇALIŞIR?",
    howTitle: "Üç adımda karar yorgunluğunu bitir.",
    steps: [
      {
        num: "01",
        title: "Keşfet & Kaydet",
        body: "Trendleri, türleri veya aramayı kullanarak merak ettiğin film ve dizileri tek tıkla listene ekle.",
      },
      {
        num: "02",
        title: "Durumunu İşaretle",
        body: "İzlediklerine puan ve not bırak; dizilerini İzleniyor, İzlenecek, Tamamlandı, Beklemede veya Bırakıldı diye ayır.",
      },
      {
        num: "03",
        title: "Tek Tıkla Seç & İzle",
        body: "Akşam ekran başına geçtiğinde kendi arşivinden rastgele bir öneri çek, hangi platformda olduğunu gör ve başla.",
      },
    ],
    featuresEyebrow: "NEDEN SHADE?",
    featuresTitle: "Az kaydırma, net karar, düzenli arşiv.",
    features: [
      {
        key: "decide",
        title: "Tek tıkla karar ver",
        body: "İzleme listendeki onlarca yapım arasında boğulma; 'Ne İzlesem?' ile o akşamın filmini saniyeler içinde seç.",
      },
      {
        key: "track",
        title: "Film ve dizi bölüm takibi",
        body: "İzleniyor, izlenecek, tamamlandı, beklemede ve bırakıldı durumlarıyla tüm serilerini renk kodlarıyla düzenli tut.",
      },
      {
        key: "social",
        title: "Arkadaşlarla liste paylaşımı",
        body: "Herkese açık listeler oluştur, kişisel puan ve notlarını kaydet, arkadaşlarının izlediklerini gör.",
      },
    ],
    faqEyebrow: "SIK SORULAN SORULAR",
    faqTitle: "Merak edilenler",
    faqs: [
      {
        q: "SHADE ücretsiz mi?",
        a: "Evet. SHADE tamamen ücretsiz bir kişisel film ve dizi keşif/takip uygulamasıdır; Google hesabınla saniyeler içinde arşivini oluşturabilirsin.",
      },
      {
        q: "SHADE üzerinden film veya dizi izleyebilir miyim?",
        a: "Hayır. SHADE bir video yayın platformu değildir; hangi yapımı izlemek istediğini seçmeni, izleme geçmişini kaydetmeni ve içeriğin bölgenizde hangi dijital platformlarda yer aldığını görmeni sağlar.",
      },
      {
        q: "Verilerim güvende mi, hesabımı ve verilerimi silebilir miyim?",
        a: "Evet. Yalnızca giriş ve liste takibi için gereken asgari veriler saklanır; detayları Gizlilik Politikası ve Veri Yönetimi sayfalarından inceleyebilir, istediğin zaman veri dışa aktarımı veya hesap silme talebi gönderebilirsin.",
      },
      {
        q: "Telefonuma uygulama gibi kurabilir miyim?",
        a: "Evet. SHADE kurulabilir bir PWA'dır; mobil tarayıcında 'Ana Ekrana Ekle' seçeneğiyle tıpkı yerel bir uygulama gibi kullanabilirsin.",
      },
    ],
    closingTitle: "Bu akşam ne izleyeceğine hâlâ karar vermedin mi?",
    closingBody: "Kaydırmayı bırak. Ücretsiz Google girişiyle kişisel film ve dizi arşivini saniyeler içinde kur.",
    footerTagline: "Less Scrolling, More Watching — Film ve dizileri kaydırmadan keşfet, düzenli takip et.",
    footerProductTitle: "Ürün",
    footerLegalTitle: "Yasal & Veri",
    footerSocialTitle: "Sosyal & İletişim",
    footerLinks: {
      home: "Ana Sayfa",
      app: "Uygulama",
      login: "Giriş Yap",
      why: "Neden SHADE?",
      faq: "SSS",
      privacy: "Gizlilik Politikası & KVKK",
      terms: "Kullanım Koşulları",
      data: "Veri Yönetimi & Çerezler",
    },
    tmdbAttribution: "Bu uygulama TMDB API'sini kullanmaktadır ancak TMDB tarafından onaylanmamıştır.",
  },
  en: {
    badge: "SHADE • Shade Helps Audience Discover Entertainment",
    navWhy: "Why SHADE?",
    navHow: "How it works",
    navFaq: "FAQ",
    h1: "Less Scrolling, More Watching.",
    subtitle:
      "Put on your 3D glasses for streaming. Find what to watch across platforms in seconds, not hours.",
    primaryCta: "Start with Google",
    primaryCtaSignedIn: "Go to My Archive",
    loginBtn: "Sign in",
    featuredPrefix: "Trending now:",
    swapShort: "Swap",
    movieLabel: "Movie",
    tvLabel: "Series",
    trendingEyebrow: "TMDB LIVE FEED",
    trendingTitle: "Trending this week",
    trendingHint: "Click any poster to highlight above",
    antiScrollEyebrow: "LESS SCROLLING • END DOOMSCROLLING",
    antiScrollTitle: "Stop spending 40 minutes scrolling before pressing play.",
    antiScrollLead:
      "Opening four streaming apps at the end of a long day only to doomscroll endless carousels kills the joy of watching. SHADE turns off algorithmic noise and turns your own tastes into a calm decision desk.",
    badCardEyebrow: "THE DOOMSCROLLING LOOP",
    badCardTitle: "Endless Scrolling",
    badPoints: [
      "Swiping through catalogs for 30+ minutes and closing the TV with nothing watched",
      "Losing friend recommendations across chats, screenshots, and forgotten browser tabs",
      "Forgetting which season or episode you paused on across different shows",
    ],
    goodCardEyebrow: "THE SHADE WAY",
    goodCardTitle: "Less Scrolling, More Watching",
    goodPoints: [
      "One calm, clutter-free watchlist built from movies and series you actually want to see",
      "A single-click 'What to Watch?' spotlight that picks from your saved backlog in seconds",
      "Movies and series tracked together with personal ratings, notes, and 5 status colors",
    ],
    howEyebrow: "HOW IT WORKS",
    howTitle: "End decision fatigue in three simple steps.",
    steps: [
      {
        num: "01",
        title: "Discover & Save",
        body: "Browse weekly trends, genres, or search titles and save interesting films and shows in one click.",
      },
      {
        num: "02",
        title: "Track Your Progress",
        body: "Log ratings and notes on films; organize series as Watching, Watchlist, Completed, On Hold, or Dropped.",
      },
      {
        num: "03",
        title: "Pick & Watch",
        body: "When movie night starts, pull a pick straight from your own archive, see where it streams, and press play.",
      },
    ],
    featuresEyebrow: "WHY SHADE?",
    featuresTitle: "Less scrolling, sharper picks, cleaner archive.",
    features: [
      {
        key: "decide",
        title: "Decide in one click",
        body: "Stop endlessly browsing your own backlog; pick tonight's film or series from your watchlist in seconds.",
      },
      {
        key: "track",
        title: "Movie & episode tracking",
        body: "Keep every series organized by watching, watchlist, completed, on hold, and dropped with distinct status colors.",
      },
      {
        key: "social",
        title: "Share lists with friends",
        body: "Build public collections, save personal ratings and notes, and see what friends are watching.",
      },
    ],
    faqEyebrow: "FAQ",
    faqTitle: "Common questions",
    faqs: [
      {
        q: "Is SHADE free?",
        a: "Yes. SHADE is a free personal movie and series discovery and tracking app—sign in with Google to start your archive in seconds.",
      },
      {
        q: "Can I stream movies or TV shows directly on SHADE?",
        a: "No. SHADE is a discovery, watchlist, and progress tracker that helps you decide what to watch and shows regional streaming availability via TMDB.",
      },
      {
        q: "Is my data safe, and can I export or delete my account?",
        a: "Yes. We only store essential account and watchlist data. Review our Privacy Policy and Data Management pages anytime or contact us to export or delete your data.",
      },
      {
        q: "Can I install SHADE on my phone like an app?",
        a: "Yes. SHADE is an installable PWA—use 'Add to Home Screen' in your mobile browser for a full-screen app experience.",
      },
    ],
    closingTitle: "Ready to spend less time picking and more time watching?",
    closingBody: "Leave doomscrolling behind. Sign in with Google and build your movie & series archive in seconds.",
    footerTagline: "Less Scrolling, More Watching — Discover and track films & series without endless feeds.",
    footerProductTitle: "Product",
    footerLegalTitle: "Legal & Data",
    footerSocialTitle: "Social & Contact",
    footerLinks: {
      home: "Home",
      app: "Open App",
      login: "Sign in",
      why: "Why SHADE?",
      faq: "FAQ",
      privacy: "Privacy Policy & KVKK",
      terms: "Terms of Use",
      data: "Data Management & Cookies",
    },
    tmdbAttribution: "This product uses the TMDB API but is not endorsed or certified by TMDB.",
  },
} as const;
