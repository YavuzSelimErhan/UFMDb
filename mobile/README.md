# UFMDb mobil

React Native, Expo ve TypeScript ile Android öncelikli film kataloğu. Ana ekran mevcut API'nin popüler film listesini gösterir. Bir afişe dokununca film detayı açılır.

## Windows üzerinde çalıştırma

Node.js 24 LTS (24.3 veya üzeri) ile repo kökünden PowerShell komutlarını çalıştırın:

```powershell
cd mobile
npm ci
npm start
```

Bilgisayarı ve telefonu aynı Wi-Fi ağına bağlayın. Android telefonda bu projenin Expo SDK sürümünü destekleyen Expo Go ile terminaldeki QR kodunu okutun.

Varsayılan bağlantı web uygulamasının kullandığı Azure API adresidir. Başka bir sunucu kullanmak için `.env.local` dosyasında `EXPO_PUBLIC_API_ORIGIN` değerini telefonun erişebileceği sunucu adresine ayarlayın. Örneğin `https://api.example.com`. Uygulama `/api` yolunu ekler. Değişiklikten sonra geliştirme sunucusunu yeniden başlatın.

## Kontrol

```powershell
npm run typecheck
npm run lint
npx expo export --platform android
```

Cihazda listeyi aşağı kaydırın, bir filmi açın ve Android geri hareketiyle listeye dönün. Aynı satırın görünür kaldığını kontrol edin. Yükleme hatasını denemek için liste yüklendikten sonra bağlantıyı kesin ve daha önce açmadığınız bir filme dokunun. Bağlantıyı açıp “Tekrar dene”ye dokunun.
