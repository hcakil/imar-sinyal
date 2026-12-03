export function NewsletterForm({ mode = "inline" }: { mode?: "inline" | "full" }) {
  return (
    <div className={`newsletter-form newsletter-${mode}`} role="status">
      <strong>Bülten yakında yeniden açılacak.</strong>
      <p>Yeni abonelikler ve e-posta gönderimleri geçici olarak durduruldu.
        İmar kayıtlarını değişiklik akışından takip edebilirsiniz.</p>
      <a href="/degisiklikler/">Güncel değişiklikleri incele →</a>
    </div>
  );
}
