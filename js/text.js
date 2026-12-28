// Every text the user sees, in English and Turkish.
(() => {
  const words = (n) => `${n} ${n === 1 ? 'word' : 'words'}`;

  const en = {
    tagline: 'Your magical word journey', explorer: 'Word Explorer', level: (n) => `Level ${n}`, toNextLevel: (a, b) => `${a} / ${b} stars`,
    home: 'Home', library: 'Magic Library', cards: 'Card Cottage', garden: 'Memory Garden', desk: 'Explorer’s Desk', map: 'Adventure Gate', progress: 'Observatory', bazaar: 'Dream Bazaar',
    librarySub: 'My words', cardsSub: 'Cards and game', gardenSub: 'Reviews', deskSub: 'Add new word', mapSub: 'Journey map', progressSub: 'My progress', bazaarSub: 'Themes and settings',
    back: 'Back', streak: (n) => `${n} day streak`, starsLabel: 'Stars', gemsLabel: 'Days you reached your goal',
    morning: 'Good morning, Explorer!', afternoon: 'Good afternoon, Explorer!', evening: 'Good evening, Explorer!',
    cheer: 'Every word you learn makes your world brighter!', firstWord: 'Write your first word at the Explorer’s Desk.', reviewWaiting: (n) => `${words(n)} are waiting for you in the Memory Garden.`,
    todayGoal: 'Today’s goal', words: 'words', word: words, keepGoing: 'Keep going! You’re doing great.', startToday: 'Your first word of the day is waiting.', goalReached: 'Goal reached! See you tomorrow.', addWords: 'Add words',
    yourJourney: 'Your journey', regions: ['Whispering Woods', 'Crystal Lake', 'Castle Hill', 'Starlit Valley', 'Eternal Peaks'], locked: 'Locked', complete: 'Complete', youAreHere: 'You are here', steps: (a, b) => `${a} of ${b} days`, starsOf: (n) => `${n} of 3 stars`,
    journeyRule: 'Each day you reach your goal is one step. A missed day never takes anything back.',
    upcoming: 'Upcoming reviews', yesterday: 'Yesterday’s words', lastDay: (day) => `Words from ${day}`, fiveDay: '5-day review', unsure: 'Not sure yet', review: 'Review', resume: 'Continue', again: 'Again', nothingYet: 'None yet', inDays: (n) => (n === 1 ? 'In 1 day' : `In ${n} days`),
    addTitle: 'Add a new word', english: 'English word', turkish: 'Turkish meaning', example: 'Example (optional)', group: 'Group', noGroup: 'No group', newGroup: 'New group…', newGroupName: 'Name of the new group', save: 'Save word', saveChanges: 'Save changes', cancel: 'Cancel', remove: 'Delete', edit: 'Edit',
    todayCount: (n, goal) => `${n}/${goal} words today`, saved: (word) => `“${word}” is in your library.`, exists: (word, tr) => `You already have “${word}”: ${tr}`, writeEnglish: 'Write the English word first.', writeTurkish: 'Write the Turkish meaning too.',
    groups: { daily: 'Daily life', computer: 'Computer', food: 'Food', '': 'Other words' },
    search: 'Search your words', emptyLibrary: 'Your library is empty', emptyLibraryText: 'Every word you write becomes a book on these shelves.', noMatch: 'No word matches your search.', pickBook: 'Pick a book to open it.', unsureBadge: 'Not sure yet', editTitle: 'Edit word', deleted: (word) => `“${word}” was deleted.`, undo: 'Undo',
    studyTab: 'Cards', gameTab: 'Matching game', askTurkish: 'What is it in Turkish?', askEnglish: 'What is it in English?', flip: 'Flip the card', showAnswer: 'Show the answer', dontKnow: 'I don’t know', notSure: 'I’m not sure', know: 'I know this!', previous: 'Previous card',
    keys: 'Space shows the answer. Then 1, 2 or 3 answers.', noDeck: 'Which cards do you want to study?', deckDone: 'You finished this deck!', allKnown: 'You knew every card.', someUnsure: (n) => `${words(n)} will come back until you are sure.`, studyUnsure: 'Study the unsure ones',
    gameNeeds: (n) => `Write ${n} more ${n === 1 ? 'word' : 'words'} to play the matching game.`, closedCard: 'Face-down card', playAgain: 'Play again', gameWon: 'You found every pair!',
    gardenRule: 'Only the words from one day, shuffled and asked both ways.', startReview: 'Start review', nothingToReview: 'Nothing to review today', nothingToReviewText: 'The words you write today will be asked here tomorrow.', reviewedToday: 'Today’s review is done. Well done!', unsureText: 'They return until you are sure.', unsureEmpty: 'Cards you are not sure of gather here.', fiveDayReady: (n) => `${words(n)} are ready.`, fiveDayStart: 'Starts with your first word.',
    totalWords: 'Total words', known: 'Sure of', goalDays: 'Days on target', ranges: { day: 'Today', week: 'This week', month: 'This month' }, wordsAdded: 'Words you added', byGroup: 'By group', weekOf: (from) => `From ${from}`,
    season: 'Season', seasons: { spring: 'Spring', summer: 'Summer', autumn: 'Autumn', winter: 'Winter' }, timeOfDay: 'Time of day', times: { auto: 'Like my clock', day: 'Day', night: 'Night' }, weather: 'Weather', weathers: { clear: 'Clear', rain: 'Rain', snow: 'Snow' },
    dailyGoal: 'Daily goal', dailyGoalText: 'How many words do you want to learn each day?', less: 'One fewer', more: 'One more', language: 'Language', backup: 'Backup', backupText: 'Your words are saved in this browser on this computer. Save a copy from time to time.', exportFile: 'Save a copy', importFile: 'Load a copy', imported: (n) => `${words(n)} added from the copy.`, importFailed: 'This file is not a Wordly copy.',
    saveFailed: 'The last change could not be saved. Check your connection and try again.', loadFailed: 'Your words cannot be reached. Reload the page.', noStorage: 'Your words cannot be saved here. Open the page while signed in to your Claude account.', loading: 'Opening your world…',
  };

  const tr = {
    tagline: 'Sihirli kelime yolculuğun', explorer: 'Kelime Kâşifi', level: (n) => `Seviye ${n}`, toNextLevel: (a, b) => `${a} / ${b} yıldız`,
    home: 'Ana sayfa', library: 'Sihirli Kütüphane', cards: 'Kart Kulübesi', garden: 'Hafıza Bahçesi', desk: 'Kâşifin Masası', map: 'Macera Kapısı', progress: 'Gözlemevi', bazaar: 'Düş Pazarı',
    librarySub: 'Kelimelerim', cardsSub: 'Kartlar ve oyun', gardenSub: 'Tekrarlar', deskSub: 'Kelime ekle', mapSub: 'Yolculuk haritası', progressSub: 'İlerlemem', bazaarSub: 'Görünüm ve ayarlar',
    back: 'Dünyaya dön', streak: (n) => `${n} gün üst üste`, starsLabel: 'Yıldız', gemsLabel: 'Hedefine ulaştığın gün',
    morning: 'Günaydın, kâşif!', afternoon: 'İyi günler, kâşif!', evening: 'İyi akşamlar, kâşif!',
    cheer: 'Öğrendiğin her kelime dünyanı aydınlatır!', firstWord: 'İlk kelimeni Kâşifin Masası’nda yaz.', reviewWaiting: (n) => `${n} kelime Hafıza Bahçesi’nde seni bekliyor.`,
    todayGoal: 'Bugünkü hedef', words: 'kelime', word: (n) => `${n} kelime`, keepGoing: 'Böyle devam! Harika gidiyorsun.', startToday: 'Günün ilk kelimesi seni bekliyor.', goalReached: 'Hedefe ulaştın! Yarın görüşürüz.', addWords: 'Kelime ekle',
    yourJourney: 'Yolculuğun', regions: ['Fısıltı Ormanı', 'Kristal Göl', 'Kale Tepesi', 'Yıldız Vadisi', 'Sonsuz Doruklar'], locked: 'Kilitli', complete: 'Tamamlandı', youAreHere: 'Buradasın', steps: (a, b) => `${b} günün ${a} tanesi`, starsOf: (n) => `3 yıldızdan ${n}`,
    journeyRule: 'Hedefine ulaştığın her gün bir adım. Kaçırdığın gün hiçbir şeyi geri almaz.',
    upcoming: 'Sıradaki tekrarlar', yesterday: 'Dünkü kelimeler', lastDay: (day) => `${day} kelimeleri`, fiveDay: '5 günlük tekrar', unsure: 'Emin olmadıklarım', review: 'Başla', resume: 'Devam et', again: 'Yeniden', nothingYet: 'Henüz yok', inDays: (n) => `${n} gün sonra`,
    addTitle: 'Yeni kelime ekle', english: 'İngilizcesi', turkish: 'Türkçesi', example: 'Örnek cümle (istersen)', group: 'Grup', noGroup: 'Grup yok', newGroup: 'Yeni grup…', newGroupName: 'Yeni grubun adı', save: 'Kelimeyi kaydet', saveChanges: 'Değişikliği kaydet', cancel: 'Vazgeç', remove: 'Sil', edit: 'Düzenle',
    todayCount: (n, goal) => `Bugün ${n}/${goal} kelime`, saved: (word) => `“${word}” kütüphanene eklendi.`, exists: (word, meaning) => `“${word}” zaten var: ${meaning}`, writeEnglish: 'Önce İngilizcesini yaz.', writeTurkish: 'Türkçesini de yaz.',
    groups: { daily: 'Günlük hayat', computer: 'Bilgisayar', food: 'Yemek', '': 'Diğer kelimeler' },
    search: 'Kelimelerinde ara', emptyLibrary: 'Kütüphanen boş', emptyLibraryText: 'Yazdığın her kelime bu raflarda bir kitap olur.', noMatch: 'Aramana uyan kelime yok.', pickBook: 'Açmak için bir kitap seç.', unsureBadge: 'Emin değilsin', editTitle: 'Kelimeyi düzenle', deleted: (word) => `“${word}” silindi.`, undo: 'Geri al',
    studyTab: 'Kartlar', gameTab: 'Eşleştirme oyunu', askTurkish: 'Türkçesi neydi?', askEnglish: 'İngilizcesi neydi?', flip: 'Kartı çevir', showAnswer: 'Cevabı göster', dontKnow: 'Bilmiyorum', notSure: 'Emin değilim', know: 'Biliyorum!', previous: 'Önceki kart',
    keys: 'Boşluk cevabı gösterir. Sonra 1, 2 ya da 3 ile cevapla.', noDeck: 'Hangi kartları çalışmak istersin?', deckDone: 'Bu desteyi bitirdin!', allKnown: 'Bütün kartları bildin.', someUnsure: (n) => `${n} kelime emin olana kadar geri gelecek.`, studyUnsure: 'Emin olmadıklarımı çalış',
    gameNeeds: (n) => `Oyun için ${n} kelime daha yaz.`, closedCard: 'Kapalı kart', playAgain: 'Yeniden oyna', gameWon: 'Bütün çiftleri buldun!',
    gardenRule: 'Sadece tek günün kelimeleri, karışık sırayla ve iki yönlü.', startReview: 'Tekrara başla', nothingToReview: 'Bugün tekrar yok', nothingToReviewText: 'Bugün yazdığın kelimeler yarın burada sorulacak.', reviewedToday: 'Bugünkü tekrar bitti. Aferin!', unsureText: 'Emin olana kadar geri gelirler.', unsureEmpty: 'Emin olmadığın kartlar burada birikir.', fiveDayReady: (n) => `${n} kelime hazır.`, fiveDayStart: 'İlk kelimenle başlar.',
    totalWords: 'Toplam kelime', known: 'Emin olduğum', goalDays: 'Hedefe ulaştığım gün', ranges: { day: 'Bugün', week: 'Bu hafta', month: 'Bu ay' }, wordsAdded: 'Yazdığın kelimeler', byGroup: 'Gruplara göre', weekOf: (from) => `${from} haftası`,
    season: 'Mevsim', seasons: { spring: 'İlkbahar', summer: 'Yaz', autumn: 'Sonbahar', winter: 'Kış' }, timeOfDay: 'Zaman', times: { auto: 'Saatime göre', day: 'Gündüz', night: 'Gece' }, weather: 'Hava', weathers: { clear: 'Açık', rain: 'Yağmur', snow: 'Kar' },
    dailyGoal: 'Günlük hedef', dailyGoalText: 'Her gün kaç kelime öğrenmek istiyorsun?', less: 'Bir azalt', more: 'Bir artır', language: 'Dil', backup: 'Yedek', backupText: 'Kelimelerin bu bilgisayarda, bu tarayıcıda saklanır. Arada bir kopyasını al.', exportFile: 'Kopya kaydet', importFile: 'Kopya yükle', imported: (n) => `Kopyadan ${n} kelime eklendi.`, importFailed: 'Bu dosya bir Wordly kopyası değil.',
    saveFailed: 'Son değişiklik kaydedilemedi. Bağlantını kontrol edip yeniden dene.', loadFailed: 'Kelimelerine ulaşılamıyor. Sayfayı yenile.', noStorage: 'Kelimelerin burada kaydedilemiyor. Sayfayı Claude hesabınla giriş yaparak aç.', loading: 'Dünyan açılıyor…',
  };

  globalThis.Wordly.text = { en, tr };
})();
