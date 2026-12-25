/* Klenzer.online Shared 20-Language In-Game Localization Module (i18n.js)
 * Zero dependencies. Auto-detect: ?lang= -> localStorage -> portal SDK -> navigator.language -> en.
 * Exposes window.KlenzerI18n = { lang, dir, LANGUAGES, t, setLang, getLang, translateDOM }.
 */
(function (W, D) {
  'use strict';
  if (W.KlenzerI18n && W.KlenzerI18n._loaded) return;

  var STORAGE_KEY = 'klenzer_lang';

  var LANGUAGES = [
    { code: 'en', name: 'English', native: 'English', flag: '🇺🇸', country: 'Global / US / UK', dir: 'ltr' },
    { code: 'zh', name: 'Chinese', native: '中文', flag: '🇨🇳', country: 'China / Taiwan / Singapore', dir: 'ltr' },
    { code: 'hi', name: 'Hindi', native: 'हिन्दी', flag: '🇮🇳', country: 'India', dir: 'ltr' },
    { code: 'es', name: 'Spanish', native: 'Español', flag: '🇪🇸', country: 'Spain / Mexico / LatAm', dir: 'ltr' },
    { code: 'fr', name: 'French', native: 'Français', flag: '🇫🇷', country: 'France / Canada', dir: 'ltr' },
    { code: 'ar', name: 'Arabic', native: 'العربية', flag: '🇸🇦', country: 'Saudi Arabia / UAE / MENA', dir: 'rtl' },
    { code: 'bn', name: 'Bengali', native: 'বাংলা', flag: '🇧🇩', country: 'Bangladesh / India', dir: 'ltr' },
    { code: 'pt', name: 'Portuguese', native: 'Português', flag: '🇧🇷', country: 'Brazil / Portugal', dir: 'ltr' },
    { code: 'ru', name: 'Russian', native: 'Русский', flag: '🇷🇺', country: 'Russia / CIS', dir: 'ltr' },
    { code: 'ur', name: 'Urdu', native: 'اردو', flag: '🇵🇰', country: 'Pakistan / India', dir: 'rtl' },
    { code: 'id', name: 'Indonesian', native: 'Bahasa Indonesia', flag: '🇮🇩', country: 'Indonesia', dir: 'ltr' },
    { code: 'de', name: 'German', native: 'Deutsch', flag: '🇩🇪', country: 'Germany / Austria / Switzerland', dir: 'ltr' },
    { code: 'ja', name: 'Japanese', native: '日本語', flag: '🇯🇵', country: 'Japan', dir: 'ltr' },
    { code: 'tr', name: 'Turkish', native: 'Türkçe', flag: '🇹🇷', country: 'Turkey', dir: 'ltr' },
    { code: 'vi', name: 'Vietnamese', native: 'Tiếng Việt', flag: '🇻🇳', country: 'Vietnam', dir: 'ltr' },
    { code: 'ko', name: 'Korean', native: '한국어', flag: '🇰🇷', country: 'South Korea', dir: 'ltr' },
    { code: 'it', name: 'Italian', native: 'Italiano', flag: '🇮🇹', country: 'Italy', dir: 'ltr' },
    { code: 'th', name: 'Thai', native: 'ไทย', flag: '🇹🇭', country: 'Thailand', dir: 'ltr' },
    { code: 'pl', name: 'Polish', native: 'Polski', flag: '🇵🇱', country: 'Poland', dir: 'ltr' },
    { code: 'nl', name: 'Dutch', native: 'Nederlands', flag: '🇳🇱', country: 'Netherlands / Belgium', dir: 'ltr' }
  ];

  var LANG_MAP = {};
  for (var i = 0; i < LANGUAGES.length; i++) LANG_MAP[LANGUAGES[i].code] = LANGUAGES[i];

  var KEYS = [
    'play','play now','play again','start','pause','paused','resume','restart','retry','try again','replay',
    'game over','you win','you win!','victory','defeat','level','levels','next level','next','score','best',
    'best score','high score','time','moves','lives','coins','gold','combo','wave','balls','sound','sound on',
    'sound off','music','mute','settings','how to play','controls','tap to start','click to start','loading',
    'continue','back','home','menu','new best','new game','easy','medium','hard','classic','endless','daily',
    'normal','standard','shop','upgrade','sell','hint','undo','clear','submit','free','bonus','reward','watch ad',
    'claim','skip','shuffle','reset','flag','mine','mines','streak','round','rounds','close','cancel','done',
    'ready','yes','no','games','apps','search','all','more free games','no download','share result','select level',
    'level complete!','level clear!','new','popular','featured','ok','language','your turn','best level',
    'tap to flap','tap to drop the block','tower fell!','crashed!','missed!','you made 2048!','daily word',
    'welcome back!','left','right','up','down','system paused','second chance revive','open','locked','unlock',
    'played','questions','win','draw','exit','quit','save','help','info','hold','nice!','perfect','cleared!'
  ];

  // Compact aligned translation arrays (exact same order as KEYS)
  var T = {
    zh: [
      '开始游戏','立即游玩','再玩一次','开始','暂停','已暂停','继续','重新开始','重试','再试一次','重玩',
      '游戏结束','你赢了','你赢了！','胜利','失败','关卡','关卡列表','下一关','下一个','得分','最佳',
      '最高分','最高分','时间','步数','生命','金币','黄金','连击','波次','球数','音效','音效开',
      '音效关','音乐','静音','设置','玩法说明','操作','点击开始','点击开始','加载中',
      '继续','返回','首页','菜单','新纪录','新游戏','简单','中等','困难','经典','无尽','每日',
      '普通','标准','商店','升级','出售','提示','撤销','清除','提交','免费','奖励','奖励','看广告',
      '领取','跳过','洗牌','重置','旗帜','地雷','地雷','连胜','回合','回合','关闭','取消','完成',
      '准备','是','否','游戏','应用','搜索','全部','更多免费游戏','无需下载','分享战绩','选择关卡',
      '关卡完成！','通关成功！','新','热门','精选','确定','语言','轮到你了','最高关卡',
      '点击跳跃','点击放下积木','高塔倒塌！','撞上了！','失误！','你合成了2048！','每日单词',
      '欢迎回来！','左','右','上','下','系统已暂停','复活继续','打开','未解锁','解锁',
      '已玩','问题','胜利','平局','退出','退出','保存','帮助','信息','保留','漂亮！','完美','已清空！'
    ],
    hi: [
      'खेलें','अभी खेलें','फिर खेलें','शुरू करें','रोकें','रुका हुआ','जारी रखें','फिर से शुरू','पुनः प्रयास','फिर कोशिश करें','दोबारा खेलें',
      'गेम ओवर','आप जीते','आप जीत गए!','जीत','हार','लेवल','लेवल','अगला लेवल','अगला','स्कोर','सर्वश्रेष्ठ',
      'बेस्ट स्कोर','उच्च स्कोर','समय','चालें','जीवन','सिक्के','सोना','कॉम्बो','वेव','गेंदें','आवाज़','आवाज़ चालू',
      'आवाज़ बंद','संगीत','म्यूट','सेटिंग्स','कैसे खेलें','नियंत्रण','शुरू करने को टैप करें','शुरू करने को क्लिक करें','लोड हो रहा है',
      'जारी रखें','वापस','होम','मेनू','नया बेस्ट','नया गेम','आसान','मध्यम','कठिन','क्लासिक','अंतहीन','दैनिक',
      'सामान्य','स्टैंडर्ड','दुकान','अपग्रेड','बेचें','हिंट','अनडू','साफ़ करें','सबमिट','मुफ़्त','बोनस','इनाम','विज्ञापन देखें',
      'प्राप्त करें','छोड़ें','शफ़ल','रीसेट','झंडा','माइन','माइन','स्ट्रीक','राउंड','राउंड','बंद करें','रद्द करें','पूर्ण',
      'तैयार','हाँ','नहीं','गेम्स','ऐप्स','खोजें','सभी','और मुफ़्त गेम्स','डाउनलोड नहीं','परिणाम शेयर करें','लेवल चुनें',
      'लेवल पूरा!','लेवल क्लियर!','नया','लोकप्रिय','फ़ीचर्ड','ठीक है','भाषा','आपकी बारी','बेस्ट लेवल',
      'उड़ने को टैप करें','ब्लॉक गिराने को टैप करें','टावर गिर गया!','टक्कर हो गई!','चूक गए!','आपने 2048 बनाया!','दैनिक शब्द',
      'वापस स्वागत है!','बाएँ','दाएँ','ऊपर','नीचे','सिस्टम रुका','दूसरा मौका','खोलें','लॉक है','अनलॉक',
      'खेले गए','सवाल','जीत','ड्रा','बाहर','छोड़ें','सेव','मदद','जानकारी','होल्ड','बढ़िया!','परफेक्ट','क्लियर!'
    ],
    es: [
      'Jugar','Jugar ahora','Jugar de nuevo','Iniciar','Pausa','En pausa','Reanudar','Reiniciar','Reintentar','Intentar de nuevo','Repetir',
      'Fin del juego','¡Ganaste!','¡Ganaste!','Victoria','Derrota','Nivel','Niveles','Siguiente nivel','Siguiente','Puntos','Mejor',
      'Mejor puntuación','Puntuación alta','Tiempo','Movimientos','Vidas','Monedas','Oro','Combo','Oleada','Bolas','Sonido','Sonido activado',
      'Sonido desactivado','Música','Silenciar','Ajustes','Cómo jugar','Controles','Toca para empezar','Haz clic para empezar','Cargando',
      'Continuar','Atrás','Inicio','Menú','Nuevo récord','Nuevo juego','Fácil','Medio','Difícil','Clásico','Infinito','Diario',
      'Normal','Estándar','Tienda','Mejorar','Vender','Pista','Deshacer','Borrar','Enviar','Gratis','Bono','Recompensa','Ver anuncio',
      'Reclamar','Saltar','Mezclar','Restablecer','Bandera','Mina','Minas','Racha','Ronda','Rondas','Cerrar','Cancelar','Listo',
      'Listo','Sí','No','Juegos','Apps','Buscar','Todos','Más juegos gratis','Sin descarga','Compartir resultado','Elegir nivel',
      '¡Nivel completado!','¡Nivel superado!','Nuevo','Popular','Destacado','OK','Idioma','Tu turno','Mejor nivel',
      'Toca para volar','Toca para soltar el bloque','¡La torre cayó!','¡Choque!','¡Fallaste!','¡Llegaste a 2048!','Palabra diaria',
      '¡Bienvenido de nuevo!','Izquierda','Derecha','Arriba','Abajo','Sistema en pausa','Revivir','Abrir','Bloqueado','Desbloquear',
      'Jugados','Preguntas','Victoria','Empate','Salir','Salir','Guardar','Ayuda','Info','Mantener','¡Bien!','¡Perfecto!','¡Superado!'
    ],
    fr: [
      'Jouer','Jouer maintenant','Rejouer','Démarrer','Pause','En pause','Reprendre','Recommencer','Réessayer','Réessayer','Rejouer',
      'Partie terminée','Gagné !','Gagné !','Victoire','Défaite','Niveau','Niveaux','Niveau suivant','Suivant','Score','Meilleur',
      'Meilleur score','Record','Temps','Coups','Vies','Pièces','Or','Combo','Vague','Balles','Son','Son activé',
      'Son coupé','Musique','Muet','Paramètres','Comment jouer','Contrôles','Touchez pour jouer','Cliquez pour jouer','Chargement',
      'Continuer','Retour','Accueil','Menu','Nouveau record','Nouvelle partie','Facile','Moyen','Difficile','Classique','Infini','Quotidien',
      'Normal','Standard','Boutique','Améliorer','Vendre','Indice','Annuler','Effacer','Valider','Gratuit','Bonus','Récompense','Voir une pub',
      'Récupérer','Passer','Mélanger','Réinitialiser','Drapeau','Mine','Mines','Série','Manche','Manches','Fermer','Annuler','Terminé',
      'Prêt','Oui','Non','Jeux','Apps','Rechercher','Tous','Plus de jeux gratuits','Sans téléchargement','Partager le résultat','Choisir un niveau',
      'Niveau terminé !','Niveau réussi !','Nouveau','Populaire','À la une','OK','Langue','À votre tour','Meilleur niveau',
      'Touchez pour voler','Touchez pour poser le bloc','La tour est tombée !','Crash !','Raté !','Vous avez fait 2048 !','Mot du jour',
      'Bon retour !','Gauche','Droite','Haut','Bas','Système en pause','Seconde chance','Ouvrir','Verrouillé','Débloquer',
      'Jouées','Questions','Victoire','Nul','Quitter','Quitter','Enregistrer','Aide','Info','Maintenir','Bien !','Parfait !','Réussi !'
    ],
    ar: [
      'العب','العب الآن','العب مجدداً','ابدأ','إيقاف مؤقت','متوقف مؤقتاً','استئناف','إعادة التشغيل','إعادة المحاولة','حاول مجدداً','إعادة',
      'انتهت اللعبة','لقد فزت','لقد فزت!','فوز','هزيمة','المستوى','المستويات','المستوى التالي','التالي','النقاط','الأفضل',
      'أفضل نتيجة','أعلى نتيجة','الوقت','الحركات','الأرواح','العملات','الذهب','كومبو','الموجة','الكرات','الصوت','الصوت مفعل',
      'الصوت مغلق','الموسيقى','كتم','الإعدادات','طريقة اللعب','التحكم','اضغط للبدء','انقر للبدء','جاري التحميل',
      'متابعة','رجوع','الرئيسية','القائمة','رقم قياسي جديد','لعبة جديدة','سهل','متوسط','صعب','كلاسيكي','لا نهائي','يومي',
      'عادي','قياسي','المتجر','ترقية','بيع','تلميح','تراجع','مسح','إرسال','مجاني','مكافأة','جائزة','شاهد إعلاناً',
      'استلام','تخطي','خلط','إعادة ضبط','علم','لغم','ألغام','سلسلة','جولة','جولات','إغلاق','إلغاء','تم',
      'مستعد','نعم','لا','الألعاب','التطبيقات','بحث','الكل','المزيد من الألعاب المجانية','بدون تحميل','مشاركة النتيجة','اختر المستوى',
      'اكتمل المستوى!','تم تجاوز المستوى!','جديد','شائع','مميز','حسناً','اللغة','دورك','أفضل مستوى',
      'اضغط للقفز','اضغط لإسقاط المكعب','سقط البرج!','اصطدام!','فاتتك!','لقد صنعت 2048!','كلمة اليوم',
      'أهلاً بعودتك!','يسار','يمين','أعلى','أسفل','اللعبة متوقفة','فرصة ثانية','فتح','مقفل','فتح القفل',
      'مباريات','أسئلة','فوز','تعادل','خروج','إنهاء','حفظ','مساعدة','معلومات','تثبيت','رائع!','ممتاز!','مكتمل!'
    ],
    bn: [
      'খেলুন','এখনই খেলুন','আবার খেলুন','শুরু','বিরতি','বিরতি','চালিয়ে যান','পুনরায় শুরু','আবার চেষ্টা','আবার চেষ্টা করুন','রিপ্লে',
      'গেম ওভার','আপনি জিতেছেন','আপনি জিতেছেন!','বিজয়','পরাজয়','লেভেল','লেভেলসমূহ','পরবর্তী লেভেল','পরবর্তী','স্কোর','সেরা',
      'সেরা স্কোর','সর্বোচ্চ স্কোর','সময়','চাল','জীবন','কয়েন','সোনা','কম্বো','ওয়েভ','বল','সাউন্ড','সাউন্ড চালু',
      'সাউন্ড বন্ধ','মিউজিক','মিউট','সেটিংস','খেলার নিয়ম','কন্ট্রোল','শুরু করতে ট্যাপ করুন','শুরু করতে ক্লিক করুন','লোড হচ্ছে',
      'চালিয়ে যান','ফিরুন','হোম','মেনু','নতুন সেরা','নতুন গেম','সহজ','মাঝারি','কঠিন','ক্লাসিক','অন্তহীন','দৈনিক',
      'সাধারণ','স্ট্যান্ডার্ড','শপ','আপগ্রেড','বিক্রি','হিন্ট','আনডু','পরিষ্কার','জমা দিন','ফ্রি','বোনাস','পুরস্কার','বিজ্ঞাপন দেখুন',
      'নিন','এড়িয়ে যান','শাফেল','রিসেট','পতাকা','মাইন','মাইন','স্ট্রিক','রাউন্ড','রাউন্ড','বন্ধ করুন','বাতিল','সম্পন্ন',
      'প্রস্তুত','হ্যাঁ','না','গেমস','অ্যাপস','খুঁজুন','সব','আরো ফ্রি গেমস','ডাউনলোড ছাড়াই','ফলাফল শেয়ার করুন','লেভেল বাছাই',
      'লেভেল সম্পূর্ণ!','লেভেল ক্লিয়ার!','নতুন','জনপ্রিয়','ফিচার্ড','ঠিক আছে','ভাষা','আপনার পালা','সেরা লেভেল',
      'উড়তে ট্যাপ করুন','ব্লক ফেলতে ট্যাপ করুন','টাওয়ার ভেঙে পড়েছে!','ধাক্কা লেগেছে!','মিস!','আপনি ২০৪৮ বানিয়েছেন!','আজকের শব্দ',
      'স্বাগতম!','বামে','ডানে','উপরে','নিচে','সিস্টেম বিরতিতে','দ্বিতীয় সুযোগ','খুলুন','লক করা','আনলক',
      'খেলা হয়েছে','প্রশ্ন','জয়','ড্র','বাহির','বাদ দিন','সেভ','সাহায্য','তথ্য','হোল্ড','দারুণ!','পারফেক্ট!','ক্লিয়ার!'
    ],
    pt: [
      'Jogar','Jogar agora','Jogar novamente','Iniciar','Pausar','Pausado','Continuar','Reiniciar','Tentar de novo','Tentar novamente','Repetir',
      'Fim de jogo','Você venceu','Você venceu!','Vitória','Derrota','Nível','Níveis','Próximo nível','Próximo','Pontos','Melhor',
      'Melhor pontuação','Recorde','Tempo','Jogadas','Vidas','Moedas','Ouro','Combo','Onda','Bolas','Som','Som ligado',
      'Som desligado','Música','Silenciar','Ajustes','Como jogar','Controles','Toque para começar','Clique para começar','Carregando',
      'Continuar','Voltar','Início','Menu','Novo recorde','Novo jogo','Fácil','Médio','Difícil','Clássico','Infinito','Diário',
      'Normal','Padrão','Loja','Melhorar','Vender','Dica','Desfazer','Limpar','Enviar','Grátis','Bônus','Recompensa','Ver anúncio',
      'Resgatar','Pular','Embaralhar','Redefinir','Bandeira','Mina','Minas','Sequência','Rodada','Rodadas','Fechar','Cancelar','Pronto',
      'Pronto','Sim','Não','Jogos','Apps','Buscar','Todos','Mais jogos grátis','Sem download','Compartilhar resultado','Escolher nível',
      'Nível concluído!','Fase completa!','Novo','Popular','Destaque','OK','Idioma','Sua vez','Melhor nível',
      'Toque para voar','Toque para soltar o bloco','A torre caiu!','Bateu!','Errou!','Você fez 2048!','Palavra do dia',
      'Bem-vindo de volta!','Esquerda','Direita','Cima','Baixo','Jogo pausado','Segunda chance','Abrir','Bloqueado','Desbloquear',
      'Jogados','Perguntas','Vitória','Empate','Sair','Sair','Salvar','Ajuda','Info','Segurar','Boa!','Perfeito!','Concluído!'
    ],
    ru: [
      'Играть','Играть сейчас','Играть снова','Старт','Пауза','Пауза','Продолжить','Заново','Повторить','Попробовать снова','Повтор',
      'Игра окончена','Победа','Вы выиграли!','Победа','Поражение','Уровень','Уровни','След. уровень','Далее','Счёт','Лучший',
      'Лучший счёт','Рекорд','Время','Ходы','Жизни','Монеты','Золото','Комбо','Волна','Шары','Звук','Звук вкл',
      'Звук выкл','Музыка','Без звука','Настройки','Как играть','Управление','Нажмите для старта','Кликните для старта','Загрузка',
      'Продолжить','Назад','Главная','Меню','Новый рекорд','Новая игра','Легко','Средне','Сложно','Классика','Бесконечный','Ежедневная',
      'Обычный','Стандарт','Магазин','Улучшить','Продать','Подсказка','Отмена','Очистить','Готово','Бесплатно','Бонус','Награда','Смотреть рекламу',
      'Забрать','Пропустить','Перемешать','Сброс','Флаг','Мина','Мины','Серия','Раунд','Раунды','Закрыть','Отмена','Готово',
      'Готово','Да','Нет','Игры','Приложения','Поиск','Все','Ещё бесплатные игры','Без скачивания','Поделиться результатом','Выбор уровня',
      'Уровень пройден!','Этап пройден!','Новое','Популярное','Лучшее','ОК','Язык','Ваш ход','Лучший уровень',
      'Нажмите, чтобы лететь','Нажмите, чтобы сбросить блок','Башня упала!','Столкновение!','Мимо!','Вы собрали 2048!','Слово дня',
      'С возвращением!','Влево','Вправо','Вверх','Вниз','Игра на паузе','Второй шанс','Открыть','Закрыто','Открыть',
      'Сыграно','Вопросы','Победа','Ничья','Выход','Выйти','Сохранить','Помощь','Инфо','Держать','Отлично!','Идеально!','Очищено!'
    ],
    ur: [
      'کھیلیں','ابھی کھیلیں','دوبارہ کھیلیں','شروع کریں','روکیں','رکا ہوا','جاری رکھیں','دوبارہ شروع','پھر کوشش کریں','دوبارہ کوشش کریں','ری پلے',
      'گیم اوور','آپ جیت گئے','آپ جیت گئے!','فتح','شکست','لیول','لیولز','اگلا لیول','اگلا','اسکور','بہترین',
      'بہترین اسکور','ہائی اسکور','وقت','چالیں','زندگیاں','سکے','سونا','کومبو','ویو','گیندیں','آواز','آواز آن',
      'آواز آف','میوزک','میوٹ','سیٹنگز','کیسے کھیلیں','کنٹرولز','شروع کرنے کو ٹیپ کریں','شروع کرنے کو کلک کریں','لوڈ ہو رہا ہے',
      'جاری رکھیں','واپس','ہوم','مینو','نیا ریکارڈ','نیا گیم','آسان','درمیانہ','مشکل','کلاسک','لامحدود','روزانہ',
      'عام','اسٹینڈرڈ','دکان','اپگریڈ','بیچیں','اشارہ','انڈو','صاف کریں','جمع کریں','مفت','بونس','انعام','اشتہار دیکھیں',
      'حاصل کریں','چھوڑیں','شفل','ری سیٹ','جھنڈا','بارودی سرنگ','سرنگیں','اسٹریک','راؤنڈ','راؤنڈز','بند کریں','منسوخ','مکمل',
      'تیار','ہاں','نہیں','گیمز','ایپس','تلاش','سب','مزید مفت گیمز','ڈاؤنلوڈ کے بغیر','نتیجہ شیئر کریں','لیول منتخب کریں',
      'لیول مکمل!','لیول کلیئر!','نیا','مقبول','نمایاں','ٹھیک ہے','زبان','آپ کی باری','بہترین لیول',
      'اڑنے کو ٹیپ کریں','بلاک گرانے کو ٹیپ کریں','ٹاور گر گیا!','ٹکر ہو گئی!','چوک گئے!','آپ نے 2048 بنا لیا!','آج کا لفظ',
      'خوش آمدید!','بائیں','دائیں','اوپر','نیچے','گیم رکا ہوا','دوسرا موقع','کھولیں','لاک ہے','انلاک',
      'کھیلے گئے','سوالات','فتح','ڈرا','باہر','چھوڑیں','محفوظ','مدد','معلومات','ہولڈ','شاباش!','پرفیکٹ!','کلیئر!'
    ],
    id: [
      'Main','Main Sekarang','Main Lagi','Mulai','Jeda','Dijeda','Lanjut','Ulangi','Coba Lagi','Coba Lagi','Ulang',
      'Game Over','Kamu Menang','Kamu Menang!','Menang','Kalah','Level','Level','Level Berikutnya','Berikutnya','Skor','Terbaik',
      'Skor Terbaik','Skor Tertinggi','Waktu','Langkah','Nyawa','Koin','Emas','Kombo','Gelombang','Bola','Suara','Suara Aktif',
      'Suara Mati','Musik','Bisu','Pengaturan','Cara Main','Kontrol','Ketuk untuk Mulai','Klik untuk Mulai','Memuat',
      'Lanjutkan','Kembali','Beranda','Menu','Rekor Baru','Game Baru','Mudah','Sedang','Sulit','Klasik','Tanpa Akhir','Harian',
      'Normal','Standar','Toko','Tingkatkan','Jual','Petunjuk','Urungkan','Hapus','Kirim','Gratis','Bonus','Hadiah','Tonton Iklan',
      'Klaim','Lewati','Acak','Reset','Bendera','Ranjau','Ranjau','Beruntun','Ronde','Ronde','Tutup','Batal','Selesai',
      'Siap','Ya','Tidak','Game','Aplikasi','Cari','Semua','Game Gratis Lainnya','Tanpa Unduh','Bagikan Hasil','Pilih Level',
      'Level Selesai!','Level Tuntas!','Baru','Populer','Unggulan','OK','Bahasa','Giliranmu','Level Terbaik',
      'Ketuk untuk Terbang','Ketuk untuk Jatuhkan Blok','Menara Runtuh!','Tabrakan!','Meleset!','Kamu Mencapai 2048!','Kata Harian',
      'Selamat Datang Kembali!','Kiri','Kanan','Atas','Bawah','Game Dijeda','Kesempatan Kedua','Buka','Terkunci','Buka Kunci',
      'Dimainkan','Pertanyaan','Menang','Seri','Keluar','Berhenti','Simpan','Bantuan','Info','Tahan','Bagus!','Sempurna!','Bersih!'
    ],
    de: [
      'Spielen','Jetzt spielen','Nochmal spielen','Start','Pause','Pausiert','Weiter','Neustart','Nochmal','Erneut versuchen','Wiederholen',
      'Game Over','Gewonnen','Du gewinnst!','Sieg','Niederlage','Level','Level','Nächstes Level','Weiter','Punkte','Beste',
      'Bestwert','Highscore','Zeit','Züge','Leben','Münzen','Gold','Kombo','Welle','Bälle','Ton','Ton an',
      'Ton aus','Musik','Stumm','Einstellungen','Spielanleitung','Steuerung','Tippen zum Starten','Klicken zum Starten','Laden',
      'Weiter','Zurück','Startseite','Menü','Neuer Rekord','Neues Spiel','Leicht','Mittel','Schwer','Klassisch','Endlos','Täglich',
      'Normal','Standard','Shop','Upgrade','Verkaufen','Tipp','Rückgängig','Löschen','Senden','Gratis','Bonus','Belohnung','Werbung ansehen',
      'Abholen','Überspringen','Mischen','Zurücksetzen','Flagge','Mine','Minen','Serie','Runde','Runden','Schließen','Abbrechen','Fertig',
      'Bereit','Ja','Nein','Spiele','Apps','Suchen','Alle','Mehr Gratis-Spiele','Ohne Download','Ergebnis teilen','Level wählen',
      'Level geschafft!','Level gelöst!','Neu','Beliebt','Empfohlen','OK','Sprache','Du bist dran','Bestes Level',
      'Tippen zum Fliegen','Tippen zum Ablegen','Turm gefallen!','Unfall!','Daneben!','Du hast 2048 erreicht!','Tageswort',
      'Willkommen zurück!','Links','Rechts','Oben','Unten','Spiel pausiert','Zweite Chance','Öffnen','Gesperrt','Freischalten',
      'Gespielt','Fragen','Sieg','Unentschieden','Beenden','Verlassen','Speichern','Hilfe','Info','Halten','Super!','Perfekt!','Geschafft!'
    ],
    ja: [
      'プレイ','今すぐプレイ','もう一度','スタート','一時停止','一時停止中','再開','リスタート','リトライ','もう一度挑戦','リプレイ',
      'ゲームオーバー','勝利！','あなたの勝ち！','勝利','敗北','レベル','レベル','次のレベル','次へ','スコア','ベスト',
      'ベストスコア','ハイスコア','時間','手数','ライフ','コイン','ゴールド','コンボ','ウェーブ','ボール','サウンド','サウンドON',
      'サウンドOFF','音楽','ミュート','設定','遊び方','操作方法','タップして開始','クリックして開始','読み込み中',
      '続ける','戻る','ホーム','メニュー','新記録','新しいゲーム','かんたん','ふつう','むずかしい','クラシック','エンドレス','デイリー',
      'ノーマル','スタンダード','ショップ','強化','売る','ヒント','戻す','クリア','送信','無料','ボーナス','報酬','広告を見る',
      '受け取る','スキップ','シャッフル','リセット','旗','地雷','地雷','連勝','ラウンド','ラウンド','閉じる','キャンセル','完了',
      '準備完了','はい','いいえ','ゲーム','アプリ','検索','すべて','他の無料ゲーム','ダウンロード不要','結果をシェア','レベル選択',
      'レベルクリア！','クリア！','新着','人気','おすすめ','OK','言語','あなたの番','最高レベル',
      'タップで飛ぶ','タップでブロックを落とす','タワーが倒れた！','クラッシュ！','ミス！','2048達成！','今日の単語',
      'おかえりなさい！','左','右','上','下','一時停止中','復活チャンス','開く','ロック中','アンロック',
      'プレイ回数','問題','勝ち','引き分け','終了','やめる','保存','ヘルプ','情報','ホールド','ナイス！','パーフェクト！','クリア！'
    ],
    tr: [
      'Oyna','Şimdi Oyna','Tekrar Oyna','Başlat','Duraklat','Duraklatıldı','Devam Et','Yeniden Başlat','Tekrar Dene','Tekrar Dene','Tekrarla',
      'Oyun Bitti','Kazandın','Kazandın!','Zafer','Yenilgi','Seviye','Seviyeler','Sonraki Seviye','İleri','Skor','En İyi',
      'En İyi Skor','Yüksek Skor','Süre','Hamle','Can','Altın','Altın','Kombo','Dalga','Toplar','Ses','Ses Açık',
      'Ses Kapalı','Müzik','Sessiz','Ayarlar','Nasıl Oynanır','Kontroller','Başlamak için dokun','Başlamak için tıkla','Yükleniyor',
      'Devam','Geri','Ana Sayfa','Menü','Yeni Rekor','Yeni Oyun','Kolay','Orta','Zor','Klasik','Sonsuz','Günlük',
      'Normal','Standart','Mağaza','Yükselt','Sat','İpucu','Geri Al','Temizle','Gönder','Ücretsiz','Bonus','Ödül','Reklam İzle',
      'Al','Atla','Karıştır','Sıfırla','Bayrak','Mayın','Mayınlar','Seri','Tur','Turlar','Kapat','İptal','Tamam',
      'Hazır','Evet','Hayır','Oyunlar','Uygulamalar','Ara','Tümü','Daha Fazla Ücretsiz Oyun','İndirme Yok','Sonucu Paylaş','Seviye Seç',
      'Seviye Tamamlandı!','Bölüm Geçildi!','Yeni','Popüler','Öne Çıkan','Tamam','Dil','Senin Sıran','En İyi Seviye',
      'Uçmak için dokun','Bloku bırakmak için dokun','Kule yıkıldı!','Çarptın!','Kaçırdın!','2048 yaptın!','Günün Kelimesi',
      'Tekrar hoş geldin!','Sol','Sağ','Yukarı','Aşağı','Oyun Duraklatıldı','İkinci Şans','Aç','Kilitli','Kilidi Aç',
      'Oynanan','Sorular','Zafer','Berabere','Çıkış','Çık','Kaydet','Yardım','Bilgi','Tut','Harika!','Mükemmel!','Temiz!'
    ],
    vi: [
      'Chơi','Chơi ngay','Chơi lại','Bắt đầu','Tạm dừng','Đã tạm dừng','Tiếp tục','Chơi lại từ đầu','Thử lại','Thử lại','Phát lại',
      'Hết lượt','Bạn thắng','Bạn đã thắng!','Chiến thắng','Thất bại','Màn','Màn chơi','Màn tiếp theo','Tiếp','Điểm','Cao nhất',
      'Điểm cao nhất','Kỷ lục','Thời gian','Nước đi','Mạng','Xu','Vàng','Combo','Đợt','Bóng','Âm thanh','Bật âm thanh',
      'Tắt âm thanh','Nhạc','Tắt tiếng','Cài đặt','Cách chơi','Điều khiển','Chạm để bắt đầu','Nhấn để bắt đầu','Đang tải',
      'Tiếp tục','Quay lại','Trang chủ','Menu','Kỷ lục mới','Trò mới','Dễ','Trung bình','Khó','Cổ điển','Vô tận','Hàng ngày',
      'Bình thường','Tiêu chuẩn','Cửa hàng','Nâng cấp','Bán','Gợi ý','Hoàn tác','Xóa','Gửi','Miễn phí','Thưởng','Phần thưởng','Xem quảng cáo',
      'Nhận','Bỏ qua','Xáo trộn','Đặt lại','Cờ','Mìn','Mìn','Chuỗi','Vòng','Vòng','Đóng','Hủy','Xong',
      'Sẵn sàng','Có','Không','Trò chơi','Ứng dụng','Tìm kiếm','Tất cả','Thêm trò miễn phí','Không cần tải','Chia sẻ kết quả','Chọn màn',
      'Qua màn!','Hoàn thành màn!','Mới','Phổ biến','Nổi bật','OK','Ngôn ngữ','Lượt của bạn','Màn cao nhất',
      'Chạm để bay','Chạm để thả khối','Tháp đã đổ!','Va chạm!','Hụt rồi!','Bạn đã tạo 2048!','Từ mỗi ngày',
      'Chào mừng trở lại!','Trái','Phải','Lên','Xuống','Đã tạm dừng','Cơ hội thứ hai','Mở','Đã khóa','Mở khóa',
      'Đã chơi','Câu hỏi','Thắng','Hòa','Thoát','Thoát','Lưu','Trợ giúp','Thông tin','Giữ','Tuyệt!','Hoàn hảo!','Xong!'
    ],
    ko: [
      '플레이','지금 플레이','다시 플레이','시작','일시정지','일시정지됨','계속','재시작','재시도','다시 시도','리플레이',
      '게임 오버','승리','승리했습니다!','승리','패배','레벨','레벨','다음 레벨','다음','점수','최고',
      '최고 점수','하이스코어','시간','이동','생명','코인','골드','콤보','웨이브','공','사운드','사운드 켜기',
      '사운드 끄기','음악','음소거','설정','게임 방법','조작법','탭하여 시작','클릭하여 시작','로딩 중',
      '계속','뒤로','홈','메뉴','신기록','새 게임','쉬움','보통','어려움','클래식','무한','일일',
      '보통','스탠다드','상점','업그레이드','판매','힌트','실행 취소','지우기','제출','무료','보너스','보상','광고 보기',
      '받기','건너뛰기','섞기','초기화','깃발','지뢰','지뢰','연승','라운드','라운드','닫기','취소','완료',
      '준비','예','아니오','게임','앱','검색','전체','더 많은 무료 게임','설치 없음','결과 공유','레벨 선택',
      '레벨 클리어!','클리어!','신규','인기','추천','확인','언어','내 차례','최고 레벨',
      '탭하여 점프','탭하여 블록 놓기','타워가 무너졌어요!','충돌!','놓쳤어요!','2048 달성!','오늘의 단어',
      '다시 오신 걸 환영해요!','왼쪽','오른쪽','위','아래','일시정지됨','부활 찬스','열기','잠김','잠금 해제',
      '플레이 수','질문','승리','무승부','나가기','종료','저장','도움말','정보','홀드','좋아요!','완벽해요!','완료!'
    ],
    it: [
      'Gioca','Gioca ora','Gioca ancora','Inizia','Pausa','In pausa','Riprendi','Ricomincia','Riprova','Riprova','Rigioca',
      'Game Over','Hai vinto','Hai vinto!','Vittoria','Sconfitta','Livello','Livelli','Prossimo livello','Avanti','Punti','Migliore',
      'Miglior punteggio','Record','Tempo','Mosse','Vite','Monete','Oro','Combo','Ondata','Palline','Audio','Audio attivo',
      'Audio disattivato','Musica','Muto','Impostazioni','Come giocare','Comandi','Tocca per iniziare','Clicca per iniziare','Caricamento',
      'Continua','Indietro','Home','Menu','Nuovo record','Nuova partita','Facile','Medio','Difficile','Classico','Infinito','Giornaliero',
      'Normale','Standard','Negozio','Potenzia','Vendi','Suggerimento','Annulla','Pulisci','Invia','Gratis','Bonus','Premio','Guarda annuncio',
      'Riscatta','Salta','Mescola','Reimposta','Bandiera','Mina','Mine','Serie','Round','Round','Chiudi','Annulla','Fatto',
      'Pronto','Sì','No','Giochi','App','Cerca','Tutti','Altri giochi gratis','Senza download','Condividi risultato','Scegli livello',
      'Livello completato!','Livello superato!','Nuovo','Popolare','In evidenza','OK','Lingua','Tocca a te','Miglior livello',
      'Tocca per volare','Tocca per lasciare il blocco','La torre è caduta!','Schianto!','Mancato!','Hai fatto 2048!','Parola del giorno',
      'Bentornato!','Sinistra','Destra','Su','Giù','Gioco in pausa','Seconda possibilità','Apri','Bloccato','Sblocca',
      'Giocate','Domande','Vittoria','Pareggio','Esci','Esci','Salva','Aiuto','Info','Tieni','Ottimo!','Perfetto!','Completato!'
    ],
    th: [
      'เล่น','เล่นเลย','เล่นอีกครั้ง','เริ่ม','หยุดชั่วคราว','หยุดชั่วคราว','เล่นต่อ','เริ่มใหม่','ลองใหม่','ลองอีกครั้ง','เล่นซ้ำ',
      'เกมโอเวอร์','คุณชนะ','คุณชนะ!','ชัยชนะ','พ่ายแพ้','เลเวล','เลเวล','เลเวลถัดไป','ถัดไป','คะแนน','ดีที่สุด',
      'คะแนนสูงสุด','สถิติสูงสุด','เวลา','ตาเดิน','ชีวิต','เหรียญ','ทอง','คอมโบ','ระลอก','ลูกบอล','เสียง','เปิดเสียง',
      'ปิดเสียง','เพลง','ปิดเสียง','ตั้งค่า','วิธีเล่น','การควบคุม','แตะเพื่อเริ่ม','คลิกเพื่อเริ่ม','กำลังโหลด',
      'ดำเนินการต่อ','ย้อนกลับ','หน้าแรก','เมนู','สถิติใหม่','เกมใหม่','ง่าย','ปานกลาง','ยาก','คลาสสิก','ไร้ขีดจำกัด','รายวัน',
      'ปกติ','มาตรฐาน','ร้านค้า','อัปเกรด','ขาย','คำใบ้','ย้อนกลับ','ล้าง','ส่ง','ฟรี','โบนัส','รางวัล','ดูโฆษณา',
      'รับรางวัล','ข้าม','สับเปลี่ยน','รีเซ็ต','ธง','ระเบิด','ระเบิด','ต่อเนื่อง','รอบ','รอบ','ปิด','ยกเลิก','เสร็จสิ้น',
      'พร้อม','ใช่','ไม่','เกม','แอป','ค้นหา','ทั้งหมด','เกมฟรีเพิ่มเติม','ไม่ต้องดาวน์โหลด','แชร์ผลลัพธ์','เลือกเลเวล',
      'ผ่านเลเวล!','เคลียร์ด่าน!','ใหม่','ยอดนิยม','แนะนำ','ตกลง','ภาษา','ตาของคุณ','เลเวลสูงสุด',
      'แตะเพื่อบิน','แตะเพื่อวางบล็อก','หอคอยล้มแล้ว!','ชนแล้ว!','พลาด!','คุณทำ 2048 ได้แล้ว!','คำประจำวัน',
      'ยินดีต้อนรับกลับ!','ซ้าย','ขวา','ขึ้น','ลง','หยุดชั่วคราว','โอกาสที่สอง','เปิด','ล็อกอยู่','ปลดล็อก',
      'เล่นแล้ว','คำถาม','ชนะ','เสมอ','ออก','ออก','บันทึก','ช่วยเหลือ','ข้อมูล','เก็บไว้','เยี่ยม!','สมบูรณ์แบบ!','เคลียร์!'
    ],
    pl: [
      'Graj','Graj teraz','Zagraj ponownie','Start','Pauza','Wstrzymano','Wznów','Restart','Ponów','Spróbuj ponownie','Powtórz',
      'Koniec gry','Wygrałeś','Wygrałeś!','Zwycięstwo','Porażka','Poziom','Poziomy','Następny poziom','Dalej','Wynik','Najlepszy',
      'Najlepszy wynik','Rekord','Czas','Ruchy','Życia','Monety','Złoto','Kombo','Fala','Piłki','Dźwięk','Dźwięk wł.',
      'Dźwięk wył.','Muzyka','Wycisz','Ustawienia','Jak grać','Sterowanie','Dotknij, aby zacząć','Kliknij, aby zacząć','Ładowanie',
      'Kontynuuj','Wstecz','Start','Menu','Nowy rekord','Nowa gra','Łatwy','Średni','Trudny','Klasyczny','Nieskończony','Dzienny',
      'Normalny','Standardowy','Sklep','Ulepsz','Sprzedaj','Podpowiedź','Cofnij','Wyczyść','Wyślij','Darmowe','Bonus','Nagroda','Obejrzyj reklamę',
      'Odbierz','Pomiń','Przetasuj','Resetuj','Flaga','Mina','Miny','Seria','Runda','Rundy','Zamknij','Anuluj','Gotowe',
      'Gotowy','Tak','Nie','Gry','Aplikacje','Szukaj','Wszystkie','Więcej darmowych gier','Bez pobierania','Udostępnij wynik','Wybierz poziom',
      'Poziom ukończony!','Poziom zaliczony!','Nowość','Popularne','Polecane','OK','Język','Twoja kolej','Najlepszy poziom',
      'Dotknij, aby lecieć','Dotknij, aby upuścić blok','Wieża upadła!','Kolizja!','Pudło!','Ułożyłeś 2048!','Słowo dnia',
      'Witaj z powrotem!','Lewo','Prawo','Góra','Dół','Gra wstrzymana','Druga szansa','Otwórz','Zablokowane','Odblokuj',
      'Rozegrane','Pytania','Wygrana','Remis','Wyjdź','Zakończ','Zapisz','Pomoc','Info','Przytrzymaj','Świetnie!','Idealnie!','Wyczyszczono!'
    ],
    nl: [
      'Spelen','Nu spelen','Opnieuw spelen','Start','Pauze','Gepauzeerd','Hervatten','Herstarten','Opnieuw','Probeer opnieuw','Herhalen',
      'Game Over','Gewonnen','Je wint!','Overwinning','Nederlaag','Level','Levels','Volgend level','Volgende','Score','Beste',
      'Beste score','Hoogste score','Tijd','Zetten','Levens','Munten','Goud','Combo','Golf','Ballen','Geluid','Geluid aan',
      'Geluid uit','Muziek','Dempen','Instellingen','Speluitleg','Besturing','Tik om te starten','Klik om te starten','Laden',
      'Doorgaan','Terug','Home','Menu','Nieuw record','Nieuw spel','Makkelijk','Gemiddeld','Moeilijk','Klassiek','Eindeloos','Dagelijks',
      'Normaal','Standaard','Winkel','Upgrade','Verkopen','Hint','Ongedaan maken','Wissen','Verzenden','Gratis','Bonus','Beloning','Bekijk advertentie',
      'Claimen','Overslaan','Schudden','Resetten','Vlag','Mijn','Mijnen','Reeks','Ronde','Rondes','Sluiten','Annuleren','Klaar',
      'Klaar','Ja','Nee','Games','Apps','Zoeken','Alle','Meer gratis games','Geen download','Deel resultaat','Kies level',
      'Level gehaald!','Level voltooid!','Nieuw','Populair','Uitgelicht','OK','Taal','Jouw beurt','Beste level',
      'Tik om te vliegen','Tik om blok te laten vallen','Toren gevallen!','Gecrasht!','Gemist!','Je hebt 2048 gemaakt!','Woord van de dag',
      'Welkom terug!','Links','Rechts','Omhoog','Omlaag','Spel gepauzeerd','Tweede kans','Openen','Vergrendeld','Ontgrendelen',
      'Gespeeld','Vragen','Winst','Gelijkspel','Afsluiten','Stoppen','Opslaan','Help','Info','Vasthouden','Netjes!','Perfect!','Klaar!'
    ]
  };

  // Build fast lookup dict[lang][key] -> localized
  var DICT = {};
  for (var lang in T) {
    var arr = T[lang];
    var map = {};
    for (var j = 0; j < KEYS.length; j++) {
      if (arr[j]) map[KEYS[j]] = arr[j];
    }
    DICT[lang] = map;
  }

  function normLang(raw) {
    if (!raw || typeof raw !== 'string') return null;
    var s = raw.trim().toLowerCase().replace(/_/g, '-');
    if (LANG_MAP[s]) return s;
    var base = s.split('-')[0];
    if (LANG_MAP[base]) return base;
    return null;
  }

  function detectLang() {
    // 1. ?lang= URL query param
    try {
      var sp = new URLSearchParams(W.location.search);
      var q = normLang(sp.get('lang'));
      if (q) return q;
    } catch (e) {}
    // 2. localStorage
    try {
      var ls = normLang(W.localStorage.getItem(STORAGE_KEY));
      if (ls) return ls;
    } catch (e) {}
    // 3. Portal SDKs (Yandex, Playgama Bridge, Poki, CrazyGames)
    try {
      var sdkLang =
        (W.ysdk && W.ysdk.environment && W.ysdk.environment.i18n && W.ysdk.environment.i18n.lang) ||
        (W.bridge && W.bridge.platform && W.bridge.platform.language) ||
        (W.KroszPlaygama && W.KroszPlaygama.language) ||
        (W.CrazyGames && W.CrazyGames.SDK && W.CrazyGames.SDK.environment && W.CrazyGames.SDK.environment.locale);
      var sl = normLang(sdkLang);
      if (sl) return sl;
    } catch (e) {}
    // 4. Browser language
    try {
      var navs = (W.navigator.languages && W.navigator.languages.length) ? W.navigator.languages : [W.navigator.language];
      for (var k = 0; k < navs.length; k++) {
        var nl = normLang(navs[k]);
        if (nl) return nl;
      }
    } catch (e) {}
    return 'en';
  }

  var currentLang = detectLang();
  var origText = typeof WeakMap === 'function' ? new WeakMap() : null;
  var origAttrs = typeof WeakMap === 'function' ? new WeakMap() : null;
  var translating = false;

  function applyCase(orig, trans) {
    if (!orig || !trans) return trans;
    if (orig === orig.toUpperCase() && orig !== orig.toLowerCase()) {
      return trans.toUpperCase();
    }
    return trans;
  }

  function translateString(raw, lang) {
    var l = lang || currentLang;
    if (l === 'en' || !raw) return raw;
    var map = DICT[l];
    if (!map) return raw;
    var trimmed = raw.trim();
    if (!trimmed || trimmed.length > 48) return raw;
    var lead = raw.slice(0, raw.indexOf(trimmed));
    var trail = raw.slice(raw.indexOf(trimmed) + trimmed.length);
    var lower = trimmed.toLowerCase();

    // Direct match
    if (map[lower]) return lead + applyCase(trimmed, map[lower]) + trail;

    // Strip trailing colon/punctuation for lookup
    var pm = trimmed.match(/^([A-Za-z][A-Za-z0-9 ']+?)([:!?.]+)$/);
    if (pm) {
      var pk = pm[1].trim().toLowerCase();
      if (map[pk]) return lead + applyCase(pm[1], map[pk]) + pm[2] + trail;
    }

    // Dynamic prefix + number (e.g. "Level 5", "Score: 120", "Wave 2", "Round 3", "Best 40")
    var nm = trimmed.match(/^(level|score|best|high score|best score|wave|round|moves|lives|coins|gold|time|combo|streak|balls|mines)([ :]+)([0-9.,x+%]+)$/i);
    if (nm) {
      var key = nm[1].toLowerCase();
      if (map[key]) return lead + applyCase(nm[1], map[key]) + nm[2] + nm[3] + trail;
    }

    return raw;
  }

  function skipElement(el) {
    if (!el || el.nodeType !== 1) return false;
    var tag = el.tagName;
    if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT' || tag === 'CODE' || tag === 'PRE' || tag === 'SVG' || tag === 'CANVAS' || tag === 'TEXTAREA') return true;
    if (el.id === 'kz-i18n-ui' || (el.closest && el.closest('#kz-i18n-ui'))) return true;
    if (el.getAttribute && el.getAttribute('data-i18n-skip') === '1') return true;
    return false;
  }

  function translateTextNode(node) {
    var parent = node.parentElement;
    if (!parent || skipElement(parent)) return;
    var original = origText ? origText.get(node) : undefined;
    if (original === undefined) {
      original = node.nodeValue;
      if (origText) origText.set(node, original);
    }
    var next = currentLang === 'en' ? original : translateString(original, currentLang);
    if (node.nodeValue !== next) node.nodeValue = next;
  }

  var TRANS_ATTRS = ['placeholder', 'aria-label', 'title'];
  function translateAttrs(el) {
    if (skipElement(el)) return;
    var saved = origAttrs ? origAttrs.get(el) : null;
    for (var i = 0; i < TRANS_ATTRS.length; i++) {
      var attr = TRANS_ATTRS[i];
      if (!el.hasAttribute(attr)) continue;
      var cur = el.getAttribute(attr);
      if (!saved) { saved = {}; if (origAttrs) origAttrs.set(el, saved); }
      if (saved[attr] === undefined) saved[attr] = cur;
      var next = currentLang === 'en' ? saved[attr] : translateString(saved[attr], currentLang);
      if (cur !== next) el.setAttribute(attr, next);
    }
  }

  function translateDOM(root) {
    if (translating) return;
    translating = true;
    try {
      var target = root || D.body;
      if (!target) return;
      // Only auto-translate DOM on game/wrapper pages that don't opt out via data-kz-static-lang
      var staticLang = D.documentElement.getAttribute('data-kz-static-lang') === '1';
      if (staticLang) return;
      var walker = D.createTreeWalker(target, 4 /* SHOW_TEXT */ | 1 /* SHOW_ELEMENT */, {
        acceptNode: function (n) {
          if (n.nodeType === 1) return skipElement(n) ? 2 /* REJECT */ : 1;
          return 1;
        }
      });
      var n = walker.nextNode();
      while (n) {
        if (n.nodeType === 3) translateTextNode(n);
        else if (n.nodeType === 1) translateAttrs(n);
        n = walker.nextNode();
      }
      if (target.nodeType === 1) translateAttrs(target);
    } catch (e) {} finally {
      translating = false;
    }
  }

  function injectStyles() {
    if (D.getElementById('kz-i18n-style')) return;
    var st = D.createElement('style');
    st.id = 'kz-i18n-style';
    st.textContent =
      'canvas{direction:ltr!important}' +
      '#kz-i18n-ui{position:fixed;right:10px;bottom:52px;z-index:2147483000;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;direction:ltr!important;user-select:none}' +
      'body.kz-has-morebar #kz-i18n-ui{bottom:54px}' +
      'body.kz-standalone #kz-i18n-ui{bottom:10px;right:10px}' +
      '#kz-i18n-btn{display:inline-flex;align-items:center;gap:5px;padding:6px 10px;border-radius:999px;border:1px solid rgba(255,255,255,.22);background:rgba(15,20,38,.86);color:#eef1ff;font-size:12px;font-weight:700;cursor:pointer;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);box-shadow:0 4px 14px rgba(0,0,0,.35);transition:transform .12s,background .15s,border-color .15s;line-height:1}' +
      '#kz-i18n-btn:hover,#kz-i18n-btn:focus-visible{background:rgba(30,38,70,.96);border-color:#22d3ee;transform:translateY(-1px);outline:none}' +
      '#kz-i18n-pop{display:none;position:absolute;right:0;bottom:38px;width:292px;max-width:calc(100vw - 20px);max-height:min(360px,65vh);overflow-y:auto;padding:8px;border-radius:14px;background:rgba(13,18,36,.97);border:1px solid rgba(255,255,255,.16);box-shadow:0 12px 32px rgba(0,0,0,.55);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);grid-template-columns:1fr 1fr;gap:5px}' +
      '#kz-i18n-pop.open{display:grid}' +
      '.kz-lopt{display:flex;align-items:center;gap:6px;padding:7px 8px;border-radius:9px;border:1px solid transparent;background:rgba(255,255,255,.04);color:#e6ebff;font-size:12px;cursor:pointer;text-align:left;transition:background .12s,border-color .12s}' +
      '.kz-lopt:hover{background:rgba(109,94,252,.22);border-color:rgba(109,94,252,.5)}' +
      '.kz-lopt.active{background:rgba(109,94,252,.35);border-color:#22d3ee;font-weight:700}' +
      '.kz-lopt .kz-fl{font-size:15px;line-height:1;flex:none}' +
      '.kz-lopt .kz-nm{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
      '@media(max-width:480px){#kz-i18n-pop{width:260px}}';
    (D.head || D.documentElement).appendChild(st);
  }

  function applyDocLang() {
    var info = LANG_MAP[currentLang] || LANG_MAP.en;
    D.documentElement.lang = info.code;
    D.documentElement.dir = info.dir;
    var btn = D.getElementById('kz-i18n-btn');
    if (btn) {
      btn.innerHTML = '<span>' + info.flag + '</span><span>' + info.code.toUpperCase() + '</span>';
      btn.setAttribute('aria-label', 'Language: ' + info.native);
    }
    var opts = D.querySelectorAll('.kz-lopt');
    for (var i = 0; i < opts.length; i++) {
      var c = opts[i].getAttribute('data-lang');
      opts[i].classList.toggle('active', c === info.code);
    }
  }

  function syncIframes(lang) {
    try {
      var frames = D.querySelectorAll('iframe');
      for (var i = 0; i < frames.length; i++) {
        try {
          if (frames[i].contentWindow) {
            frames[i].contentWindow.postMessage({ type: 'klenzer:lang', lang: lang }, '*');
          }
        } catch (e) {}
      }
    } catch (e) {}
  }

  function setLang(code, opts) {
    var c = normLang(code) || 'en';
    opts = opts || {};
    currentLang = c;
    try { W.localStorage.setItem(STORAGE_KEY, c); } catch (e) {}
    if (!opts.noUrl) {
      try {
        var u = new URL(W.location.href);
        u.searchParams.set('lang', c);
        W.history.replaceState(W.history.state, '', u.pathname + u.search + u.hash);
      } catch (e) {}
    }
    applyDocLang();
    translateDOM(D.body);
    if (!opts.noSync) syncIframes(c);
    try {
      var info = LANG_MAP[c] || LANG_MAP.en;
      W.dispatchEvent(new CustomEvent('klenzer:langchange', { detail: { lang: c, dir: info.dir } }));
    } catch (e) {}
    return c;
  }

  function mountSwitcher() {
    if (D.getElementById('kz-i18n-ui')) return;
    // Skip duplicate switcher inside same-origin wrapper iframe or on static catalog pages that already have their own 20-lang bar
    if (D.documentElement.getAttribute('data-kz-static-lang') === '1') return;
    try {
      if (W.self !== W.top && W.location.origin === W.top.location.origin) return;
    } catch (e) { /* cross-origin portal iframe: keep switcher */ }

    injectStyles();
    if (!D.querySelector('.morebar')) D.body.classList.add('kz-standalone');

    var wrap = D.createElement('div');
    wrap.id = 'kz-i18n-ui';
    wrap.setAttribute('data-i18n-skip', '1');

    var info = LANG_MAP[currentLang] || LANG_MAP.en;
    var btn = D.createElement('button');
    btn.id = 'kz-i18n-btn';
    btn.type = 'button';
    btn.setAttribute('aria-haspopup', 'listbox');
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-label', 'Language: ' + info.native);
    btn.innerHTML = '<span>' + info.flag + '</span><span>' + info.code.toUpperCase() + '</span>';

    var pop = D.createElement('div');
    pop.id = 'kz-i18n-pop';
    pop.setAttribute('role', 'listbox');
    for (var i = 0; i < LANGUAGES.length; i++) {
      var L = LANGUAGES[i];
      var b = D.createElement('button');
      b.type = 'button';
      b.className = 'kz-lopt' + (L.code === currentLang ? ' active' : '');
      b.setAttribute('data-lang', L.code);
      b.setAttribute('role', 'option');
      b.setAttribute('dir', L.dir);
      b.innerHTML = '<span class="kz-fl">' + L.flag + '</span><span class="kz-nm">' + L.native + '</span>';
      b.addEventListener('click', function (ev) {
        ev.stopPropagation();
        var chosen = this.getAttribute('data-lang');
        setLang(chosen);
        pop.classList.remove('open');
        btn.setAttribute('aria-expanded', 'false');
      });
      pop.appendChild(b);
    }

    btn.addEventListener('click', function (ev) {
      ev.stopPropagation();
      var open = pop.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    D.addEventListener('click', function () {
      if (pop.classList.contains('open')) {
        pop.classList.remove('open');
        btn.setAttribute('aria-expanded', 'false');
      }
    });
    D.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && pop.classList.contains('open')) {
        pop.classList.remove('open');
        btn.setAttribute('aria-expanded', 'false');
      }
    });

    wrap.appendChild(pop);
    wrap.appendChild(btn);
    D.body.appendChild(wrap);
  }

  // Listen for parent/child postMessage lang sync
  W.addEventListener('message', function (ev) {
    try {
      if (ev && ev.data && ev.data.type === 'klenzer:lang' && ev.data.lang) {
        var next = normLang(ev.data.lang);
        if (next && next !== currentLang) setLang(next, { noSync: true, noUrl: true });
      }
    } catch (e) {}
  });

  // Expose public API for canvas/JS games
  W.KlenzerI18n = {
    _loaded: true,
    LANGUAGES: LANGUAGES,
    get lang() { return currentLang; },
    get dir() { return (LANG_MAP[currentLang] || LANG_MAP.en).dir; },
    getLang: function () { return currentLang; },
    t: function (key, fallback) {
      var res = translateString(String(key || ''), currentLang);
      if (res !== key) return res;
      return fallback !== undefined ? fallback : key;
    },
    setLang: setLang,
    translateDOM: translateDOM
  };

  function boot() {
    applyDocLang();
    if (D.documentElement.getAttribute('data-kz-static-lang') === '1') return;
    injectStyles();
    mountSwitcher();
    translateDOM(D.body);

    // Lightweight MutationObserver for dynamically rendered overlays/modals
    var pending = false;
    var schedule = W.requestAnimationFrame || function (fn) { return setTimeout(fn, 16); };
    if (typeof MutationObserver === 'function' && D.body) {
      var mo = new MutationObserver(function (muts) {
        if (translating || currentLang === 'en' || pending) return;
        for (var i = 0; i < muts.length; i++) {
          var t = muts[i].target;
          if (t && (t.id === 'kz-i18n-ui' || (t.closest && t.closest('#kz-i18n-ui')))) continue;
          pending = true;
          schedule(function () { pending = false; translateDOM(D.body); });
          break;
        }
      });
      mo.observe(D.body, { childList: true, subtree: true, characterData: true });
    }
  }

  // Apply lang/dir immediately so RTL renders cleanly on first paint
  try { applyDocLang(); } catch (e) {}
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot);
  else boot();
})(window, document);
