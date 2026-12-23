/* home.js — "Continue where you left off" and "Root of the day". Reads only this browser's own record of lectures and quizzes. */
(function () {
  function get(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  var COURSE = { tc: 'Textile Costing', fd: 'Fabric Design', wc: 'Weaving Calculations', gr: 'Arabic Grammar' };

  function cont(box) {
    var visits = [], done = 0, sum = 0, i, k, m, v;
    try {
      for (i = 0; i < localStorage.length; i++) {
        k = localStorage.key(i);
        if ((m = /^visit:([a-z]{2})(\d+)$/.exec(k)) && COURSE[m[1]] && (v = get(k))) {
          var url = v.url || (window.URLS && window.URLS[m[1] + m[2]]);
          if (url && v.title) visits.push({ c: m[1], t: v.title, u: url, w: v.last || 0 });
        } else if (/^quiz:[a-z]+\d+:\d$/.test(k) && (v = get(k)) && v.best != null) { done++; sum += v.best; }
      }
    } catch (e) { return; }
    if (!visits.length) return;
    visits.sort(function (a, b) { return b.w - a.w; });
    var x = visits[0], rest = visits.slice(1, 4);
    box.innerHTML = '<div><h2>Continue where you left off</h2><p><a class="go" href="' + esc(x.u) + '">' + esc(x.t) + '</a><span>' + COURSE[x.c] + '</span></p></div>' +
      (rest.length ? '<div><h3>Before that</h3><ul>' + rest.map(function (r) { return '<li><a href="' + esc(r.u) + '">' + esc(r.t) + '</a></li>'; }).join('') + '</ul></div>' : '') +
      (done ? '<div><h3>Quizzes</h3><p>' + done + ' done, average best score ' + Math.round(sum / done) + '%. <a href="/account/">See my progress</a></p></div>' : '');
    box.hidden = false;
  }

  var ROOTS = [["r-hh-m","ر ح م","to show mercy and compassion","﴿اِلَّا مَنْ رَّحِمَ رَبُّكَ﴾","Hūd 11:119",["رحم","رحمت","رحیم","رحمٰن"]],["ain-l-m","ع ل م","to know, to perceive the reality of something","﴿وَقُلْ رَّبِّ زِدْنِيْ عِلْمًا﴾","Ṭā Hā 20:114",["علم، علمی","عالم، علماء","عالَم، عالمی","تعلیم","تعلم، متعلم"]],["sh-k-r","ش ک ر","to recognise someone's favour and give thanks","﴿لَئِنْ شَكَرْتُمْ لَاَزِيْدَنَّكُمْ﴾","Ibrāhīm 14:7",["شکر","شاکر","شکور","مشکور","تشکر"]],["h-d-y","ھ د ی","to guide, to show the way","﴿اِهْدِنَا الصِّرَاطَ الْمُسْتَقِيْمَ﴾","Al-Fātiḥah 1:6",["ہدایت","ہادی","ہدیہ"]],["ss-b-r","ص ب ر","to remain steadfast, to endure","﴿وَاصْبِرْ وَمَا صَبْرُكَ اِلَّا بِاللّٰهِ﴾","An-Naḥl 16:127",["صبر","صابر، صابرین"]],["n-w-r","ن و ر","to be bright, to shine","﴿اَللّٰهُ نُوْرُ السَّمٰوٰتِ وَالْاَرْضِ﴾","An-Nūr 24:35",["نور، نورانی، انوار","نار","منارہ، مینار","منیر","تنویر، منور"]],["gh-f-r","غ ف ر","to cover; hence to pardon a sin, to forgive","﴿اِنَّ اللّٰهَ يَغْفِرُ الذُّنُوْبَ جَمِيْعًا اِنَّهُۥ هُوَ الْغَفُوْرُ الرَّحِيْمُ﴾","Az-Zumar 39:53",["مغفرت، غفران","غفور، غفار","استغفار"]],["ain-d-l","ع د ل","to treat equally; to act justly","﴿اِنَّ اللّٰهَ يَاْمُرُ بِالْعَدْلِ وَالْاِحْسَانِ﴾","An-Naḥl 16:90",["عدل","اعتدال، معتدل"]],["r-z-q","ر ز ق","to grant a continuing gift, to bestow","﴿وَمِمَّا رَزَقْنٰهُمْ يُنْفِقُوْنَ﴾","Al-Baqarah 2:3",["رزق","رازق","رزاق"]],["s-l-m","س ل م","to be safe and sound","﴿وَقَدْ كَانُوْا يُدْعَوْنَ اِلَي السُّجُوْدِ وَهُمْ سٰلِمُوْنَ﴾","Al-Qalam 68:43",["سلامت، سلامتی","سالم","سلیم","سلام","اسلام"]],["q-r-b","ق ر ب","to be near","﴿وَلَا تَقْرَبَا هٰذِهِ الشَّجَرَةَ﴾","Al-Baqarah 2:35",["قرب، قربت","قریب","قربان، قربانی","تقریب","مقرب"]],["hh-m-d","ح م د","to praise someone for his excellence and his beneficence","﴿اَلْحَمْدُ لِلّٰهِ رَبِّ الْعٰلَمِيْنَ﴾","Al-Fātiḥah 1:2",["حمد","حمید","حامد","محمود","محمد"]],["t-w-b","ت و ب","to turn, to return","﴿تُوْبُوْٓا اِلَي اللّٰهِ تَوْبَةً نَّصُوْحًا﴾","At-Taḥrīm 66:8",["توبہ، تائب","توّاب"]],["b-r-k","ب ر ک","to settle firmly; hence to possess abiding good and blessing","﴿لَفَتَحْنَا عَلَيْهِمْ بَرَكٰتٍ مِّنَ السَّمَآءِ وَالْاَرْضِ﴾","Al-Aʿrāf 7:96",["برکت، برکات","مبارک","تبرک، متبرک"]],["ss-d-q","ص د ق","to speak the truth, to make true","﴿رِجَالٌ صَدَقُوْا مَا عَاهَدُوا اللّٰهَ عَلَيْهِ﴾","Al-Aḥzāb 33:23",["صادق","صدق","صدیق","صدقہ","تصدیق"]],["kh-l-q","خ ل ق","to create, to bring into existence from nothing","﴿اِقْرَاْ بِاسْمِ رَبِّكَ الَّذِيْ خَلَقَ﴾","Al-ʿAlaq 96:1",["خلق","خالق","خلّاق","اخلاق","تخلیق"]],["hh-k-m","ح ک م","to decide firmly, to give judgement","﴿وَاِذَا حَكَمْتُمْ بَيْنَ النَّاسِ اَنْ تَحْكُمُوْا بِالْعَدْلِ﴾","An-Nisāʾ 4:58",["حکم، احکام","حاکم","حکمت","حکیم","محکم"]],["n-ss-r","ن ص ر","to help someone","﴿اِنْ تَنْصُرُوا اللّٰهَ يَنْصُرْكُمْ وَيُثَبِّتْ اَقْدَامَكُمْ﴾","Muḥammad 47:7",["نصر، نصرت","ناصر","انصار","نصیر","منصور"]],["f-ss-l","ف ص ل","to separate two things; to decide","﴿فَلَمَّا فَصَلَ طَالُوْتُ بِالْجُنُوْدِ﴾","Al-Baqarah 2:249",["فصل","تفصیل"]],["q-l-b","ق ل ب","to turn a thing from one state to another","﴿وَاِلَيْهِ تُقْلَبُوْنَ﴾","Al-ʿAnkabūt 29:21",["قلب","انقلاب، انقلابی"]],["s-m-ain","س م ع","to hear and understand something","﴿سَمِعْنَا وَاَطَعْنَا﴾","Al-Baqarah 2:285",["سماع","سمع","سمیع"]],["b-ss-r","ب ص ر","to see, to perceive by seeing","﴿فَبَصُرَتْ بِهِۦ عَنْ جُنُبٍ﴾","Al-Qaṣaṣ 28:11",["بصارت","بصر","بصیر","بصیرت","تبصرہ، مبصّر"]],["n-z-l","ن ز ل","to descend, to alight","﴿نَزَلَ بِهِ الرُّوْحُ الْاَمِيْنُ﴾","Ash-Shuʿarāʾ 26:193",["نزول","منزل","تنزیل","تنزّل، تنزلی"]],["w-k-l","و ک ل","to entrust a matter to someone","﴿حَسْبُنَا اللّٰهُ وَنِعْمَ الْوَكِيْلُ﴾","Āl ʿImrān 3:173",["وکیل","موکل","توکل، متوکل"]],["a-m-n","ا م ن","to be at ease, to be safe; to trust someone","﴿هَلْ اٰمَنُكُمْ عَلَيْهِ اِلَّا كَمَآ اَمِنْتُكُمْ عَلٰٓى اَخِيْهِ مِنْ قَبْلُ﴾","Yūsuf 12:64",["امن","امانت","امین","ایمان","مومن"]],["w-ain-d","و ع د","to promise","﴿وَعَدَ اللّٰهُ الَّذِيْنَ اٰمَنُوْا وَعَمِلُوا الصّٰلِحٰتِ﴾","Al-Māʾidah 5:9",["وعدہ","وعید","میعاد"]],["ss-l-hh","ص ل ح","to be sound, to be right, to be righteous","﴿اِنَّ الَّذِيْنَ اٰمَنُوْا وَعَمِلُوا الصّٰلِحٰتِ﴾","Al-Bayyinah 98:7",["صلاح، صلاحیت","صالح","صلح","مصالحت، مصالحتی","اصلاح"]],["n-dh-r","ن ذ ر","to make a vow","﴿اِنِّيْ نَذَرْتُ لِلرَّحْمٰنِ صَوْمًا﴾","Maryam 19:26",["نذر","نذیر"]],["j-z-y","ج ز ی","to discharge a due, to recompense","﴿وَاتَّقُوْا يَوْمًا لَّا تَجْزِيْ نَفْسٌ عَنْ نَّفْسٍ شَيْئًا﴾","Al-Baqarah 2:48",["جزا","جزیہ"]]];
  function root(box) {
    var d = new Date(), r = ROOTS[Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5) % ROOTS.length];
    box.innerHTML = '<div class="rt" lang="ar" dir="rtl">' + r[1] + '</div><div class="rb"><h2>Root of the day</h2><p>' + esc(r[2]) + '</p>' +
      '<p class="rq" lang="ar" dir="rtl">' + r[3] + '</p><p class="rr">' + esc(r[4]) + '</p>' +
      (r[5].length ? '<p class="ru">In Urdu: <span lang="ur" dir="rtl">' + r[5].join('، ') + '</span></p>' : '') +
      '<p><a href="/roots/en/' + r[0] + '/">Read the full entry</a> &nbsp; <a href="/roots/ur/' + r[0] + '/" lang="ur" class="ul">اردو میں پڑھیں</a></p></div>';
    box.hidden = false;
  }
  function run() {
    var c = document.getElementById('rz-continue'), r = document.getElementById('rz-root');
    if (c) cont(c); if (r) root(r);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
