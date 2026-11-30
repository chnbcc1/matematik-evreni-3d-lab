# Matematik Evreni — Unity URP Lab u0.1
Ayrı deney dalı; mevcut GitHub Pages oyunu değişmez. Unity 6.3 LTS (6000.3.29f1), URP 17.3, glTFast 6.10.3. Dengeli Erdem ve Çiko GLB'leri aynı varlıklardır. Orman, önceki web sahnesinin gerçek geometrilerinden ve dokularından üretilen statik GLB bölümleridir; örnekleme ve 10 m bölgesel mesh birleştirme uygulanır. Bu ilk prototipte orman gölgeleri hesaplanmaz; karakter gölgeleri dinamiktir. Baked lighting, LOD, gerçek ağaç modelleri, tam özgün karakter animasyon davranışı, ses, engeller ve soru sistemi henüz port edilmedi.
## Açma
1. Unity Hub üzerinden Unity 6.3 LTS (6000.3.29f1 veya uyumlu daha yeni 6.3 yaması) ve Windows Build Support modülünü kur. iOS Build Support ayrıca gerekir.
2. Dalı ZIP olarak indir, çıkar; Hub > Add > Add project from disk ile UnityLab klasörünü seç. İlk paket çözümleme internet gerektirir.
3. GLB importları tamamlanınca Matematik Evreni > 01 - Orman prototipini kur menüsünü çalıştır. Console'daki hataları kontrol et. Play ile test et. Importer Animation Method Legacy olmalı. Input handling eski Input Manager veya Both olmalı.
4. Windows build: 02; iOS Xcode projesi: 03. iPhone'a kurulum için macOS/Xcode ve imzalama gerekir. Bu bir PWA ya da hazır iOS uygulaması değildir.
## Durum
Unity Editor lisanslı derleme bu ortamda çalıştırılmadı. Asset export raporu ve GLB doğrulaması ayrı CI'da üretilir. Performans ve görsel kalite gerçek cihazda ölçülmelidir. Ana web oyunu ve özgün karakter dosyaları korunur.
