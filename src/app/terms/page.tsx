import type { Metadata } from "next";
import Link from "next/link";
import LegalPageLayout from "@/components/pages/legal/LegalPageLayout";

export const metadata: Metadata = {
  title: "Kullanım Koşulları",
  description: "SHADE kullanım şartları, hizmet kapsamı, topluluk kuralları ve TMDB veri bildirimi.",
};

export default function TermsPage() {
  return (
    <LegalPageLayout
      eyebrow="HİZMET ŞARTLARI"
      title="Kullanım Koşulları"
      updatedAt="2026-12-04"
      currentPath="/terms"
    >
      <section className="space-y-3">
        <h2>1. Hizmetin Niteliği</h2>
        <p>
          SHADE (<span className="text-text">shade.tr</span>), film ve dizi keşfi, izleme listesi düzenleme ve kişisel
          izleme geçmişi takibi sunar. SHADE doğrudan video yayını (streaming) yapan bir platform değildir; yayın
          sağlayıcı bilgileri yalnızca bilgilendirme amaçlıdır.
        </p>
      </section>

      <section className="space-y-3">
        <h2>2. Hesap Kullanımı ve Sorumluluk</h2>
        <ul>
          <li>Hesabınıza Google OAuth üzerinden erişirsiniz; hesap güvenliğinizden kendiniz sorumlusunuz.</li>
          <li>
            Herkese açık listeleriniz ve yorumlarınız yasalara aykırı, hakaret içeren veya spam niteliğinde içerik
            barındıramaz; moderasyon kapsamında içerikler kaldırılabilir veya hesaplar kısıtlanabilir.
          </li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2>3. Fikri Mülkiyet ve TMDB Atfı</h2>
        <p>
          Afiş görselleri, özetler, oyuncu ve platform bilgileri The Movie Database (TMDB) API üzerinden sağlanır.
          SHADE bu verileri kullanır ancak TMDB tarafından onaylanmamış veya sertifikalandırılmamıştır.
        </p>
      </section>

      <section className="space-y-3">
        <h2>4. Değişiklikler ve İletişim</h2>
        <p>
          Hizmet koşulları zaman zaman güncellenebilir. Güncellemeler bu sayfada yayınlandığı tarihte yürürlüğe
          girer. Sorularınız için{" "}
          <a href="mailto:hello@shade.tr" className="text-accent hover:underline">
            hello@shade.tr
          </a>{" "}
          üzerinden iletişime geçebilir, veri haklarınız için{" "}
          <Link href="/privacy" className="text-accent hover:underline">
            Gizlilik Politikası
          </Link>{" "}
          sayfasına göz atabilirsiniz.
        </p>
      </section>
    </LegalPageLayout>
  );
}
