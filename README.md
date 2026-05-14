# 🎓 AÖF Pro - Gelişmiş Sınav Yönetim ve Atama Sistemi

Bu proje, açıköğretim ve benzeri geniş çaplı sınav organizasyonlarının dijital ortamda **kusursuz, adil ve hatasız** bir şekilde yönetilebilmesi için geliştirilmiş profesyonel bir Full-Stack otomasyon sistemidir. 

Gerçek dünya senaryoları ve ÖSYM/AÖF standartları baz alınarak, modern web teknolojileri ile sıfırdan inşa edilmiştir.

## 🚀 Kullanılan Teknolojiler (Tech Stack)
* **Frontend:** Next.js (App Router), TypeScript, Tailwind CSS
* **Backend:** .NET Core Web API (C#), Entity Framework Core
* **Veritabanı:** MS SQL Server (Relational Database Design)
* **Mimari Yapı:** N-Tier Architecture, RESTful API Design

## 🌟 Öne Çıkan Özellikler ve Algoritmik Zeka

### 1. Gelişmiş "Load Balancing" (Dengeli Dağılım) Algoritması
Sınav atamaları yapılırken öğrenciler binalara rastgele değil, binaların doluluk oranlarına göre eşit (dengeli) şekilde dağıtılır. Bu sayede hiçbir binada gereksiz yığılma yaşanmaz.

### 2. Saf ve Karma (Havuz) Sınıf Mantığı
* **Saf Sınıflar:** Aynı sayıda sınava girecek (Örn: Sadece 3 dersten sınava giren) öğrenciler aynı salonlara atanır. Sınavdan erken çıkanların diğerlerini rahatsız etmesi engellenir.
* **Karma Sınıflar:** Saf sınıflardan artan öğrenciler, kapasite israfını önlemek adına matematiksel olarak en uygun "Yarım Kalmış" sınıflara kusursuz bir paketleme mantığıyla (Bin Packing) yamanır ve sistem tarafından "Karma Sınıf" olarak flaglenir.

### 3. Engelli Adaylar İçin Altın Standart (Risk ve Erişilebilirlik Yönetimi)
Sistem, engelli adayların atanmasında çok katı kurallar işletir:
* **Öncelik 1:** Engelli adaylar kesinlikle ve her zaman **Zemin Katlara (0. Kat)** atanır.
* **Öncelik 2:** Tüm binaların zemin katları %100 dolarsa, sistem sadece asansörü olan binaları filtreler ve atamayı 5. kat yerine, asansörlü binanın en alt katından (1, 2, 3...) başlayarak yukarı doğru yapar. 

### 4. Profesyonel Admin Paneli ve Raporlama
* Modern, "Endüstri Standardı" UI/UX tasarımı.
* Karanlık Tema (Dark Mode) desteği.
* PDF yazdırma ve gerçek zamanlı doluluk oranlarını gösteren detaylı SQL raporlamaları.
* Gözetmen atamaları, bina/salon kapasite takibi ve sınav oturum yönetimi.

## ⚙️ Kurulum ve Çalıştırma

### Veritabanı (SQL Server)
1. `veritabani.sql` dosyasını SQL Server Management Studio (SSMS) üzerinden çalıştırarak tablo ve örnek verileri anında oluşturabilirsiniz.

### Backend (.NET API)
1. `AOFPro1.API` klasörünü Visual Studio ile açın.
2. `appsettings.json` içindeki veritabanı bağlantı cümlenizi (Connection String) kendi SQL sunucunuza göre güncelleyin.
3. Projeyi çalıştırın (Swagger üzerinden tüm endpointleri test edebilirsiniz).

### Frontend (Next.js)
1. Terminal üzerinden `aof-frontend` klasörüne girin.
2. `npm install` komutu ile paketleri yükleyin.
3. `npm run dev` komutu ile projeyi ayağa kaldırın.
4. Tarayıcınızda `http://localhost:3000` adresine giderek sistemi kullanmaya başlayın.