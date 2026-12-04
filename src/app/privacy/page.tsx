import type { Metadata } from "next";
import Link from "next/link";
import LegalPageLayout from "@/components/pages/legal/LegalPageLayout";

export const metadata: Metadata = {
  title: "Gizlilik Politikası & KVKK",
  description: "SHADE kişisel veri işleme ilkeleri, Google OAuth bilgileri ve KVKK kapsamındaki haklarınız.",
};

export default function PrivacyPage() {
  return (
    <LegalPageLayout
      eyebrow="YASAL BİLGİLENDİRME"
      title="Gizlilik Politikası & KVKK"
      updatedAt="2026-12-04"
      currentPath="/privacy"
    >
      <section className="space-y-3">
        <h2>1. Veri Sorumlusu ve Kapsam</h2>
        <p>
          SHADE (<span className="text-text">shade.tr</span>), kullanıcıların film ve dizi keşiflerini, izleme
          listelerini ve kişisel izleme notlarını yönetebildiği bir web ve PWA uygulamasıdır. Bu politika, 6698 sayılı
          Kişisel Verilerin Korunması Kanunu (KVKK) kapsamında hangi verilerin hangi amaçla işlendiğini açıklar.
        </p>
      </section>

      <section className="space-y-3">
        <h2>2. Toplanan Veriler</h2>
        <ul>
          <li>
            <strong className="text-text">Kimlik ve Hesap Bilgileri:</strong> Google OAuth ile giriş yaptığınızda
            sağlanan ad-soyad, e-posta adresi ve profil fotoğrafı URL&apos;si.
          </li>
          <li>
            <strong className="text-text">Kullanıcı İçerikleri:</strong> Oluşturduğunuz izleme listeleri, izlenen
            film/dizi kayıtları, bölüm ilerlemeleri, kişisel puanlar, yorumlar ve arkadaşlık bağlantıları.
          </li>
          <li>
            <strong className="text-text">Tercih Bilgileri:</strong> Arayüz dili (TR/EN) ve yayın sağlayıcıları için
            seçilen bölge tercihi.
          </li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2>3. İşleme Amaçları ve Üçüncü Taraf Hizmetler</h2>
        <p>
          Verileriniz yalnızca kimlik doğrulama, kişisel arşivinizin senkronizasyonu, herkese açık profil/liste
          paylaşımı (sizin tercih ettiğiniz ölçüde) ve kötüye kullanımın önlenmesi amaçlarıyla işlenir. Film ve dizi
          meta verileri TMDB API üzerinden alınır; kişisel verileriniz reklam ağlarına satılmaz veya pazarlama
          amacıyla paylaşılmaz.
        </p>
      </section>

      <section className="space-y-3">
        <h2>4. KVKK Madde 11 Kapsamındaki Haklarınız</h2>
        <p>
          Kişisel verilerinizin işlenip işlenmediğini öğrenme, düzeltilmesini veya silinmesini talep etme ve
          verilerinize ilişkin bilgi alma haklarına sahipsiniz. Detaylı saklama ve silme adımları için{" "}
          <Link href="/data-management" className="text-accent hover:underline">
            Veri Yönetimi &amp; Çerezler
          </Link>{" "}
          sayfasını inceleyebilir veya{" "}
          <a href="mailto:hello@shade.tr" className="text-accent hover:underline">
            hello@shade.tr
          </a>{" "}
          adresine ulaşabilirsiniz.
        </p>
      </section>
    </LegalPageLayout>
  );
}
