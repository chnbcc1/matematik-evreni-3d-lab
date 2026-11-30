# F01 — Sarmaşık Duvarı | 3B tasarım v0.1 (onay bekliyor)

Kaynak: [güncel soru görseli](https://github.com/chnbcc1/mtkvrn/blob/main/deneme-v36/assets/f01-ivy-wall-v213.webp), [güncel levha planı](https://github.com/chnbcc1/mtkvrn/blob/main/deneme-v36/assets/scene-plan-v254.js), [F01 soru düzeltmeleri](https://github.com/chnbcc1/mtkvrn/blob/main/deneme-v36/assets/f01-revision-v229.js). F01, soru bankasındaki ilk araştırma engelidir; mini fiziksel engel değildir. Soru bankası ve mevcut oyun değiştirilmez.

## Görsel kimlik
- Yosunlu taş duvar, altın kenarlı kavisli üst başlık, iki taş sütun; turkuaz kristaller. Sol pembe/kırmızı, orta sarı, sağ mor tomurcuklu üç sarmaşık.
- Üst sırada üç, alt sırada iki boş koyu levha, altın çerçeve. Metin, üs, kesir ve sayı gömülmez; soru verisiyle dinamik olarak çizilir.
- Geçit kapalıyken kütle tüm patikayı keser; yanlarda taş/orman sınırıyla birleşir. Açık halde iki sütun ve üst başlık kalır; patikanın devamı görülür.
- Önerilen gerçek ölçek: toplam genişlik 6,4 m, yükseklik 4,2 m, derinlik 0,8 m; net açıklık 4,6 m genişlik ve en az 2,8 m yükseklik. Ölçüler tasarım önerisidir; sahne testinde doğrulanır.

## Model hiyerarşisi
F01_Root / StaticFrame / LeftPillar / RightPillar / Crown / Crystal_L / Crystal_C / Crystal_R / MovableWall / Vine_L / Vine_C / Vine_R / Plaque_0..4 / LockBarrier / Animation / CameraAnchor.
Levha 0-2 üst sıra sol/orta/sağ; 3-4 alt sıra sol/sağ. Güncel JS'deki anlamsal pattern eşlemeleri aynen alınır; boş levhalar boş kalır. Tomurcuklar sembolik dekor, soru değerleri levhalardan okunur.
Kapalı duvarın merkezi ve beş levhası tek hareketli iç paneldir; dış sütun ve kemer sabittir. Sarmaşıklar panel üstünde köklenir ve açılmadan önce geri çekilir; açılma boyunca panel zeminin altındaki soyut taş mekanizmasına iner. Zeminde yürünebilir düz kapak korunur; açıklıkta orta direk kalmaz.

## Doğru cevap animasyonu (öneri 3.4 s)
0.00–0.45: giriş kilitli kalır; karakter kontrolü durur, kamera geçidi kadrajlar; üç kristal sırayla yanar.
0.45–1.35: sarmaşıklar köklerine kıvrılıp çekilir; tomurcuklar parlar; sınırlı yaprak parçacığı.
1.35–2.95: taş iç panel yavaş başlayıp hızlanarak zeminin altına iner; taş sürtünmesi, hafif toz; sabit sütunlar yerinde kalır.
2.95–3.40: yol açıklığı doğrulanır, ses biter, kilit kaldırılır; kamera Erdem'e döner, kontrol açılır.
Yanlış cevap animasyonu tetiklemez; mevcut ipucu/çözüm/pekiştirme akışı korunur. Üçüncü yanlışta yalnız çözüm gösterilmesi kapıyı açmaz, zorunlu yeni pekiştirme başarısı gerekir.
## Durum sözleşmesi
Locked -> Investigating -> Solving -> Opening -> Open. Opening sadece kabul edilmiş geçiş yetkisiyle başlar; eşzamanlı çift çağrı yok. Açılma tamamlanana kadar tam genişlikte görünmez fizik kilidi, kapalı durumda zıplama ve yan geçişe izin vermez. Açık durum kayda alınır; sahne yüklenince açık model direkt kurulur. Bölüm yeniden başlatma ile kapanır. Açılma sırasında uygulama kesilirse doğrulanmış başarı durumundan açık konum yeniden kurulabilir.
## Mobil bütçe ve test
İlk hedef 15–25 bin görünür üçgen (ölçümle revize); 1–2 atlas, GPU instancing veya paylaşılan malzemeler, LOD, yalnız gerektiğinde çalışan animasyon ve parçacık. 30 F01 varyantının levha eşlemeleri, engelin her iki kenarı, zıplama, açılma sırasında kilit ve kayıt/yükleme sınanır. Gerçek cihaz FPS hedefi 60; garanti değildir.
Bu dosya tasarım şartnamesidir, üretilmiş model veya çalışan Unity animasyonu değildir.