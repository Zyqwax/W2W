import type { Metadata } from "next";
import Link from "next/link";
import LegalPageLayout from "@/components/pages/legal/LegalPageLayout";

export const metadata: Metadata = {
  title: "Veri Yönetimi & Çerezler",
  description: "SHADE üzerinde saklanan veriler, oturum çerezleri, yerel önbellek ve hesap silme süreci.",
};

export default function DataManagementPage() {
  return (
    <LegalPageLayout
      eyebrow="VERİ KONTROLÜ"
      title="Veri Yönetimi & Çerezler"
      updatedAt="2026-12-04"
      currentPath="/data-management"
    >
      <section className="space-y-3">
        <h2>1. Hangi Verileri Nasıl Saklıyoruz?</h2>
        <ul>
          <li>
            <strong className="text-text">Oturum Çerezleri (Zorunlu):</strong> Better Auth tarafından oturumunuzu
            güvenli biçimde açık tutmak için kullanılan yalnızca gerekli kimlik doğrulama çerezleri. Reklam veya
            üçüncü taraf izleme çerezi kullanılmaz.
          </li>
          <li>
            <strong className="text-text">Yerel Önbellek (localStorage &amp; PWA):</strong> Uygulamanın hızlı açılması
            ve çevrimdışı destek için geçici liste/arama önbelleği cihazınızda tutulur; çıkış yaptığınızda veya
            tarayıcı verilerini temizlediğinizde silinir.
          </li>
          <li>
            <strong className="text-text">Veritabanı Kayıtları:</strong> İzleme listeleriniz, film/dizi durumlarınız,
            puanlarınız, notlarınız ve dil/bölge ayarlarınız PostgreSQL veritabanında saklanır.
          </li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2>2. Tercih ve Görünürlük Kontrolleri</h2>
        <p>
          Giriş yaptıktan sonra{" "}
          <Link href="/profile" className="text-accent hover:underline">
            Profil
          </Link>{" "}
          sayfasından görünen adınızı, profil fotoğrafınızı, dilinizi ve bölgenizi dilediğiniz an değiştirebilirsiniz.
          Özel listelerinizi gizli veya herkese açık olarak ayarlayabilirsiniz.
        </p>
      </section>

      <section className="space-y-3">
        <h2>3. Veri Dışa Aktarımı ve Hesap Silme</h2>
        <p>
          Hesabınızın ve tüm ilişkili izleme kayıtlarınızın kalıcı olarak silinmesini ya da dışa aktarılmasını talep
          etmek için kayıtlı e-posta adresinizden{" "}
          <a href="mailto:hello@shade.tr?subject=SHADE%20Veri%20Talebi" className="text-accent hover:underline">
            hello@shade.tr
          </a>{" "}
          adresine yazabilirsiniz. Talepler en geç 30 gün içinde işleme alınır.
        </p>
      </section>
    </LegalPageLayout>
  );
}
