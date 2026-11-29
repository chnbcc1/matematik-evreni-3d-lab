# 3D Lab v0.9 — kaynaklara dayalı geçiş

**Durum:** kurulum/inceleme aşaması, model kabulü yok. `main/index.html` v0.8 korunur. 

## Sabit kaynaklar
- Img2Obj: vendor/img2obj git submodule, 659718b9d27e5aabfa870b4111a87b56d7faa36a.
- MengTo Skills: upstream/mengto altında üç özgün SKILL.md ve örnek kontrol kodları; kaynak commit 93b6c196a1c0511128a82be7d23ed25f0e7a1d6b.
- Three.js 0.180.0, model-studio.html inceleme motoru.

## Karakter referansı (ilk değerlendirme)
Kullanıcı tarafından sağlanan ortak Erdem–Çiko görseli iki ayrı karaktere ayrılmalıdır. Görünür sınırlar güçlü, ancak tek açı, Erdem'in düşünme pozu ve Çiko'nun kapalı kanatları nedeniyle hareketli karakter üretimine **conditional** olarak uygundur. Ayrı beyaz arka planlı referanslar kullanılabilir; görünmeyen taraflar hipotezdir. Her biri complex. Aktif kaynak görseli kabul otoritesidir; sentetik 2x2 sadece planlama için. 

Erdem'in kimlik özellikleri: kıvırcık koyu kahverengi saç, iri kahverengi göz, altın çerçeve mavi camlı havacı gözlüğü, turuncu boyunluk, mavi-gri kısa kollu gömlek, bej kargo şort, kahverengi bağcıklı bot, deri sırt çantası/üst rulo, pusula.
Çiko: mavi baş/kanat/sırt ve kuyruk, sarı yüz/göğüs, koyu kavisli gaga, kahverengi göz, altın çerçeve mavi camlı gözlük, kahverengi kayış, turuncu ayak. Uçuş hareketi için kanatlar ayrı; Erdem'in etrafında sabit süratli yörünge ve görüş koruma.

## Gerçek Img2Obj CLI
```sh
git submodule update --init --recursive
bash tools/init-characters.sh /path/to/references
```
Girdi klasöründe erdem.png ve ciko.png. Betik gerçek upstream CLI ile iki ayrı başlangıç spec'i üretir; daha sonra context, planning 2x2, blockout doğrulama ve generate. Başlangıç spec'leri final model değildir.
- Blockout: siluet ve oran, 2x2 sentetik görüş hipotezleri. 
- Form: parça/bağlantı, anatomik eklemler, karakteristik yüz/aksesuarlar.
- Lookdev: bağımsız malzeme kanalları, texture-ready, gerçek referans karşılaştırması.
- Interaction: yürüyüş, zıplama, uçuş; pivots ve clearance; kullanıcı onayı.
Her fazda kaynak-kare karşılaştırması ve bağımsız görsel kapılar. Skorlar uydurulmaz; üretilmemiş model "hazır" olarak sunulmaz.

## Entegrasyon
Model Stüdyosu bağımsız bir Three.js/GLTFLoader/OrbitControls inceleme sayfasıdır; GLB dosyaları kullanıcı seçimi ile açılır. Img2Obj çıktısı TypeScript Three.js factory olduğundan otomatik GLB/iskelet animasyonu vaadi yok. Factory adapter ayrıca hazırlanacak; GLB export mümkünse skinned rig ve klipler doğrulanır. Oyunda v0.8 kontrol, sabit süratli uçuş, engel ve soru ekranı korunur.
- Fisheye: upstream subject-locked overscan ve lens postprocess.
- Parallax: sabit keşif dünyası; yalnız görünüm dışındaki dekor havuzu ve uzak katmanlar için, kapı/çarpışmalar taşınmaz.
- Particles/clouds: seeded bounded instancing, fade ve shared lighting; cloud depth occlusion.
Sayısal kaynak örnekleri test edilebilir: `node upstream/mengto/<skill>/examples/check.mjs`. Bu testler final oyunun GPU/telefon veya görsel kalite testi değildir.
