# Kurulum

Node.js 20.9 veya üstü gerekir. Kontrol: `node -v`

## Eski sürümden geçiş

1. Siyah pencerede Ctrl + C ile siteyi durdur ve pencereyi kapat.
2. Eski `swissassist` klasörünün adını `swissassist-eski` yap.
3. Yeni zip'i masaüstüne çıkar.
4. `swissassist-eski` içindeki `.env.local` dosyasını yeni `swissassist` klasörüne kopyala.
5. Yeni klasörde: `npm install`, sonra `npm run dev`.

## 1. Bilgisayarında çalıştır

1. Zip'i masaüstüne çıkar ve `swissassist` klasörünü VS Code ile aç.
2. `.env.example` dosyasını kopyala, kopyanın adını `.env.local` yap.
3. İçindeki `ANTHROPIC_API_KEY=` satırının sonuna kendi anahtarını yapıştır ve kaydet.
4. Terminal: `npm install`
5. Terminal: `npm run dev`
6. Tarayıcı: http://localhost:3000

Eski projendeki `.env.local` dosyasını buraya kopyalaman da yeterli.

## 2. Kontrol et

- `npm run check-links` tüm kurum linklerini açıp dener. `BAD` yazan varsa düzeltilmeli.
- Gerçek bir mektupla dene. Tarihleri ve tutarları mektupla karşılaştır.
- "Resmi kaynaklara sor" bölümünde bir soru sor. Arama başına yaklaşık 1 sent tutar, buna metin ücreti eklenir.

## 3. GitHub

1. GitHub'da `swissassist` adında boş bir repo aç.
2. Terminal:

```
git init
git add .
git status
```

`git status` listesinde `.env.local` görünmemeli. Görünüyorsa dur.

```
git commit -m "SwissAssist v2"
git branch -M main
git remote add origin https://github.com/KULLANICI_ADIN/swissassist.git
git push -u origin main
```

## 4. Canlıya al (Vercel)

1. Önce platform.claude.com üzerinde aylık harcama limiti koy.
2. `lib/operator.js` dosyasına adını, adresini ve e-postanı yaz. İsviçre veri koruma kanunu, siteyi kimin işlettiğini görmek ister. Boşsa gizlilik sayfasında kırmızı uyarı çıkar.
3. vercel.com adresine GitHub ile gir, repoyu seç.
4. Environment Variables bölümüne `ANTHROPIC_API_KEY` ekle ve Deploy'a bas.

Herkese açmadan önce `lib/legal.js` içindeki metni bir avukata, yeni dilleri de o dili konuşan birine okut.

## Mülakatta anlat

- **Neden yaptın?** Kendi yaşadığın sorundan yola çıktın.
- **Yapay zekâ yanlış söylerse?** Her bilgi için mektuptan alıntı istiyorum. Kod o alıntıyı mektupta arıyor. Bulamazsa ekranda "doğrulanamadı" yazıyor. (`lib/verify.js`)
- **Telefon numaralarını yapay zekâ mı veriyor?** Hayır. O sadece kurum türünü seçiyor, numara benim listemden geliyor. (`lib/authorities.js`)
- **RAG nerede?** Soru sorulunca sadece resmi sitelerde arama yapılıyor, cevap bulunan metinden yazılıyor ve kaynağı gösteriliyor. Kendi vektör veritabanım yok, canlı arama kullanıyorum. Böylece bilgi eskimiyor. (`lib/claude.js`, `lib/answer.js`)
- **Cevap mektubu tehlikeli değil mi?** Sadece dört basit istek var. İcra ve mahkeme mektuplarına cevap yazmıyor. Kod, itiraz kelimelerini ve mektupta olmayan sayıları yakalıyor. (`lib/reply.js`)
- **Veriler nerede?** Sunucuda hiçbir şey saklanmıyor. Açıklamalar sadece tarayıcıda. İlk gönderimden önce onay alınıyor. (`lib/device.js`)
- **Neden hukuki tavsiye vermiyor?** Yanlış tavsiye insana hak kaybettirir. O noktada ücretsiz hukuki danışmaya yönlendiriyor.

Bu dosyaları açıp okumadan mülakata girme. Kodu anlatabilmen, kodun kendisinden daha önemli.
