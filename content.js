/* Deutsch Wortschatz Lab — lesson content and activity bank. */
(() => {
  "use strict";

  const de = text => `<span class="de" lang="de" dir="ltr">${text}</span>`;
  const ar = text => `<span class="ar" lang="ar" dir="rtl">${text}</span>`;
  const speak = (text, label = "استمع") => `<button class="speak-button" type="button" data-speak="${String(text).replace(/&/g,"&amp;").replace(/"/g,"&quot;")}" aria-label="نطق ألماني: ${String(text).replace(/"/g,"&quot;")}"><span aria-hidden="true">🔊</span>${label}</button>`;
  const section = (title, note = "") => `<div class="section-heading"><div><h2>${title}</h2>${note ? `<p>${note}</p>` : ""}</div></div>`;
  const callout = (title, body, type = "info") => `<aside class="callout ${type}"><h3>${title}</h3><div>${body}</div></aside>`;

  const vocabulary = [
    {id:"bahnhof",de:"Bahnhof",article:"der",plural:"Bahnhöfe",type:"Nomen",category:"أماكن وأشياء",ar:"محطة قطار",en:"Train station",example:"Der Bahnhof ist ganz nah.",translation:"محطة القطار قريبة جدًا.",tip:"مع المكان الثابت: am Bahnhof. مع الاتجاه إليه: zum Bahnhof."},
    {id:"flughafen",de:"Flughafen",article:"der",plural:"Flughäfen",type:"Nomen",category:"أماكن وأشياء",ar:"مطار",en:"Airport",example:"Wir warten am Flughafen.",translation:"نحن ننتظر في المطار.",tip:"am Flughafen = في المطار، zum Flughafen = إلى المطار."},
    {id:"apotheke",de:"Apotheke",article:"die",plural:"Apotheken",type:"Nomen",category:"أماكن وأشياء",ar:"صيدلية",en:"Pharmacy",example:"Die Apotheke ist noch offen.",translation:"الصيدلية ما زالت مفتوحة.",tip:"in der Apotheke = داخل الصيدلية؛ zur Apotheke = إلى الصيدلية."},
    {id:"kleidung",de:"Kleidung",article:"die",plural:"—",type:"Nomen",category:"أماكن وأشياء",ar:"ملابس",en:"Clothes / clothing",example:"Die Kleidung ist billig, aber gut.",translation:"الملابس رخيصة لكنها جيدة.",tip:"اسم جمعي يُستعمل غالبًا في المفرد. قطعة ملابس = ein Kleidungsstück."},
    {id:"fruehstueck",de:"Frühstück",article:"das",plural:"meist Singular",type:"Nomen",category:"أماكن وأشياء",ar:"فطور",en:"Breakfast",example:"Das Frühstück ist schon fertig.",translation:"الفطور جاهز بالفعل.",tip:"frühstücken فعل منفصل المعنى: يتناول الفطور، لكنه ليس ضمن القائمة الأساسية هنا."},
    {id:"urlaub",de:"Urlaub",article:"der",plural:"Urlaube (selten)",type:"Nomen",category:"أماكن وأشياء",ar:"إجازة",en:"Vacation / leave",example:"Im Urlaub stehe ich spät auf.",translation:"في الإجازة أستيقظ متأخرًا.",tip:"im Urlaub = في الإجازة، in den Urlaub fahren = يسافر لقضاء الإجازة."},

    {id:"verkaufen",de:"verkaufen",type:"Verb",category:"أفعال",ar:"يبيع",en:"Sell",example:"Sie verkauft Kleidung.",translation:"هي تبيع الملابس.",tip:"فعل منتظم: verkauft – verkaufte – hat verkauft."},
    {id:"bezahlen",de:"bezahlen",type:"Verb",category:"أفعال",ar:"يدفع",en:"Pay",example:"Ich bezahle das Frühstück.",translation:"أنا أدفع ثمن الفطور.",tip:"bezahlen يأخذ مفعولًا مباشرًا: die Rechnung bezahlen."},
    {id:"schliessen",de:"schließen",type:"Verb",category:"أفعال",ar:"يغلق",en:"Close",example:"Wir schließen die Apotheke um acht.",translation:"نحن نغلق الصيدلية الساعة الثامنة.",tip:"غير منتظم: schließt – schloss – hat geschlossen."},
    {id:"warten",de:"warten",type:"Verb",category:"أفعال",ar:"ينتظر",en:"Wait",example:"Ihr wartet auf den Zug.",translation:"أنتم تنتظرون القطار.",tip:"دائمًا تقريبًا: warten auf + Akkusativ."},
    {id:"verlieren",de:"verlieren",type:"Verb",category:"أفعال",ar:"يفقد / يخسر",en:"Lose",example:"Du verlierst oft deine Karte.",translation:"أنت تفقد بطاقتك كثيرًا.",tip:"غير منتظم: verliert – verlor – hat verloren."},

    {id:"gestern",de:"gestern",type:"Adverb",category:"الزمن",ar:"أمس",en:"Yesterday",example:"Gestern war der Bahnhof voll.",translation:"أمس كانت محطة القطار ممتلئة.",tip:"ظرف زمان؛ يمكن أن يبدأ الجملة، وعندها يأتي الفعل ثانيًا."},
    {id:"frueh",de:"früh",type:"Adverb/Adjektiv",category:"الزمن",ar:"مبكر",en:"Early",example:"Morgen fahren wir früh zum Flughafen.",translation:"غدًا نذهب مبكرًا إلى المطار.",tip:"früh = مبكرًا/مبكر. عكسها spät."},
    {id:"spaet",de:"spät",type:"Adverb/Adjektiv",category:"الزمن",ar:"متأخر",en:"Late",example:"Der Zug kommt heute spät.",translation:"القطار يصل اليوم متأخرًا.",tip:"spät kommen = يأتي متأخرًا؛ zu spät = متأخر أكثر من اللازم."},

    {id:"teuer",de:"teuer",type:"Adjektiv",category:"وصف ومقارنة",ar:"غالٍ",en:"Expensive",example:"Das Frühstück am Flughafen ist teuer.",translation:"الفطور في المطار غالٍ.",tip:"المقارنة: teurer، am teuersten."},
    {id:"billig",de:"billig",type:"Adjektiv",category:"وصف ومقارنة",ar:"رخيص",en:"Cheap",example:"Diese Kleidung ist sehr billig.",translation:"هذه الملابس رخيصة جدًا.",tip:"المقارنة: billiger، am billigsten."},
    {id:"heiss",de:"heiß",type:"Adjektiv",category:"وصف ومقارنة",ar:"حار / ساخن",en:"Hot",example:"Der Kaffee ist noch heiß.",translation:"القهوة ما زالت ساخنة.",tip:"للجو وللأشياء الساخنة. عكسها kalt."},
    {id:"kalt",de:"kalt",type:"Adjektiv",category:"وصف ومقارنة",ar:"بارد",en:"Cold",example:"Draußen ist es kalt.",translation:"الجو بارد في الخارج.",tip:"Mir ist kalt = أشعر بالبرد، وليس Ich bin kalt في هذا المعنى."},
    {id:"nah",de:"nah",type:"Adjektiv/Adverb",category:"وصف ومقارنة",ar:"قريب",en:"Near",example:"Die Apotheke ist nah am Bahnhof.",translation:"الصيدلية قريبة من محطة القطار.",tip:"nah an + Dativ؛ المقارنة: näher، am nächsten."},
    {id:"weit",de:"weit",type:"Adjektiv/Adverb",category:"وصف ومقارنة",ar:"بعيد",en:"Far",example:"Der Flughafen ist weit von hier.",translation:"المطار بعيد من هنا.",tip:"weit von + Dativ؛ المقارنة: weiter، am weitesten."},
    {id:"wichtig",de:"wichtig",type:"Adjektiv",category:"وصف ومقارنة",ar:"مهم",en:"Important",example:"Der Pass ist für den Urlaub wichtig.",translation:"جواز السفر مهم للإجازة.",tip:"wichtig für + Akkusativ."},
    {id:"moeglich",de:"möglich",type:"Adjektiv",category:"وصف ومقارنة",ar:"ممكن",en:"Possible",example:"Ist eine frühe Abfahrt möglich?",translation:"هل المغادرة المبكرة ممكنة؟",tip:"so früh wie möglich = في أبكر وقت ممكن."},

    {id:"links",de:"links",type:"Adverb",category:"الاتجاه والمكان",ar:"يسار",en:"Left",example:"Die Apotheke ist links.",translation:"الصيدلية على اليسار.",tip:"nach links = إلى اليسار؛ links von = على يسار."},
    {id:"rechts",de:"rechts",type:"Adverb",category:"الاتجاه والمكان",ar:"يمين",en:"Right",example:"Der Bahnhof ist rechts vom Hotel.",translation:"محطة القطار على يمين الفندق.",tip:"nach rechts = إلى اليمين؛ rechts von = على يمين."},
    {id:"geradeaus",de:"geradeaus",type:"Adverb",category:"الاتجاه والمكان",ar:"إلى الأمام مباشرة",en:"Straight ahead",example:"Gehen Sie bitte geradeaus.",translation:"اذهب حضرتك إلى الأمام مباشرة من فضلك.",tip:"لا يتغير؛ شائع جدًا في إعطاء الاتجاهات."},
    {id:"oben",de:"oben",type:"Adverb",category:"الاتجاه والمكان",ar:"أعلى",en:"Up / upstairs",example:"Das Café ist oben.",translation:"المقهى في الأعلى.",tip:"oben = موضع. nach oben = حركة إلى أعلى."},
    {id:"unten",de:"unten",type:"Adverb",category:"الاتجاه والمكان",ar:"أسفل",en:"Down / downstairs",example:"Die Toiletten sind unten.",translation:"دورات المياه في الأسفل.",tip:"unten = موضع. nach unten = حركة إلى أسفل."},
    {id:"innen",de:"innen",type:"Adverb",category:"الاتجاه والمكان",ar:"داخل",en:"Inside",example:"Innen ist es warm.",translation:"في الداخل الجو دافئ.",tip:"innen يصف الجانب الداخلي؛ drinnen شائع للمكان: في الداخل."},
    {id:"aussen",de:"außen",type:"Adverb",category:"الاتجاه والمكان",ar:"خارج",en:"Outside",example:"Außen ist die Apotheke grün.",translation:"الصيدلية خضراء من الخارج.",tip:"außen يصف الجانب الخارجي؛ draußen شائع للمكان: في الخارج."},

    {id:"offen",de:"offen",type:"Adjektiv",category:"الحالة",ar:"مفتوح",en:"Open",example:"Ist der Bahnhof noch offen?",translation:"هل محطة القطار ما زالت مفتوحة؟",tip:"sein + offen. لا تقل geöffnet إلا للتأكيد على فعل الفتح/حالة ما فُتح."},
    {id:"geschlossen",de:"geschlossen",type:"Adjektiv/Partizip",category:"الحالة",ar:"مغلق",en:"Closed",example:"Die Apotheke ist sonntags geschlossen.",translation:"الصيدلية مغلقة أيام الأحد.",tip:"صفة وحال ناتج من schließen: hat geschlossen / ist geschlossen."},
    {id:"voll",de:"voll",type:"Adjektiv",category:"الحالة",ar:"ممتلئ",en:"Full",example:"Der Zug ist heute voll.",translation:"القطار ممتلئ اليوم.",tip:"voll mit + Dativ = ممتلئ بـ."},
    {id:"leer",de:"leer",type:"Adjektiv",category:"الحالة",ar:"فارغ",en:"Empty",example:"Der Bahnhof war gestern leer.",translation:"محطة القطار كانت فارغة أمس.",tip:"عكس voll."},
    {id:"besetzt",de:"besetzt",type:"Adjektiv",category:"الحالة",ar:"مشغول / محجوز",en:"Occupied / busy",example:"Dieser Platz ist besetzt.",translation:"هذا المقعد مشغول.",tip:"للمقعد أو الهاتف أو الغرفة: Der Platz / Anschluss ist besetzt."},
    {id:"fertig",de:"fertig",type:"Adjektiv",category:"الحالة",ar:"جاهز / منتهٍ",en:"Ready / finished",example:"Wir sind mit dem Frühstück fertig.",translation:"لقد انتهينا من الفطور.",tip:"fertig sein = يكون جاهزًا؛ mit etwas fertig sein = ينتهي من شيء."}
  ];

  const verbs = {
    verkaufen:{label:"verkaufen",meaning:"يبيع",stem:"verkauf",present:["verkaufe","verkaufst","verkauft","verkaufen","verkauft","verkaufen"],preterite:"verkaufte",participle:"verkauft",aux:"haben",pattern:"Ich verkaufe Kleidung."},
    bezahlen:{label:"bezahlen",meaning:"يدفع",stem:"bezahl",present:["bezahle","bezahlst","bezahlt","bezahlen","bezahlt","bezahlen"],preterite:"bezahlte",participle:"bezahlt",aux:"haben",pattern:"Wir bezahlen das Frühstück."},
    schließen:{label:"schließen",meaning:"يغلق",stem:"schließ",present:["schließe","schließt","schließt","schließen","schließt","schließen"],preterite:"schloss",participle:"geschlossen",aux:"haben",pattern:"Sie schließt die Apotheke."},
    warten:{label:"warten",meaning:"ينتظر",stem:"wart",present:["warte","wartest","wartet","warten","wartet","warten"],preterite:"wartete",participle:"gewartet",aux:"haben",pattern:"Ihr wartet auf den Zug."},
    verlieren:{label:"verlieren",meaning:"يفقد",stem:"verlier",present:["verliere","verlierst","verliert","verlieren","verliert","verlieren"],preterite:"verlor",participle:"verloren",aux:"haben",pattern:"Du verlierst deinen Pass."}
  };

  const pronouns = [
    {de:"ich",ar:"أنا"},{de:"du",ar:"أنتَ/أنتِ"},{de:"er / sie / es",ar:"هو / هي / هو لغير العاقل"},
    {de:"wir",ar:"نحن"},{de:"ihr",ar:"أنتم"},{de:"sie / Sie",ar:"هم / حضرتك"}
  ];

  const tenseExamples = [
    {tense:"Präsens",time:"الآن / عادة",form:"فعل مصرّف في المركز الثاني",de:"Ich warte am Bahnhof.",ar:"أنا أنتظر في محطة القطار.",pronoun:"ich",focus:"warten"},
    {tense:"Präsens",time:"عادة",form:"الفعل مع du",de:"Du bezahlst das Frühstück.",ar:"أنت تدفع ثمن الفطور.",pronoun:"du",focus:"bezahlen"},
    {tense:"Präsens",time:"الآن",form:"تغيير حرف العلة",de:"Er verliert seine Fahrkarte.",ar:"هو يفقد تذكرته.",pronoun:"er",focus:"verlieren"},
    {tense:"Perfekt",time:"ماضٍ محكي",form:"haben + Partizip II",de:"Wir haben gestern Kleidung verkauft.",ar:"لقد بعنا ملابس أمس.",pronoun:"wir",focus:"verkaufen"},
    {tense:"Perfekt",time:"ماضٍ محكي",form:"haben + Partizip II",de:"Ihr habt lange auf den Zug gewartet.",ar:"لقد انتظرتم القطار طويلًا.",pronoun:"ihr",focus:"warten"},
    {tense:"Perfekt",time:"ماضٍ محكي",form:"haben + Partizip II",de:"Sie hat die Apotheke früh geschlossen.",ar:"هي أغلقت الصيدلية مبكرًا.",pronoun:"sie",focus:"schließen"},
    {tense:"Präteritum",time:"سرد مكتوب",form:"صيغة الماضي البسيط",de:"Ich verlor gestern meinen Pass.",ar:"فقدت جواز سفري أمس.",pronoun:"ich",focus:"verlieren"},
    {tense:"Präteritum",time:"سرد مكتوب",form:"صيغة الماضي البسيط",de:"Der Verkäufer schloss den Laden spät.",ar:"البائع أغلق المتجر متأخرًا.",pronoun:"er",focus:"schließen"},
    {tense:"Futur I",time:"المستقبل / توقع",form:"werden + Infinitiv",de:"Du wirst am Flughafen bezahlen.",ar:"ستدفع في المطار.",pronoun:"du",focus:"bezahlen"},
    {tense:"Futur I",time:"خطة مستقبلية",form:"werden + Infinitiv",de:"Wir werden im Urlaub früh aufstehen.",ar:"سنستيقظ مبكرًا في الإجازة.",pronoun:"wir",focus:"früh"},
    {tense:"Modal",time:"إمكان / ضرورة",form:"Modalverb + Infinitiv آخر الجملة",de:"Ist es möglich, hier zu warten?",ar:"هل من الممكن الانتظار هنا؟",pronoun:"es",focus:"möglich"},
    {tense:"Imperativ",time:"تعليمات",form:"الفعل أولًا",de:"Gehen Sie geradeaus und dann nach links.",ar:"اذهب حضرتك إلى الأمام ثم إلى اليسار.",pronoun:"Sie",focus:"geradeaus"}
  ];

  const sentenceBank = [
    {group:"السفر",de:"Der Bahnhof ist nah, aber der Flughafen ist weit.",ar:"محطة القطار قريبة، لكن المطار بعيد."},
    {group:"السفر",de:"Gestern war der Bahnhof voll; heute ist er fast leer.",ar:"أمس كانت محطة القطار ممتلئة؛ اليوم هي شبه فارغة."},
    {group:"السفر",de:"Wir warten unten, weil die Plätze oben besetzt sind.",ar:"نحن ننتظر في الأسفل لأن المقاعد في الأعلى مشغولة."},
    {group:"السفر",de:"Ihr werdet früh zum Flughafen fahren.",ar:"ستذهبون مبكرًا إلى المطار."},
    {group:"السفر",de:"Sie haben ihren Koffer verloren und lange außen gewartet.",ar:"لقد فقدوا حقيبتهم وانتظروا طويلًا في الخارج."},
    {group:"الشراء",de:"Die Verkäuferin verkauft billige Kleidung.",ar:"البائعة تبيع ملابس رخيصة."},
    {group:"الشراء",de:"Ich habe gestern eine teure Jacke bezahlt.",ar:"دفعت أمس ثمن سترة غالية."},
    {group:"الشراء",de:"Du bezahlst innen, rechts neben der Tür.",ar:"أنت تدفع في الداخل، على يمين الباب."},
    {group:"الشراء",de:"Wir werden die Kleidung nicht verkaufen.",ar:"لن نبيع الملابس."},
    {group:"الشراء",de:"Der Laden ist offen, aber die Apotheke ist geschlossen.",ar:"المتجر مفتوح، لكن الصيدلية مغلقة."},
    {group:"الطعام والطقس",de:"Das Frühstück ist fertig, und der Tee ist noch heiß.",ar:"الفطور جاهز، والشاي ما زال ساخنًا."},
    {group:"الطعام والطقس",de:"Mein Kaffee war kalt, weil ich zu lange gewartet hatte.",ar:"قهوتي كانت باردة لأنني كنت قد انتظرت طويلًا."},
    {group:"الطعام والطقس",de:"Im Urlaub frühstücken wir spät.",ar:"في الإجازة نتناول الفطور متأخرًا."},
    {group:"الطعام والطقس",de:"Außen ist es kalt, innen ist es heiß.",ar:"في الخارج الجو بارد، وفي الداخل حار."},
    {group:"الاتجاهات",de:"Gehen Sie geradeaus; die Apotheke ist links.",ar:"اذهب مباشرة؛ الصيدلية على اليسار."},
    {group:"الاتجاهات",de:"Der Bahnhof liegt rechts vom Hotel.",ar:"تقع محطة القطار على يمين الفندق."},
    {group:"الاتجاهات",de:"Oben ist alles voll, aber unten ist noch ein Platz frei.",ar:"في الأعلى كل شيء ممتلئ، لكن في الأسفل ما زال هناك مكان شاغر."},
    {group:"الحالة والرأي",de:"Es ist wichtig, früh am Flughafen zu sein.",ar:"من المهم أن تكون في المطار مبكرًا."},
    {group:"الحالة والرأي",de:"Eine spätere Abfahrt ist leider nicht möglich.",ar:"المغادرة في وقت لاحق غير ممكنة للأسف."},
    {group:"الحالة والرأي",de:"Sind Sie fertig, oder möchten Sie noch warten?",ar:"هل انتهيت، أم تريد الانتظار أكثر؟"}
  ];

  const dialogues = [
    {title:"في محطة القطار",place:"Bahnhof",lines:[
      ["A","Entschuldigung, ist der Zug nach Berlin schon da?","عذرًا، هل قطار برلين وصل بالفعل؟"],
      ["B","Nein, er kommt heute spät. Bitte warten Sie unten.","لا، سيصل اليوم متأخرًا. انتظر حضرتك في الأسفل من فضلك."],
      ["A","Sind die Plätze oben frei?","هل المقاعد في الأعلى شاغرة؟"],
      ["B","Nein, sie sind leider besetzt. Unten ist es aber fast leer.","لا، هي مشغولة للأسف. لكن المكان في الأسفل شبه فارغ."]
    ]},
    {title:"السؤال عن الطريق",place:"Richtung",lines:[
      ["A","Wo ist die Apotheke?","أين الصيدلية؟"],
      ["B","Gehen Sie geradeaus und dann nach rechts.","اذهب حضرتك مباشرة ثم إلى اليمين."],
      ["A","Ist sie weit?","هل هي بعيدة؟"],
      ["B","Nein, sie ist ganz nah, links vom Bahnhof.","لا، هي قريبة جدًا، على يسار محطة القطار."]
    ]},
    {title:"في متجر الملابس",place:"Kleidung",lines:[
      ["A","Verkaufen Sie auch billige Kleidung?","هل تبيعون أيضًا ملابس رخيصة؟"],
      ["B","Ja. Die Jacken außen sind billig, die Mäntel innen sind teurer.","نعم. السترات في الخارج رخيصة، والمعاطف في الداخل أغلى."],
      ["A","Kann ich hier bezahlen?","هل يمكنني الدفع هنا؟"],
      ["B","Ja, die Kasse ist rechts. Sie ist noch offen.","نعم، صندوق الدفع على اليمين. وهو ما زال مفتوحًا."]
    ]},
    {title:"في المطار",place:"Flughafen",lines:[
      ["A","Ich habe meinen Pass verloren.","لقد فقدت جواز سفري."],
      ["B","Wann haben Sie ihn zuletzt gesehen?","متى رأيته آخر مرة؟"],
      ["A","Gestern beim Frühstück. Ist Hilfe noch möglich?","أمس أثناء الفطور. هل ما زالت المساعدة ممكنة؟"],
      ["B","Ja, gehen Sie geradeaus zum Informationsschalter.","نعم، اذهب حضرتك مباشرة إلى مكتب المعلومات."]
    ]}
  ];

  const readings = [
    {title:"Ein früher Reisetag",level:"A1–A2",text:"Gestern sind wir sehr früh aufgestanden. Unser Flug war um acht Uhr, deshalb mussten wir schon um sechs am Flughafen sein. Innen war es heiß und voll, außen war es kalt. Mein Bruder verlor kurz seinen Pass, aber eine Mitarbeiterin fand ihn rechts neben einem leeren Sitz. Danach bezahlten wir ein teures Frühstück. Als wir endlich fertig waren, war das Gate schon offen.",ar:"أمس استيقظنا مبكرًا جدًا. كانت رحلتنا الساعة الثامنة، ولذلك كان علينا أن نكون في المطار عند السادسة. كان الجو في الداخل حارًا والمكان ممتلئًا، وفي الخارج كان باردًا. فقد أخي جوازه لفترة قصيرة، لكن موظفة وجدته على يمين مقعد فارغ. بعد ذلك دفعنا ثمن فطور غالٍ. وعندما انتهينا أخيرًا، كانت البوابة قد فُتحت بالفعل.",questions:["Warum waren sie früh am Flughafen?","Wo lag der Pass?","War das Frühstück billig?"]},
    {title:"Urlaub in einer kleinen Stadt",level:"A2",text:"Im Urlaub wohnen wir in einem kleinen Hotel. Der Bahnhof ist nah, aber der Flughafen ist weit. Jeden Morgen ist das Frühstück um sieben fertig. Meine Eltern stehen früh auf; ich schlafe meistens länger und komme spät. Neben dem Hotel gibt es eine Apotheke. Sie ist montags bis samstags offen, aber sonntags geschlossen. Gegenüber verkauft ein Geschäft Kleidung. Einige Sachen sind billig, andere ziemlich teuer.",ar:"في الإجازة نقيم في فندق صغير. محطة القطار قريبة، لكن المطار بعيد. كل صباح يكون الفطور جاهزًا الساعة السابعة. والداي يستيقظان مبكرًا؛ أما أنا فأنام عادة مدة أطول وآتي متأخرًا. بجانب الفندق توجد صيدلية. هي مفتوحة من الاثنين إلى السبت، لكنها مغلقة يوم الأحد. في الجهة المقابلة يبيع متجر ملابس. بعض الأشياء رخيصة، وأخرى غالية إلى حد ما.",questions:["Was ist nah am Hotel?","Wann ist die Apotheke geschlossen?","Wer kommt spät zum Frühstück?"]},
    {title:"Ein Problem am Bahnhof",level:"A2",text:"Heute wollten wir mit dem Zug fahren. Am Bahnhof war die Halle unten fast leer, doch oben waren alle Sitzplätze besetzt. Wir warteten zwanzig Minuten. Dann hieß es in einer Durchsage, dass unser Zug ausfallen würde. Eine andere Verbindung war möglich, aber sie fuhr erst sehr spät. Deshalb gingen wir nach links zum Servicezentrum. Dort bezahlte die Bahn die Taxifahrt zum Flughafen.",ar:"اليوم أردنا السفر بالقطار. في محطة القطار كانت القاعة في الأسفل شبه فارغة، لكن كل المقاعد في الأعلى كانت مشغولة. انتظرنا عشرين دقيقة. ثم قال إعلان إن قطارنا سيلغى. كان هناك خط آخر ممكن، لكنه لم يكن سيغادر إلا متأخرًا جدًا. لذلك ذهبنا إلى اليسار نحو مركز الخدمة. وهناك دفعت شركة السكك الحديدية ثمن سيارة أجرة إلى المطار.",questions:["Wo waren die Plätze besetzt?","Warum gingen sie zum Servicezentrum?","Wer bezahlte das Taxi?"]}
  ];

  const flashcards = vocabulary.map(item => ({tag:item.category,front:`${item.article ? item.article + " " : ""}${item.de}`,back:`${item.ar} · ${item.en}`,extra:item.example}));

  const quiz = [
    {q:"اختر الأداة الصحيحة: ___ Bahnhof",options:["der","die","das","den"],answer:0,explain:"Bahnhof مذكر: der Bahnhof."},
    {q:"ما الجملة الصحيحة بمعنى: نحن ننتظر القطار؟",options:["Wir warten den Zug.","Wir warten auf den Zug.","Wir warten an den Zug.","Wir warten für den Zug."],answer:1,explain:"warten يأتي مع auf + Akkusativ: auf den Zug."},
    {q:"صيغة du من schließen هي:",options:["du schließst","du schließt","du schliesstet","du geschlossen"],answer:1,explain:"الصيغة الصحيحة du schließt؛ لا نضيف s أخرى بعد ß."},
    {q:"أي جملة في Perfekt؟",options:["Ich bezahle.","Ich bezahlte.","Ich habe bezahlt.","Ich werde bezahlen."],answer:2,explain:"Perfekt = haben/sein + Partizip II: habe bezahlt."},
    {q:"عكس voll هو:",options:["offen","leer","fertig","besetzt"],answer:1,explain:"voll = ممتلئ، leer = فارغ."},
    {q:"Gehen Sie geradeaus تعني:",options:["اذهب يسارًا","اصعد إلى أعلى","اذهب مباشرة","انتظر هنا"],answer:2,explain:"geradeaus = مباشرة إلى الأمام."},
    {q:"أي تعبير يعني: في المطار؟",options:["zum Flughafen","am Flughafen","vom Flughafen","durch Flughafen"],answer:1,explain:"am Flughafen = an dem Flughafen، أي في/عند المطار."},
    {q:"الماضي البسيط من verlieren هو:",options:["verlor","verliert","verloren","verlies"],answer:0,explain:"verlieren – verlor – hat verloren."},
    {q:"أي جملة أدق لمعنى أشعر بالبرد؟",options:["Ich bin kalt.","Mir ist kalt.","Mich ist kalt.","Ich habe kalt."],answer:1,explain:"الإحساس بالبرد يُقال Mir ist kalt."},
    {q:"اختر الترتيب الصحيح:",options:["Gestern ich war am Bahnhof.","Gestern war ich am Bahnhof.","Gestern ich am Bahnhof war.","War gestern am Bahnhof ich."],answer:1,explain:"عند بدء الجملة بظرف، يبقى الفعل في المركز الثاني: Gestern war ich…"},
    {q:"أي كلمة تعني مشغول/محجوز؟",options:["geschlossen","besetzt","möglich","fertig"],answer:1,explain:"besetzt تستعمل للمقعد أو الخط أو الغرفة المشغولة."},
    {q:"صيغة Futur I الصحيحة هي:",options:["Wir haben warten.","Wir werden warten.","Wir sind gewartet.","Wir warteten werden."],answer:1,explain:"Futur I = werden مصرّف + المصدر في نهاية الجملة."},
    {q:"ما معنى Die Apotheke ist links vom Bahnhof؟",options:["الصيدلية داخل المحطة","الصيدلية بعيدة عن المحطة","الصيدلية على يسار المحطة","الصيدلية مغلقة"],answer:2,explain:"links von + Dativ = على يسار."},
    {q:"أي كلمة تناسب: Das Frühstück ist schon ___؟",options:["fertig","weit","gestern","links"],answer:0,explain:"fertig = جاهز أو منتهٍ."},
    {q:"اختر الجملة الصحيحة:",options:["Eine frühe Abfahrt ist möglich.","Eine früh Abfahrt ist möglich.","Ein frühe Abfahrt möglich ist.","Möglich eine Abfahrt früh ist."],answer:0,explain:"قبل الاسم المؤنث مع eine تأخذ الصفة النهاية -e: eine frühe Abfahrt."}
  ];

  const navGroups = [
    {title:"ابدأ وافهم الكلمات",items:[
      {id:"start",label:"ابدأ هنا وخريطة التعلم"},
      {id:"vocabulary",label:"قاموس المفردات التفاعلي"},
      {id:"nouns",label:"الأسماء والأدوات والجمع"},
      {id:"verbs",label:"الأفعال والتصريف"}
    ]},
    {title:"ركّب اللغة",items:[
      {id:"tenses",label:"الأزمنة والضمائر"},
      {id:"directions",label:"الاتجاهات والمكان"},
      {id:"sentences",label:"جمل الحياة اليومية"},
      {id:"dialogues",label:"حوارات مترابطة"},
      {id:"readings",label:"قطع قراءة واستماع"}
    ]},
    {title:"تدرّب واختبر نفسك",items:[
      {id:"builder",label:"مصنع الجملة"},
      {id:"flashcards",label:"البطاقات المتقلبة"},
      {id:"practice",label:"تمارين فورية"},
      {id:"quiz",label:"اختبار بنتيجة"},
      {id:"reference",label:"المرجع السريع"}
    ]}
  ];

  const modules = {
    start:{title:"ابدأ هنا",kicker:"Deutsch Wortschatz Lab",lead:"حوّل 35 كلمة أساسية إلى لغة يمكنك استخدامها: اسمعها، افهم موقعها في الجملة، صرّف الأفعال، ثم قابلها في حوارات وقطع وتمارين متكررة.",html:`
      <section class="hero">
        <div>
          <p class="eyebrow light">من المفردة إلى موقف كامل</p>
          <h2>لا تحفظ ${de("Bahnhof")} وحدها؛ تعلّم كيف تقول أين هو، وكيف ذهبت إليه أمس، وكيف ستنتظر هناك غدًا.</h2>
          <p>الموقع يعيد الكلمات نفسها في ضمائر وأزمنة وسياقات مختلفة، لأن التكرار المتنوع أقوى من قائمة ترجمة ثابتة.</p>
          <div class="hero-actions"><button class="primary-button" data-route="vocabulary" type="button">ابدأ بالقاموس</button><button class="ghost-button light-border" data-route="tenses" type="button">افتح معمل الأزمنة</button></div>
        </div>
        <div class="hero-orbit" aria-hidden="true">
          <span class="orbit-word w1">Bahnhof</span><span class="orbit-word w2">warten</span><span class="orbit-word w3">gestern</span><span class="orbit-word w4">geradeaus</span><span class="orbit-word w5">geschlossen</span><strong>DE</strong>
        </div>
      </section>
      <section class="section-block">${section("كيف تستخدم الموقع","مسار مقترح من أربع دورات قصيرة بدل جلسة حفظ واحدة طويلة")}
        <div class="learning-path">
          <article><span>1</span><h3>اسمع وتعرّف</h3><p>افتح القاموس، شغّل النطق، ولاحظ الأداة والجملة.</p><button data-route="vocabulary">القاموس ←</button></article>
          <article><span>2</span><h3>غيّر الضمير والزمن</h3><p>قارن ich وdu وwir، ثم Präsens وPerfekt وFutur I.</p><button data-route="tenses">الأزمنة ←</button></article>
          <article><span>3</span><h3>اقرأ في سياق</h3><p>استمع إلى الحوارات والقطع، ثم أعدها بصوتك.</p><button data-route="readings">القطع ←</button></article>
          <article><span>4</span><h3>استرجع دون مساعدة</h3><p>استخدم البطاقات والتمارين والاختبار النهائي.</p><button data-route="practice">التمارين ←</button></article>
        </div>
      </section>
      <section class="section-block stats-grid">
        <div class="stat-card"><strong>35</strong><span>كلمة مستهدفة</span></div><div class="stat-card"><strong>6</strong><span>أسماء مع أدواتها</span></div><div class="stat-card"><strong>5</strong><span>أفعال بتصريف كامل</span></div><div class="stat-card"><strong>60+</strong><span>جملة وسياق ألماني</span></div>
      </section>
      ${callout("قاعدة النطق","استخدم زر السماعة بجانب كل نص ألماني. الموقع يفضّل صوت Google Deutsch إن كان متاحًا في Chrome، ثم يختار أفضل صوت ألماني موجود على جهازك. يمكنك تغيير الصوت والسرعة من الشريط العلوي.","success")}
    `},

    vocabulary:{title:"قاموس المفردات التفاعلي",kicker:"35 كلمة · بحث وفرز واستماع",lead:"رشّح الكلمات حسب الفئة، افتح تفاصيل كل بطاقة، استمع للكلمة والجملة، ثم صنّفها: جديدة، أتعلمها، أو أتقنتها.",html:`
      <section class="tool-panel">
        <div class="filter-row"><div id="vocab-filters" class="chip-row"></div><label class="compact-field">العرض<select id="vocab-status-filter"><option value="all">كل الحالات</option><option value="new">جديدة</option><option value="learning">أتعلمها</option><option value="known">أتقنتها</option></select></label></div>
        <div class="vocab-summary"><strong id="vocab-count">35</strong><span>كلمة ظاهرة</span><div class="mini-progress"><span id="mastery-bar"></span></div><small id="mastery-label">0 متقنة</small></div>
      </section>
      <section id="vocab-grid" class="vocab-grid" aria-live="polite"></section>
    `},

    nouns:{title:"الأسماء: الأداة والجمع والمكان",kicker:"der · die · das",lead:"احفظ الاسم مع أداته، لا منفصلًا عنها. ستلاحظ أيضًا الفرق بين البقاء في المكان والحركة إليه.",html:`
      <section class="section-block">${section("الأسماء الستة","اضغط على أي صف لسماع الاسم وجملته")}
        <div class="table-wrap"><table><thead><tr><th>الاسم</th><th>الجمع/الاستعمال</th><th>في المكان</th><th>إلى المكان</th><th>مثال</th></tr></thead><tbody>
          <tr data-speak="Der Bahnhof ist ganz nah."><td>${de("der Bahnhof")}</td><td>${de("die Bahnhöfe")}</td><td>${de("am Bahnhof")}</td><td>${de("zum Bahnhof")}</td><td>${de("Der Bahnhof ist ganz nah.")}</td></tr>
          <tr data-speak="Wir warten am Flughafen."><td>${de("der Flughafen")}</td><td>${de("die Flughäfen")}</td><td>${de("am Flughafen")}</td><td>${de("zum Flughafen")}</td><td>${de("Wir warten am Flughafen.")}</td></tr>
          <tr data-speak="Die Apotheke ist noch offen."><td>${de("die Apotheke")}</td><td>${de("die Apotheken")}</td><td>${de("in der Apotheke")}</td><td>${de("zur Apotheke")}</td><td>${de("Die Apotheke ist noch offen.")}</td></tr>
          <tr data-speak="Die Kleidung ist billig, aber gut."><td>${de("die Kleidung")}</td><td>غالبًا بلا جمع</td><td>— (اسم غير مكاني)</td><td>—</td><td>${de("Die Kleidung ist billig, aber gut.")}</td></tr>
          <tr data-speak="Das Frühstück ist schon fertig."><td>${de("das Frühstück")}</td><td>غالبًا مفرد</td><td>${de("beim Frühstück")}</td><td>${de("zum Frühstück")}</td><td>${de("Das Frühstück ist schon fertig.")}</td></tr>
          <tr data-speak="Im Urlaub stehe ich spät auf."><td>${de("der Urlaub")}</td><td>${de("die Urlaube")} نادر</td><td>${de("im Urlaub")}</td><td>${de("in den Urlaub")}</td><td>${de("Im Urlaub stehe ich spät auf.")}</td></tr>
        </tbody></table></div>
      </section>
      <div class="two-col section-block">
        ${callout("المكان الثابت: Dativ",`${de("Ich bin am Bahnhof.")} = أنا موجود عند محطة القطار. ${de("Wir sind in der Apotheke.")} = نحن داخل الصيدلية.`,"info")}
        ${callout("الحركة إلى المكان",`${de("Ich gehe zum Bahnhof.")} = أذهب إلى المحطة. ${de("Sie geht zur Apotheke.")} = هي تذهب إلى الصيدلية.`,"warning")}
      </div>
      <section class="section-block">${section("درّب الأداة")}
        <div id="article-trainer" class="trainer-card"></div>
      </section>
    `},

    verbs:{title:"الأفعال والتصريف",kicker:"verkaufen · bezahlen · schließen · warten · verlieren",lead:"اختر فعلًا وشاهد تصريفه مع الضمائر الستة، ثم قارن الحاضر والماضي المحكي والماضي البسيط والمستقبل.",html:`
      <section class="tool-panel verb-controls"><label>الفعل<select id="verb-select"></select></label><div id="verb-tense-tabs" class="segmented"><button data-verb-view="present" class="active">Präsens</button><button data-verb-view="past">الماضي</button><button data-verb-view="future">Futur I</button></div></section>
      <section id="verb-stage" class="verb-stage" aria-live="polite"></section>
      <section class="section-block">${section("ملاحظات لا تُفوّت")}
        <div class="card-grid three">
          <article class="content-card"><h3>${de("warten auf + Akkusativ")}</h3><p>${de("Wir warten auf den Zug.")} وليس <s>${de("Wir warten den Zug.")}</s>.</p>${speak("Wir warten auf den Zug.")}</article>
          <article class="content-card"><h3>${de("schließen → geschlossen")}</h3><p>${de("Sie hat die Apotheke geschlossen.")} لكن حالة المكان: ${de("Die Apotheke ist geschlossen.")}</p>${speak("Sie hat die Apotheke geschlossen. Die Apotheke ist geschlossen.")}</article>
          <article class="content-card"><h3>${de("verlieren → verloren")}</h3><p>${de("Ich verlor den Pass.")} في Präteritum، و${de("Ich habe den Pass verloren.")} في Perfekt.</p>${speak("Ich verlor den Pass. Ich habe den Pass verloren.")}</article>
        </div>
      </section>
    `},

    tenses:{title:"الأزمنة والضمائر",kicker:"نفس الكلمات بصور متعددة",lead:"لاحظ مكان الفعل، والفعل المساعد، والمصدر في النهاية. يمكنك ترشيح الأمثلة حسب الزمن أو الضمير وتشغيل كل جملة.",html:`
      <section class="tool-panel"><div id="tense-filters" class="chip-row"></div><label class="compact-field">الضمير<select id="pronoun-filter"><option value="all">كل الضمائر</option></select></label></section>
      <section id="tense-grid" class="tense-grid"></section>
      <section class="section-block">${section("خريطة ترتيب الجملة")}
        <div class="syntax-lanes">
          <div><span>1</span><strong>عنصر أول</strong><em>${de("Gestern")}</em></div><b>+</b><div class="accent"><span>2</span><strong>الفعل المصرف</strong><em>${de("habe")}</em></div><b>+</b><div><span>3</span><strong>الفاعل/الباقي</strong><em>${de("ich Kleidung")}</em></div><b>+</b><div class="accent2"><span>آخر</span><strong>الجزء الثاني</strong><em>${de("verkauft")}</em></div>
        </div>
        <p class="center-note">${speak("Gestern habe ich Kleidung verkauft.","استمع إلى الترتيب")}</p>
      </section>
      ${callout("ملاحظة عملية","في المحادثة اليومية الألمانية يُستخدم Perfekt كثيرًا: ich habe gewartet. أما Präteritum فيظهر أكثر في الكتابة والسرد، مع شيوع war وhatte والأفعال الناقصة في الكلام أيضًا.","info")}
    `},

    directions:{title:"الاتجاهات والمكان",kicker:"links · rechts · geradeaus · oben · unten · innen · außen",lead:"تدرّب على فهم الطريق بصريًا، ثم استمع إلى التعليمات. الكلمات لا تتغير، لكن تراكيب nach وvon تحدد الحركة والموقع.",html:`
      <section class="direction-lab">
        <div class="map-card" id="direction-map" aria-label="خريطة تفاعلية">
          <div class="street horizontal"></div><div class="street vertical"></div>
          <div class="place station">🚉<strong>Bahnhof</strong></div><div class="place pharmacy">✚<strong>Apotheke</strong></div><div class="place airport">✈<strong>Flughafen-Bus</strong></div><div class="place cafe">☕<strong>Café oben</strong></div>
          <div class="walker" id="walker" aria-hidden="true">●</div>
        </div>
        <div class="direction-controls"><p class="eyebrow">اختر مسارًا</p><div id="route-buttons" class="route-buttons"></div><div id="route-instruction" class="instruction-card" aria-live="polite"></div></div>
      </section>
      <section class="section-block">${section("الحركة مقابل الموضع")}
        <div class="table-wrap"><table><thead><tr><th>الموضع</th><th>الحركة</th><th>مثال</th></tr></thead><tbody>
          <tr><td>${de("links / rechts")}</td><td>${de("nach links / nach rechts")}</td><td>${de("Gehen Sie nach rechts. Die Apotheke ist links.")}</td></tr>
          <tr><td>${de("oben / unten")}</td><td>${de("nach oben / nach unten")}</td><td>${de("Fahren Sie nach oben. Die Toiletten sind unten.")}</td></tr>
          <tr><td>${de("innen / außen")}</td><td>${de("nach innen / nach außen")}</td><td>${de("Innen ist es heiß; außen ist es kalt.")}</td></tr>
          <tr><td>${de("nah / weit")}</td><td>—</td><td>${de("Die Apotheke ist nah, der Flughafen ist weit.")}</td></tr>
        </tbody></table></div>
      </section>
    `},

    sentences:{title:"جمل الحياة اليومية",kicker:"تكرار متنوع بلا حفظ آلي",lead:"الجمل تجمع الكلمات معًا في السفر والشراء والطعام والاتجاهات. أخفِ الترجمة وحاول فهمها، ثم شغّل الصوت.",html:`
      <section class="tool-panel"><div id="sentence-filters" class="chip-row"></div><label class="toggle-label"><input id="translation-toggle" type="checkbox" checked><span>إظهار العربية</span></label></section>
      <section id="sentence-list" class="sentence-list"></section>
    `},

    dialogues:{title:"حوارات مترابطة",kicker:"استماع وأدوار",lead:"اختر حوارًا، استمع إليه كاملًا أو سطرًا بسطر، ثم فعّل وضع التمثيل لإخفاء أحد الطرفين والرد مكانه.",html:`
      <section class="dialogue-shell"><div id="dialogue-list" class="dialogue-list"></div><div id="dialogue-stage" class="dialogue-stage"></div></section>
    `},

    readings:{title:"قطع قراءة واستماع",kicker:"A1–A2",lead:"كل قطعة تعيد الكلمات في سياق طبيعي وبأزمنة مختلفة. استمع أولًا، اقرأ ثانيًا، ثم أجب عن أسئلة الفهم.",html:`
      <section class="reading-shell"><div id="reading-tabs" class="reading-tabs"></div><article id="reading-stage" class="reading-stage"></article></section>
    `},

    builder:{title:"مصنع الجملة",kicker:"اختر ثم شاهد التركيب",lead:"أنشئ جملًا صحيحة بتغيير الضمير والزمن والفعل والمكان. الهدف هو رؤية ما يتغيّر وما يبقى ثابتًا.",html:`
      <section class="builder-grid">
        <form id="sentence-builder" class="builder-controls">
          <label>الضمير<select id="builder-pronoun"><option value="ich">ich</option><option value="du">du</option><option value="er">er</option><option value="wir">wir</option><option value="ihr">ihr</option><option value="sie">sie (هم)</option><option value="Sie">Sie (حضرتك)</option></select></label>
          <label>الزمن<select id="builder-tense"><option value="present">Präsens</option><option value="perfect">Perfekt</option><option value="preterite">Präteritum</option><option value="future">Futur I</option></select></label>
          <label>الفعل<select id="builder-verb"><option value="warten">warten</option><option value="bezahlen">bezahlen</option><option value="verkaufen">verkaufen</option><option value="schließen">schließen</option><option value="verlieren">verlieren</option></select></label>
          <label>التكملة<select id="builder-object"><option value="auf den Zug am Bahnhof">auf den Zug am Bahnhof</option><option value="das Frühstück am Flughafen">das Frühstück am Flughafen</option><option value="billige Kleidung">billige Kleidung</option><option value="die Apotheke früh">die Apotheke früh</option><option value="den Pass im Urlaub">den Pass im Urlaub</option></select></label>
          <button class="primary-button" type="submit">كوّن الجملة</button>
        </form>
        <div id="builder-result" class="builder-result" aria-live="polite"></div>
      </section>
      <section class="section-block">${section("تحدّي الترتيب")}
        <div id="word-order-game" class="order-game"></div>
      </section>
    `},

    flashcards:{title:"البطاقات المتقلبة",kicker:"استرجاع نشط",lead:"اقرأ الوجه الألماني وحاول استدعاء المعنى والجملة. اضغط أو استخدم Enter/Space لقلب البطاقة.",html:`
      <section class="flash-toolbar"><div id="flash-filters" class="chip-row"></div><div class="flash-actions"><span id="flash-count"></span><button id="shuffle-flashcards" class="secondary-button" type="button">خلط</button><button id="reset-flashcards" class="secondary-button" type="button">إرجاع الوجوه</button></div></section>
      <section id="flash-grid" class="flash-grid"></section>
    `},

    practice:{title:"تمارين فورية",kicker:"تصحيح مباشر",lead:"اختر نوع التدريب. تحصل على تفسير بعد كل إجابة، وتُحفظ أخطاؤك محليًا للمراجعة.",html:`
      <section class="practice-tabs segmented"><button class="active" data-practice="meaning">المعنى</button><button data-practice="cloze">أكمل الجملة</button><button data-practice="direction">الاتجاه</button><button data-practice="conjugation">التصريف</button></section>
      <section id="practice-app" class="practice-app"></section>
    `},

    quiz:{title:"الاختبار النهائي",kicker:"15 سؤالًا بنتيجة محفوظة",lead:"اختبار شامل للأدوات والتصريف والأزمنة والاتجاهات والحالات. بعد كل إجابة يظهر السبب لا مجرد علامة صح أو خطأ.",html:`<section id="quiz-app" class="quiz-shell"></section>`},

    reference:{title:"المرجع السريع",kicker:"كل ما تحتاجه في صفحة واحدة",lead:"جدول مضغوط للكلمات وقواعد التصريف والتراكيب. مناسب للمراجعة والطباعة.",html:`
      <section class="section-block">${section("الكلمات الـ35")}
        <div id="reference-table" class="table-wrap reference-table"></div>
      </section>
      <section class="section-block">${section("صيغ الأفعال الأساسية")}
        <div class="table-wrap"><table><thead><tr><th>Infinitiv</th><th>er/sie/es</th><th>Präteritum</th><th>Perfekt</th><th>تركيب مهم</th></tr></thead><tbody>
          <tr><td>${de("verkaufen")}</td><td>${de("verkauft")}</td><td>${de("verkaufte")}</td><td>${de("hat verkauft")}</td><td>${de("Kleidung verkaufen")}</td></tr>
          <tr><td>${de("bezahlen")}</td><td>${de("bezahlt")}</td><td>${de("bezahlte")}</td><td>${de("hat bezahlt")}</td><td>${de("die Rechnung bezahlen")}</td></tr>
          <tr><td>${de("schließen")}</td><td>${de("schließt")}</td><td>${de("schloss")}</td><td>${de("hat geschlossen")}</td><td>${de("Die Apotheke ist geschlossen.")}</td></tr>
          <tr><td>${de("warten")}</td><td>${de("wartet")}</td><td>${de("wartete")}</td><td>${de("hat gewartet")}</td><td>${de("auf + Akkusativ")}</td></tr>
          <tr><td>${de("verlieren")}</td><td>${de("verliert")}</td><td>${de("verlor")}</td><td>${de("hat verloren")}</td><td>${de("den Pass verlieren")}</td></tr>
        </tbody></table></div>
      </section>
      <div class="two-col section-block">
        ${callout("مفاتيح المكان",`${de("am Bahnhof, am Flughafen, in der Apotheke, im Urlaub, beim Frühstück")}`,"info")}
        ${callout("مفاتيح الاتجاه",`${de("geradeaus, nach links, nach rechts, oben, unten, innen, außen, nah, weit")}`,"success")}
      </div>
    `}
  };

  window.GermanContent = {vocabulary,verbs,pronouns,tenseExamples,sentenceBank,dialogues,readings,flashcards,quiz,navGroups,modules};
})();
