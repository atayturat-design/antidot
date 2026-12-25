// Открытый мир: город из двадцати пяти районов, мини-карта и большая карта, жители с заданиями, боссы, припасы.
// Всё живёт под флагом S.open, прогресс лежит в meta.ow. Сюжет внутри мира подключает openstory.js через OPENW.x.
const OPENW={x:{}};window.OPENW=OPENW;
(()=>{
const HP_=Math.PI/2,TAU=Math.PI*2;
const HUB=[0,-3],SPAWN=[0,9],SAFE=17;
const BOUNDS={x:130,z0:-139,z1:139},BASE={x:72,z0:-80,z1:80},X=OPENW.x;
// на сколько глав продвинулся сюжет (открывает районы)
const progress=()=>X.progress?X.progress():99;

// ================= РАЙОНЫ =================
// col/row сетки 3×3; улицы идут по x=±24 и z=±27
const D=[
 {id:'hosp',n:'Больничный городок',dg:4,c:1,r:1,col:'#3a3660',th:[0x8a7ab8,0x1c1636,0xece2ff,0x2e2848,0xb8ff4a],k:{spider:3,zombie:2,spitter:1,ghost:.7,medic:.3}},
 {id:'park',n:'Старый парк',dg:3,c:2,r:1,col:'#28492e',th:[0x6f9a80,0x10261e,0xe4f8e0,0x243a2a,0xff2a1c],k:{dog:2,zombie:2,spider:1,runner:1,leaper:.5}},
 {id:'ind',n:'Промзона',dg:4,c:3,r:1,col:'#5a3424',th:[0xc4603c,0x2c0c10,0xffdca8,0x4a241a,0xffffff],k:{zombie:3,soldier:1,brute:.5,riot:.5,burner:.4,bomber:.3}},
 {id:'res',n:'Жилые кварталы',dg:2,c:1,r:2,col:'#3c4250',th:[0x7288b0,0x16203a,0xffe9d0,0x30384c,0xff2a1c],k:{zombie:4,runner:1,crawler:1,dog:.4,playdead:.3}},
 {id:'hub',n:'Площадь у метро',dg:0,c:2,r:2,col:'#4a4436',th:[0xc8985c,0x3a2414,0xfff0c8,0x54412c,0xff2a1c],k:{zombie:1}},
 {id:'mart',n:'Рынок',dg:2,c:3,r:2,col:'#584628',th:[0xd09a50,0x44220e,0xfff0c0,0x5a3e22,0xff2a1c],k:{zombie:3,runner:2,leaper:.8,screamer:.3,bloater:.4}},
 {id:'school',n:'Школа №4',dg:2,c:1,r:3,col:'#41505a',th:[0x80a0a8,0x182c34,0xf0fae8,0x324248,0xff2a1c],k:{zombie:3,runner:1,screamer:.5,crawler:1}},
 {id:'depot',n:'Автовокзал',dg:1,c:2,r:3,col:'#46463c',th:[0xb0a078,0x2c2818,0xfff4cc,0x403a28,0xff2a1c],k:{zombie:4,runner:1,soldier:.4}},
 {id:'port',n:'Порт',dg:3,c:3,r:3,col:'#24445a',th:[0x6a9ab8,0x0c2234,0xe8f4ff,0x243848,0xff2a1c],k:{zombie:3,crawler:2,bloater:.8,spitter:.8,soldier:.5,leech:.3}},
 // внешнее кольцо: need — сколько глав нужно пройти, чтобы сняли оцепление
 {id:'forest',n:'Лесная окраина',need:0,dg:2,c:0,r:0,col:'#1e3a24',th:[0x5a8a70,0x0c1e18,0xd8f0d0,0x1c3022,0xff2a1c],k:{zombie:2,spider:2,dog:.6}},
 {id:'rangers',n:'Лесничество',need:1,dg:3,c:1,r:0,col:'#2c4a2a',th:[0x6a8a60,0x14240e,0xe8f4d0,0x2a3820,0xff2a1c],k:{dog:2,spider:2,zombie:2,burrow:.5}},
 {id:'stadium',n:'Стадион «Труд»',need:1,dg:3,c:2,r:0,col:'#2e5040',th:[0x8098b0,0x16202e,0xf0f4ff,0x303a44,0xff2a1c],k:{zombie:3,runner:2,leaper:1,screamer:.4}},
 {id:'tower',n:'Телевышка',need:4,dg:4,c:3,r:0,col:'#46345a',th:[0x9070b0,0x201030,0xf0e0ff,0x34244a,0xb8ff4a],k:{zombie:2,drone:1,prism:.6,pure:.6,soldier:.5}},
 {id:'labz',n:'Институт «Вектор»',need:5,dg:5,c:4,r:0,col:'#1e4a4a',th:[0x50b0a0,0x08221e,0xd8fff4,0x1c3a36,0xb8ff4a],k:{zombie:2,prism:.8,pure:.8,twin:.5,spitter:.6}},
 {id:'avenue',n:'Въездной проспект',need:1,dg:2,c:0,r:1,col:'#44464e',th:[0x8890a8,0x1c2030,0xfff0d8,0x343a48,0xff2a1c],k:{zombie:4,runner:1,riot:.5,crawler:.6}},
 {id:'bridgez',n:'Набережная',need:4,dg:4,c:4,r:1,col:'#264a5c',th:[0x60a0c0,0x0a2030,0xe0f4ff,0x1e3848,0xff2a1c],k:{pure:1,runner:1,drone:.6,zombie:2,leech:.8}},
 {id:'garages',n:'Гаражный кооператив',need:2,dg:2,c:0,r:2,col:'#4e3c30',th:[0xb08860,0x2a1c10,0xffe8c0,0x44301e,0xff2a1c],k:{zombie:3,dog:1,crawler:1,bomber:.4}},
 {id:'clinic',n:'Клиника «Тишина»',need:6,dg:4,c:4,r:2,col:'#3c3c58',th:[0x8088b8,0x141632,0xe4e8ff,0x282c48,0xb8ff4a],k:{ghost:1,crawler:2,prism:.6,twin:.5,mimic:.4}},
 {id:'graves',n:'Старое кладбище',need:3,dg:3,c:0,r:3,col:'#2e3438',th:[0x708890,0x101a20,0xd8e8f0,0x222c30,0x9affd0],k:{zombie:3,crawler:2,ghost:.8,playdead:1}},
 {id:'burnz',n:'Выжженный квартал',need:7,dg:5,c:4,r:3,col:'#6a2a18',th:[0xd8501c,0x340800,0xffc080,0x501a08,0xffffff],k:{burner:2,runner:2,burrow:.6,zombie:2,bomber:.4}},
 {id:'home',n:'Пригород',need:8,dg:4,c:0,r:4,col:'#4a3a52',th:[0xa87898,0x2a1630,0xffe0e8,0x40283c,0xff2a1c],k:{zombie:3,twin:.6,thief:.4,runner:1}},
 {id:'private',n:'Частный сектор',need:3,dg:3,c:1,r:4,col:'#4a442c',th:[0xa89860,0x28200c,0xfff0c0,0x403618,0xff2a1c],k:{zombie:3,dog:1.5,runner:1,thief:.3}},
 {id:'freight',n:'Товарная станция',need:2,dg:3,c:2,r:4,col:'#48403a',th:[0xa08878,0x261c18,0xffe8d8,0x3a2e28,0xff2a1c],k:{zombie:3,soldier:1,riot:.6,brute:.4}},
 {id:'docks',n:'Старые доки',need:4,dg:4,c:3,r:4,col:'#1c3c4c',th:[0x5088a0,0x061a28,0xd0ecff,0x183040,0xff2a1c],k:{crawler:2,bloater:1,spitter:1,zombie:2,leech:.6}},
 {id:'dump',n:'Свалка',need:5,dg:5,c:4,r:4,col:'#3e4a24',th:[0x90a040,0x1e2408,0xf4ffb0,0x303a10,0xffffff],k:{zombie:2,dog:2,bloater:.8,brute:.6,burrow:.6}}];
const XR=[[-130,-82],[-72,-28],[-20,20],[28,72],[82,130]],ZR=[[-139,-90],[-80,-31],[-23,23],[31,80],[90,139]];
for(const d of D){d.x0=XR[d.c][0];d.x1=XR[d.c][1];d.z0=ZR[d.r][0];d.z1=ZR[d.r][1];d.cx=(d.x0+d.x1)/2;d.cz=(d.z0+d.z1)/2;TH['ow_'+d.id]={c:d.th,d:.024}}
const DIST=Object.fromEntries(D.map(d=>[d.id,d]));
const GRID=[];for(const d of D)GRID[d.r*5+d.c]=d;
const band=(v,a,b)=>v<-b?0:v<-a?1:v>b?4:v>a?3:2;
const distAt=(x,z)=>GRID[band(z,27,85)*5+band(x,24,77)];
const unlocked=d=>progress()>=(d.need||0);

// боссы стоят на своих местах, пока их не победят
const BOSSES={
 alpha:{at:[-4,-64],n:'Вожак стаи'},butcher:{at:[52,-4],n:'Мясник'},chief:{at:[-52,-52],n:'Главврач'},
 gromov:{at:[52,-62],n:'Капитан Громов'},driver:{at:[-2,63],n:'Машинист'},lynx:{at:[52,58],n:'Рысь'},
 coach:{kind:'bruiser',at:[2,-116],n:'Тренер'},scrap:{kind:'bruiser',at:[108,112],n:'Старьёвщик'}};

// ================= ЖИТЕЛИ =================
const NPC={
 // жильцы на этажах: место назначается по ближайшему подходящему дому
 klava:{n:'Клавдия Петровна',role:'Жиличка, третий этаж',at:[-31,-34],c:0x6a3a5a,girl:1,room:{near:[-52,-40],f:2},idle:['Кто на лестнице? Живые? Заходите, только тихо.']},
 tema:{n:'Тёма',role:'Мальчик из соседнего подъезда',at:[33,37],c:0x2a6a8a,s:.72,room:{near:[-50,20],f:1},idle:['Мама сказала никому не открывать. А дверь и так не закрывается.']},
 boris:{n:'Борис Ильич',role:'Инженер домоуправления',at:[32,-7],c:0x3a4a2a,room:{near:[45,-30],f:1},idle:['Трубы, провода, крыши. Всё это ещё кому-то нужно.']},
 lida:{n:'Лида',role:'Медсестра на дому',at:[7,40],c:0xb8b4aa,girl:1,room:{near:[-40,50],f:1},idle:['Бинтов мало, людей много. Обычный вторник.']},
 gena:{n:'Гена',role:'Радиолюбитель на верхнем этаже',at:[33,-35],c:0x8a5a14,room:{near:[60,20],f:3},idle:['С высоты лучше ловит. И реже кусают.']},
 sonya:{n:'Соня',role:'Художница из мансарды',at:[-32,36],c:0x7a1a2a,girl:1,room:{near:[30,55],f:2},idle:['Я рисую тех, кого помню. Пока помню.']},
 step:{n:'Степаныч',role:'машинист метро на пенсии',at:[-7,-7],c:0x3a2a14,hat:'cap',look:0xd8a040,
  idle:['Я сорок лет возил людей под землёй. Теперь вожу только себя — от костра до палатки.','Площадь пока тихая. Они не любят огонь и мои песни.']},
 liza:{n:'Лиза',role:'девочка, восемь лет',at:[8,5],c:0x8a1830,girl:1,s:.64,look:0xff6070,
  idle:['Я не боюсь. Почти.','Мама говорила: если страшно, считай фонари.']},
 marina:{n:'Доктор Марина',role:'последний врач городской больницы',at:[-31,-34],c:0x9a9ea6,girl:1,hat:'mask',look:0x9ae8ff,
  idle:['Спала я в понедельник. Какой сегодня день?','Если укусят — не геройствуйте. Сразу ко мне.']},
 gosha:{n:'Гоша',role:'торгаш с рынка, честный по четвергам',at:[32,-7],c:0x2a4a14,hat:'ushanka',look:0xb8e040,
  idle:['Друг! Есть всё. То, чего нет, тоже есть, но дороже.','Конец света, а аренду никто не отменял. Шучу. Отменили.']},
 yusup:{n:'Юсуп',role:'бригадир грузчиков порта',at:[33,37],c:0x0e2a4a,hat:'helmet',look:0x60b0ff,gun:1,
  idle:['Море спокойное. Люди — нет.','Двадцать лет грузил чужое. Теперь стерегу своё.']},
 tamara:{n:'Тамара Ильинична',role:'инженер подстанции',at:[33,-35],c:0x6a3408,girl:1,hat:'helmet',look:0xffa040,
  idle:['Город ещё дышит. Пока крутится мой генератор.','Не трогайте кабели. Никакие. Никогда.']},
 ilya:{n:'Отец Илья',role:'священник из часовни в парке',at:[3,-35],c:0x0a0a0c,hat:'hood',robe:1,look:0xd8c8a0,
  idle:['Я молюсь о них тоже. Они не выбирали.','Тишина в парке обманчива.']},
 anna:{n:'Анна Павловна',role:'учительница начальных классов',at:[-32,36],c:0x3a2456,girl:1,hat:'glasses',look:0xc890ff,
  idle:['В подвале девять детей. Я веду уроки, чтобы они не слушали, что наверху.','Мел кончается. Это почему-то расстраивает сильнее всего.']},
 krot:{n:'Сержант Крот',role:'всё, что осталось от блокпоста',at:[7,40],c:0x243018,hat:'helmet',look:0x90d060,gun:1,
  idle:['Приказа отходить не было. Приказа вообще давно не было.','Патроны считай. Потом ещё раз считай.']},
 matvey:{n:'Дед Матвей',role:'жилец дома номер семь',at:[-32,9],c:0x2c2c30,hat:'cap',look:0xc0c0c8,
  idle:['Лифт не работает с восьмидесятых. Привык.','Соседи стали тише. Жаль, что не все — совсем.']},
 fedor:{n:'Лесник Фёдор',role:'тридцать лет в лесничестве',at:[-50,-104],c:0x26361a,hat:'ushanka',look:0x80c060,gun:1,
  idle:['Лес не злой. Он просто больше не наш.','Следы читаю. Последние мне не нравятся — босые и взрослые.']},
 kira:{n:'Кира',role:'бегунья, мастер спорта',at:[-10,-98],c:0x8a1420,girl:1,hat:'cap',look:0xff5060,
  idle:['Четыреста метров за пятьдесят пять секунд. Пока хватало.','Стадион пустой, а мне всё кажется, что свистят.']},
 zhora:{n:'Жора',role:'механик из двенадцатого бокса',at:[-92,8],c:0x1c2430,hat:'cap',look:0xffb040,
  idle:['Мотоцикл не ломается. Он намекает.','Всё, что ездит, стоит у костров. Бери, только верни к костру.']},
 nyura:{n:'Баба Нюра',role:'сторожиха кладбища',at:[-92,44],c:0x1a1a1e,girl:1,hat:'hood',robe:1,look:0xa0e0d0,
  idle:['Раньше они лежали тихо. Невоспитанные пошли.','Свечку поставить — не лечит. Но легче.']},
 zoya:{n:'Зоя',role:'стрелочница товарной станции',at:[-6,100],c:0x8a5a08,girl:1,hat:'helmet',look:0xffd040,
  idle:['Последний состав так и не пришёл. Я всё перевожу стрелки.','Гудок услышите — не бегите на звук. Это уже не поезд.']},
 osip:{n:'Дед Осип',role:'рыбак из старых доков',at:[40,100],c:0x14343a,hat:'ushanka',look:0x60d0e0,
  idle:['Рыба ушла. Умнее нас.','Вода помнит всё, что в неё бросили.']},
 arkasha:{n:'Аркаша',role:'радист телевышки',at:[40,-98],c:0x3a2060,hat:'glasses',look:0xc080ff,
  idle:['Эфир пустой. Кроме одного голоса, и он считает до семнадцати.','Антенна ловит всё. Даже то, что не хочу.']}};

// ================= ЗАДАНИЯ =================
// этапы: kill, fetch, find, escort, defend, boss, talk, choice
const Q={
 pills:{npc:'klava',t:'Таблетки с крыши',rw:{coins:220,med:1},offer:['Внук оставлял коробку с лекарствами на крыше высотки. Сама я туда уже не поднимусь.'],remind:'На самой крыше, за антенной.',done:['Они самые. Теперь доживу до весны.'],st:[{t:'floor',near:[-40,-40],f:5,txt:'Найдите таблетки на крыше высотки'}]},
 bear2:{npc:'tema',t:'Заяц на верхней полке',rw:{coins:140,ammo:24},offer:['Мы убегали, и заяц остался в другом доме, на втором этаже. Ему там страшно.'],remind:'Второй этаж, соседний дом.',done:['Он целый! Держи, это папины.'],st:[{t:'floor',near:[-20,40],f:1,txt:'Найдите зайца на втором этаже'}]},
 attic:{npc:'boris',t:'Кто топает сверху',rw:{coins:300,gren:2},offer:['Надо мной трое. Ходят всю ночь. Уложите их, и я наконец высплюсь.'],remind:'Этаж с топотом. Трое.',done:['Тишина. Забыл уже, как она звучит.'],st:[{t:'sweep',near:[50,-10],f:2,n:3,txt:'Очистите третий этаж'}]},
 bandage:{npc:'lida',t:'Обход по квартирам',req:['pills'],rw:{coins:260,med:2},offer:['Отнесите Клавдии Петровне перевязку. Третий этаж, вы у неё уже бывали.'],remind:'Клавдия ждёт.',done:['Спасибо. Вот вам из моих запасов.'],st:[{t:'talk',to:'klava',lines:['Это от Лидочки? Передайте, что суставы хуже, а характер прежний.']}]},
 antenna:{npc:'gena',t:'Голос в эфире',rw:{coins:380,ammo:40,med:1},offer:['Мне нужен блок питания. Он в высотке, на четвёртом этаже, и там не пусто.'],remind:'Сначала зачистить, потом забрать.',done:['Есть сигнал. Кто-то отвечает. Значит, мы не одни.'],st:[{t:'sweep',near:[60,40],f:3,n:3,txt:'Очистите четвёртый этаж высотки'},{t:'floor',near:[60,40],f:3,txt:'Заберите блок питания'}]},
 portrait:{npc:'sonya',t:'Незаконченный портрет',rw:{coins:240,gren:2},offer:['Краски остались в старой квартире, на третьем этаже. Без красной мне его не закончить.'],remind:'Третий этаж того дома.',done:['Красная на месте. Знаете, кого я рисую? Приходите потом, покажу.'],st:[{t:'floor',near:[20,70],f:2,txt:'Найдите краски на третьем этаже'}]},
 dvor:{npc:'matvey',t:'Двор номер семь',rw:{coins:120,ammo:16},
  offer:['Под окнами опять топчутся. Бывшие соседи. Здороваются зубами.','Разгони их по всему кварталу, а? Штук восемь — и я хоть ведро вынесу.'],
  remind:'Ещё шаркают. Я слышу.',done:['Тихо-то как… Держи. Копил на похороны, а они, видишь, подешевели.'],
  st:[{t:'kill',d:'res',n:8,txt:'Зачистите жилые кварталы'}]},
 kino:{npc:'matvey',t:'Семейный альбом',req:['dvor'],rw:{coins:110,gren:2},
  offer:['В третьем подъезде остался альбом. Жена клеила. Там все, кого я уже не узнаю без фотографий.','Где выронил — не помню. Где-то между домами.'],
  remind:'Красный такой, потёртый.',done:['Вот она, на даче… Спасибо, сынок. Это от меня — из старых запасов зятя.'],
  st:[{t:'find',area:[-52,6],at:[[-62,16]],kind:'book',txt:'Найдите альбом во дворах'}]},
 water:{npc:'step',t:'Топливо для костра',rw:{coins:140,ammo:24},
  offer:['Огонь — это всё, что держит их подальше. А солярка на исходе.','Три канистры: одна на рынке, две у заправки на автовокзале. Принесёшь — согрею всю площадь.'],
  remind:'Канистры не сами придут.',done:['Теперь горим до весны. Если она будет.'],
  st:[{t:'fetch',at:[[44,14],[-12,48],[15,70]],kind:'can',txt:'Соберите канистры'}]},
 train:{npc:'step',t:'Последний поезд',req:['water'],rw:{coins:350,weapon:'shotgun'},
  offer:['Семён, мой сменщик, всё ещё при составе. Бродит у автовокзала, ищет пассажиров.','Он меня учил. Я не смогу. Сделай это за меня.'],
  remind:'Семён у дальних автобусов. Он большой теперь.',done:['Отвозил своё, Сеня… Бери. Это из его кабины.'],
  st:[{t:'boss',k:'driver',txt:'Упокойте Машиниста'}]},
 bear:{npc:'liza',t:'Мишка с одним глазом',rw:{coins:80,med:1},
  offer:['Дядь… Мы убегали из школы, и я уронила Бублика.','Это мишка. У него один глаз, и он всё равно смелый.'],
  remind:'Бублик где-то в школьном дворе. Он ждёт.',done:['Бублик! …Держи, это мои конфетные деньги.'],
  st:[{t:'find',area:[-50,54],at:[[-61,66]],kind:'bear',txt:'Найдите мишку у школы'}]},
 walk:{npc:'liza',t:'К врачу',req:['bear'],rw:{coins:180,med:1,ammo:16},
  offer:['У меня болит рука. Там царапина. Я никому не говорила.','Отведёшь меня к тёте Марине? Только не беги. И не бросай.'],
  remind:'Я готова. Пойдём?',turn:'marina',done:['Это не укус. Гвоздь, ржавый гвоздь. Промоем, и всё.','Вы же это понимаете? Сегодня кому-то повезло.'],
  st:[{t:'escort',from:[8,5],to:[-31,-30],who:'liza',txt:'Проводите Лизу в больницу'}]},
 meds:{npc:'marina',t:'Три коробки надежды',rw:{coins:160,med:1,gren:1},
  offer:['У меня кончились антибиотики. Без них царапина убивает не хуже укуса.','Склад разорили, но три коробки должны лежать по корпусам.'],
  remind:'Коробки с красным крестом. По всему городку.',done:['Двенадцать человек доживут до понедельника. Спасибо.'],
  st:[{t:'fetch',at:[[-66,-70],[-36,-74],[-66,-40]],kind:'med',txt:'Соберите лекарства'}]},
 chief:{npc:'marina',t:'Обход главврача',req:['meds'],rw:{coins:400,weapon:'rifle'},
  offer:['Главврач всё ещё делает обход. С пустым шприцем, по кругу, у главного корпуса.','Он был хорошим человеком. Поэтому — пожалуйста.'],
  remind:'Он у главного корпуса. Не подпускайте близко.',done:['Его сейф теперь мой. А то, что в нём, — ваше.'],
  st:[{t:'boss',k:'chief',txt:'Остановите Главврача'}]},
 mart:{npc:'gosha',t:'Санитарный день',rw:{coins:200},
  offer:['Друг, у меня бизнес стоит. Покупатели кусаются, причём буквально.','Десять голов на рынке — и я тебя озолочу. Ну, посеребрю.'],
  remind:'Рынок всё ещё закрыт на переучёт мертвецов.',done:['Красавец! Открываемся. Деньги настоящие, проверял на зуб.'],
  st:[{t:'kill',d:'mart',n:10,txt:'Зачистите рынок'}]},
 butcher:{npc:'gosha',t:'Мясной ряд',req:['mart'],rw:{coins:380,weapon:'katana'},
  offer:['Есть проблема покрупнее. Борис, мясник. Крупный был мужчина, стал ещё крупнее.','Он занял весь ряд. Убери его, а я отдам заветную железку из-под прилавка.'],
  remind:'Борис всё рубит. Пустой прилавок, а рубит.',done:['Жалко Борю, фарш был отличный… Забирай, обещал.'],
  st:[{t:'boss',k:'butcher',txt:'Победите Мясника'}]},
 pier:{npc:'yusup',t:'Держать причал',rw:{coins:260,ammo:40},
  offer:['Ночью придёт лодка. Надо зажечь прожектор и не дать его разбить.','Я включу. Ты стоишь рядом минуту. Они сбегутся на свет.'],
  remind:'Прожектор у крана. Встань рядом и держи.',done:['Лодка видела свет. Значит, вернётся. Держи долю.'],
  st:[{t:'defend',at:[50,70],time:50,r:9,obj:'lamp',txt:'Защитите прожектор'}]},
 log:{npc:'yusup',t:'Судовой журнал',req:['pier'],rw:{coins:220,gren:3},
  offer:['В контейнерах — журнал с того сухогруза, что привёз ампулы.','Надо знать, откуда зараза. Найди.'],
  remind:'Синяя тетрадь. Где-то между контейнерами.',done:['Груз: пятьдесят ампул. Получатель: профессор Зарубин. Вот и всё.'],
  st:[{t:'find',area:[54,46],at:[[68,40]],kind:'book',txt:'Найдите журнал в порту'}]},
 power:{npc:'tamara',t:'Свет для больницы',rw:{coins:280,ammo:24,gren:1},
  offer:['Если генератор заглохнет, у Марины встанут холодильники с лекарствами.','Мне нужно шестьдесят секунд на перезапуск. Шум будет страшный.'],
  remind:'Генератор во дворе подстанции. Жду вас там.',done:['Обороты в норме. Вы спасли больше людей, чем увидите.'],
  st:[{t:'defend',at:[56,-40],time:60,r:8,obj:'gen',txt:'Защитите генератор'}]},
 guard:{npc:'tamara',t:'Капитан без приказа',req:['power'],rw:{coins:450,armor:1},
  offer:['У дальних цистерн стоит Громов со своими турелями. Стреляет во всё, что движется.','Мне нужны эти цистерны. А ему, боюсь, уже ничего не нужно.'],
  remind:'Сначала турели. Потом он.',done:['Его жилет. Вам он нужнее.'],
  st:[{t:'boss',k:'gromov',txt:'Победите капитана Громова'}]},
 wolf:{npc:'ilya',t:'Хозяин аллей',rw:{coins:320,med:1},
  offer:['По ночам воет кто-то, кто раньше был лесником. Собаки идут за ним.','Даруйте ему покой. В глубине парка, за фонтаном.'],
  remind:'Он за фонтаном. Берегитесь стаи.',done:['Царствие небесное, Игнат. И вам — спасибо.'],
  st:[{t:'boss',k:'alpha',txt:'Победите Вожака стаи'}]},
 candles:{npc:'ilya',t:'Три свечи',rw:{coins:150,ammo:16,med:1},
  offer:['Я обещал людям помянуть тех, кто не дошёл. Три лампадки остались там, где они упали.','Принесите мне их. Я зажгу.'],
  remind:'В парке, у школы и на автовокзале.',done:['Горят. Значит, их помнят.'],
  st:[{t:'fetch',at:[[-16,-74],[-24,64],[-18,75]],kind:'candle',txt:'Соберите лампадки'}]},
 bus:{npc:'krot',t:'Пассажир без билета',rw:{coins:300,ammo:40},
  offer:['В дальнем автобусе сидит Паша, водитель. Нога у него, сам не дойдёт.','Доведи до площади. Живым, это важно.'],
  remind:'Паша в дальнем конце автовокзала.',done:['Дошли оба. Ты ему теперь крёстный. Держи паёк.'],
  st:[{t:'escort',from:[13,72],to:[4,12],who:'pasha',txt:'Проведите Пашу к костру'}]},
 post:{npc:'krot',t:'Зачистка перрона',req:['bus'],rw:{coins:200,gren:2},
  offer:['Перроны опять забиты. Двенадцать целей. Выполнять.','…Пожалуйста.'],
  remind:'Двенадцать. Я считаю.',done:['Чисто сработано. Благодарность в личное дело, которого нет.'],
  st:[{t:'kill',d:'depot',n:12,txt:'Зачистите автовокзал'}]},
 // цепочка с выбором: кому отдать ящик вакцин
 case_:{npc:'step',t:'Ящик с крестом',req:['water'],rw:{coins:100},noret:1,
  offer:['По рации болтали: в порту застрял ящик с вакциной от столбняка. Настоящей.','Достань. А кому отдать — решишь сам. Желающих двое.'],
  remind:'Ящик в порту, у дальних контейнеров.',done:['Дело сделано.'],
  st:[{t:'fetch',at:[[66,74]],kind:'case',txt:'Заберите ящик в порту'},
      {t:'choice',txt:'Решите, кому отдать ящик',opts:{
        marina:{b:'Отдать ящик врачу',k:'marina',line:['Двадцать ампул… Я уже забыла, как это выглядит.','Денег у меня нет. Зато перевяжу и бронежилет от санитара отдам.'],rw:{med:1,armor:1,coins:60}},
        gosha:{b:'Продать ящик Гоше',k:'gosha',line:['Вот это по-деловому! Четыреста монет, не торгуясь. Ну, почти.','Доктору скажешь, что ящик утонул, ладно?'],rw:{coins:500}}}}]},
 yard:{npc:'marina',t:'Двор для носилок',req:['case_:marina'],rw:{coins:260,med:1,gren:2},
  offer:['Теперь у меня есть чем лечить. Нужно место, куда класть людей.','Расчистите городок. Десять заражённых — и мы развернём палатки.'],
  remind:'Они всё ещё во дворе.',done:['Первую палатку назовём вашим именем. Шучу. Но одну койку — точно.'],
  st:[{t:'kill',d:'hosp',n:10,txt:'Зачистите больничный городок'}]},
 debt:{npc:'gosha',t:'Обманутый обманщик',req:['case_:gosha'],rw:{coins:420,ammo:40},
  offer:['Беда! Ящик увели у меня из-под носа. Портовые. Теперь там Рысь, бьёт без промаха.','Верни моё честно нажитое. То есть твоё проданное.'],
  remind:'Рысь у дальнего причала.',done:['Ящик пустой… Половину всё равно отдам врачу. Только никому, у меня репутация.'],
  st:[{t:'boss',k:'lynx',txt:'Победите Рысь в порту'}]},
 radio:{npc:'anna',t:'Голос для подвала',rw:{coins:140},noret:1,
  offer:['Детям нужен голос снаружи. Хоть чей-нибудь.','В учительской автобусной станции был приёмник. Найдите, и решим, кого звать.'],
  remind:'Приёмник где-то на автовокзале.',done:['Спасибо.'],
  st:[{t:'find',area:[-6,52],at:[[-16,60]],kind:'radio',txt:'Найдите приёмник на автовокзале'},
      {t:'choice',txt:'Решите, кого звать на помощь',opts:{
        yusup:{b:'Вызвать лодку Юсупа',k:'yusup',line:['Дети? Лодка маленькая, но два рейса сделаю.','Передай учительнице: пусть собирает. И возьми за труды.'],rw:{coins:250,ammo:24}},
        krot:{b:'Вызвать патруль Крота',k:'krot',line:['Патруль — это я. Ладно, займу школу и буду держать.','Оружие своё почисти, поделюсь гранатами.'],rw:{coins:120,gren:4}}}}]},
 school:{npc:'anna',t:'Последний звонок',req:['radio'],rw:{coins:320,med:1},
  offer:['Помощь идёт. Но дверь подвала надо продержать, пока мы выводим детей.','Сорок секунд. Я буду считать вместе с ними.'],
  remind:'Встаньте у крыльца школы.',done:['Все девять. Все девять!','Вот всё, что собрали в классе. Монетки, конечно. Но от души.'],
  st:[{t:'defend',at:[-50,44],time:40,r:8,obj:'door',txt:'Защитите вход в подвал'}]}};
 Object.assign(Q,{
 traps:{npc:'fedor',t:'Стая у кордона',rw:{coins:240,ammo:24},offer:['Собаки осмелели. Вчера уволокли мои валенки, сегодня придут за ногами.','Десяток разгони вокруг лесничества.'],remind:'Воют. Значит, живы.',done:['Тишина. Держи, заслужил.'],st:[{t:'kill',d:'rangers',n:10,txt:'Зачистите лесничество'}]},
 journal:{npc:'fedor',t:'Дневник обхода',req:['traps'],rw:{coins:260,gren:2,med:1},offer:['Дневник обронил на дальней просеке. Там записано, где я видел тех, в белых халатах.'],remind:'Зелёная тетрадь, где-то у вышки лесника.',done:['Вот: грузовики от «Вектора», каждую ночь. Теперь ты знаешь, куда они ездили.'],st:[{t:'find',area:[-60,-126],at:[[-66,-132]],kind:'book',txt:'Найдите дневник лесника'}]},
 relay:{npc:'kira',t:'Эстафета',rw:{coins:280,med:1},offer:['По трибунам раскиданы три аптечки команды. Сама не доберусь — там он.'],remind:'Три аптечки по стадиону.',done:['Чистый круг. Медали нет, есть монеты.'],st:[{t:'fetch',at:[[-16,-134],[16,-134],[16,-94]],kind:'med',txt:'Соберите аптечки'}]},
 coach:{npc:'kira',t:'Финальный свисток',req:['relay'],rw:{coins:500,armor:1},offer:['Тренер так и стоит в центре поля. Гоняет мёртвых по кругу.','Он меня вырастил. Остановите его.'],remind:'Он в центре поля.',done:['Спасибо. Тренировка окончена.'],st:[{t:'boss',k:'coach',txt:'Остановите Тренера'}]},
 parts:{npc:'zhora',t:'Свечи и цепь',rw:{coins:260,ammo:24},offer:['Мотоциклы у костров — мои. Чтобы ездили, нужны запчасти из боксов.'],remind:'Три канистры по гаражам.',done:['Заведётся с пол-оборота. Катайся.'],st:[{t:'fetch',at:[[-124,-16],[-88,-18],[-122,18]],kind:'can',txt:'Соберите запчасти'}]},
 candles2:{npc:'nyura',t:'Родительский день',rw:{coins:220,med:1},offer:['Три лампадки унесли по аллеям. Без них они встают злее.'],remind:'Три огонька между могилами.',done:['Горят. Полежат ещё.'],st:[{t:'fetch',at:[[-124,36],[-88,74],[-122,74]],kind:'candle',txt:'Верните лампадки'}]},
 quiet:{npc:'nyura',t:'Тихий час',req:['candles2'],rw:{coins:300,gren:3},offer:['А тех, что уже встали, — уложи. Двенадцать душ.'],remind:'Ещё ходят.',done:['Спасибо, милок. Теперь тихий час.'],st:[{t:'kill',d:'graves',n:12,txt:'Успокойте кладбище'}]},
 switch_:{npc:'zoya',t:'Стрелка номер шесть',rw:{coins:340,ammo:40},offer:['Надо перезапустить будку, иначе цистерны покатятся на жилые дома.','Минуту держи их подальше.'],remind:'Встань у будки.',done:['Стрелка ушла. Город цел, хоть и не весь.'],st:[{t:'defend',at:[8,122],time:55,r:8,obj:'gen',txt:'Защитите стрелочную будку'}]},
 boat:{npc:'osip',t:'Проводить на причал',rw:{coins:320,med:1},offer:['Внучок мой, Паша, застрял в дальнем ангаре. Приведи ко мне.'],remind:'В конце доков.',done:['Живой! Забирай всё, что накопил.'],st:[{t:'escort',from:[66,132],to:[40,103],who:'pasha',txt:'Приведите Пашу к деду'}]},
 nets:{npc:'osip',t:'Что в сетях',req:['boat'],rw:{coins:300,gren:2},offer:['Сетью вытянул ящик да потерял на берегу. Глянь.'],remind:'Ящик у дальних свай.',done:['Ампулы… Отдай, кому нужнее. А это тебе.'],st:[{t:'find',area:[50,126],at:[[32,134]],kind:'case',txt:'Найдите ящик в доках'}]},
 signal:{npc:'arkasha',t:'Позывной',rw:{coins:420,ammo:40,med:1},offer:['Если запитать передатчик, нас услышат за сто километров. И все местные тоже.'],remind:'Передатчик у вышки.',done:['Ответили! Кто-то ещё есть. Много кого.'],st:[{t:'defend',at:[58,-118],time:60,r:9,obj:'gen',txt:'Защитите передатчик'}]},
 scrap:{npc:'zhora',t:'Король свалки',req:['parts'],rw:{coins:600,armor:1,gren:2},offer:['На свалке сидит здоровяк и жрёт мои запчасти. Буквально.'],remind:'Свалка на юго-востоке.',done:['Уважаю. Лучший бронежилет из того, что есть.'],st:[{t:'boss',k:'scrap',txt:'Победите Старьёвщика'}]}});
for(const[k,q]of Object.entries(Q))q.id=k;
// бродячих боссов в открытом мире нет: вместо боя с боссом — удержать это место
for(const q of Object.values(Q))q.st=q.st.map(s=>s.t==='boss'?{t:'defend',at:BOSSES[s.k].at,time:30,r:9,txt:'Отбейте это место у заражённых'}:s);

// припасы по городу: открываются один раз в 10 минут
const CACHE_=[[-70,-4],[-40,20],[-66,74],[-30,76],[17,-74],[-18,-40],[57,-77],[31,-74],[68,18],[31,20],[17,48],[-6,34],[31,76],[68,50],[-34,-76],[-68,-33]];
const CACHE=CACHE_.concat(D.filter(d=>d.r===0||d.r===4||d.c===0||d.c===4).flatMap(d=>[[d.x0+5,d.z0+5],[d.x1-5,d.z1-20]]));

// ================= СОХРАНЕНИЕ =================
const data=()=>{const o=meta.ow||(meta.ow={});o.q??={};o.boss??={};o.cache??={};o.flags??={};return o};
const qs=id=>data().q[id];
const reqOk=q=>(q.req||[]).every(r=>{const[id,c]=r.split(':'),s=qs(id);return s?.done&&(!c||s.choice===c)});
const openAt=p=>unlocked(distAt(p[0],p[1]));
const npcOpen=id=>openAt(NPC[id].at);
const reachable=q=>q.st.every(s=>(s.t!=='kill'||unlocked(DIST[s.d]))&&(s.t!=='boss'||openAt(BOSSES[s.k].at))&&[s.at,s.from,s.to,s.area,s.room&&s.p].every(v=>!v||openAt(Array.isArray(v[0])?v[0]:v)));
const avail=q=>!qs(q.id)&&reqOk(q)&&npcOpen(q.npc)&&reachable(q);
const active=()=>Object.values(Q).filter(q=>qs(q.id)&&!qs(q.id).done);
const stage=q=>q.st[qs(q.id).st];// undefined — пора сдавать
const turnIn=q=>q.turn||q.npc;

// ================= ПОСТРОЙКА МИРА =================
let groups=[],W=null,mapImg=null;
const cmat=c=>mat(c,0),GM={},gm=c=>GM[c]||(GM[c]=cmat(c));
const flatM=c=>GM['f'+c]||(GM['f'+c]=new THREE.MeshBasicMaterial({color:c}));
const planeG=new THREE.PlaneGeometry(1,1).rotateX(-HP_);
function patch(into,x,z,w,d,c,y=.008){if(window.CITY&&w>9&&d>9){const g=new THREE.Mesh(CITY.ground(w+1.5,d+1.5),gm(c));g.position.set(x,y,z);g.userData.flat=1;into.add(g);return}const m=new THREE.Mesh(planeG,gm(c));m.position.set(x,y,z);m.scale.set(w,1,d);m.matrixAutoUpdate=false;m.updateMatrix();into.add(m)}
// плоские пятна одного цвета склеиваются в один меш на район
// пятна и неровную землю одного цвета — тоже в один меш на кусок по 60 м
function mergeFlat(g){const by=new Map();for(const m of[...g.children])if(m.userData.flat){m.updateMatrix();const k=m.material.uuid+Math.floor(m.position.z/60);if(!by.has(k))by.set(k,[]);by.get(k).push(m);g.remove(m)}
 for(const list of by.values()){const P=[],v=new V3;for(const m of list){const a=m.geometry.attributes.position,I=m.geometry.index.array;for(const i of I){v.fromBufferAttribute(a,i).applyMatrix4(m.matrix);P.push(v.x,v.y,v.z)}}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(P.map((_,i)=>i%3===1?1:0),3));const m=new THREE.Mesh(geo,list[0].material);m.userData.own=1;m.matrixAutoUpdate=false;g.add(m)}}
function mergeQuads(g){mergeFlat(g);const by=new Map();for(const m of[...g.children])if(m.geometry===planeG&&!m.material.map){if(!by.has(m.material))by.set(m.material,[]);by.get(m.material).push(m);g.remove(m)}
 for(const[mt,list]of by){const P=[],N=[],I=[];list.forEach((m,i)=>{const{x,y,z}=m.position,w=m.scale.x/2,d=m.scale.z/2;P.push(x-w,y,z-d,x+w,y,z-d,x-w,y,z+d,x+w,y,z+d);for(let k=0;k<4;k++)N.push(0,1,0);const q=i*4;I.push(q,q+2,q+1,q+2,q+3,q+1)});
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));geo.setIndex(I);const m=new THREE.Mesh(geo,mt);m.userData.own=1;g.add(m)}}
const blotG=[5,6,7].map(n=>new THREE.CircleGeometry(1,n+2).rotateX(-HP_));
function blot(into,x,z,r){const m=new THREE.Mesh(blotG[sr()*3|0],gm(sr()<.5?0x1c1a18:0x25211b));m.position.set(x,.019+sr()*.004,z);m.scale.set(r,1,r*(.5+sr()*.7));m.rotation.y=sr()*6;m.userData.flat=1;into.add(m)}
const signs={};
function signTex(t,fg,bg){const k=t+fg+bg;if(signs[k])return signs[k];const c=document.createElement('canvas');c.width=256;c.height=64;const x=c.getContext('2d');x.fillStyle=bg;x.fillRect(0,0,256,64);x.strokeStyle=fg;x.lineWidth=3;x.strokeRect(5,5,246,54);{let q=t.length*97+7;const rn=()=>(q=q*16807%2147483647)/2147483647; // грязь, ржавчина, болты
 for(let i=0;i<34;i++){x.fillStyle=i%3?'rgba(0,0,0,.28)':'rgba(120,60,20,.35)';x.beginPath();x.arc(rn()*256,rn()*64,1+rn()*5,0,7);x.fill()}for(let i=0;i<7;i++){x.fillStyle='rgba(90,40,12,.3)';x.fillRect(rn()*250,rn()*30,1+rn()*3,10+rn()*30)}x.fillStyle='#14100c';for(const a of[11,245])for(const b of[11,53]){x.beginPath();x.arc(a,b,2.5,0,7);x.fill()}}x.fillStyle=fg;let s=36;x.font=`800 ${s}px Rubik,sans-serif`;const w=x.measureText(t).width;if(w>230)x.font=`800 ${s*230/w|0}px Rubik,sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText(t,128,34);
 return signs[k]=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),side:THREE.DoubleSide,color:0xc0c0c0})}
const signG=new THREE.PlaneGeometry(1,.25);
function sign(into,t,x,y,z,w,ry=0,fg='#ffd9a0',bg='#2a0c10'){const m=new THREE.Mesh(signG,signTex(t,fg,bg));m.position.set(x,y,z);m.rotation.y=ry;m.scale.set(w,w,1);into.add(m);window.MAPS?.ow?.signBack(x,y,z,w,ry)}
const lampL=(x,y,z,s,c,mode=0)=>W.lamps.push([x,y,z,s,c,mode,rnd(20)]);
const fireAt=(x,y,z,s,sm=true)=>{W.fire.push([x,y,z,s,sr()]);if(sm)W.smoke.push([x,y+s,z,s*1.6,sr()])};
// дом со светящимися окнами по всем стенам
function blk(x,z,w,d,h,col=true){if(window.CITY){CITY.block(x,z,w,d,h);if(col&&!window.OWROOMS?.take(x,z,w,d,h))solid(x,z,w/2,d/2);return}box('wall',x,h/2,z,w,h,d);box('wood',x,h+.15,z,w+.3,.3,d+.3);box('wall',x+w*.2,h+.7,z-d*.15,w*.25,1.1,d*.25);
 for(let y=2.4;y<h-.8;y+=2.3){for(let a=-w/2+1.4;a<w/2-1;a+=2.2)for(const s of[-1,1])box(sr()<.14?'win':'glass',x+a,y,z+s*(d/2+.03),.9,1.1,.06);
  for(let a=-d/2+1.4;a<d/2-1;a+=2.2)for(const s of[-1,1])box(sr()<.14?'win':'glass',x+s*(w/2+.03),y,z+a,.06,1.1,.9)}
 box('wood',x,1.1,z+d/2+.04,1.3,2.2,.08);if(col)solid(x,z,w/2,d/2)}
function litterField(into,d,n){const im=new THREE.InstancedMesh(cube,flatM(0x1c1a18),n),o=new THREE.Object3D();for(let i=0;i<n;i++){o.position.set(d.x0+sr()*(d.x1-d.x0),.02,d.z0+sr()*(d.z1-d.z0));o.rotation.set(0,sr()*6,0);o.scale.set(.08+sr()*.3,.015+sr()*.05,.06+sr()*.22);o.updateMatrix();im.setMatrixAt(i,o.matrix)}im.frustumCulled=false;into.add(im)}
function fence(x0,z0,x1,z1,h=1.5){const hor=Math.abs(x1-x0)>Math.abs(z1-z0),len=hor?x1-x0:z1-z0,cx=(x0+x1)/2,cz=(z0+z1)/2;
 if(window.MAPS)MAPS.fence(cx,cz,len,h,hor);else{for(let a=-len/2;a<=len/2+.01;a+=2)box('metal',cx+(hor?a:0),h/2,cz+(hor?0:a),.1,h,.1);for(const y of[h*.5,h*.92])box('metal',cx,y,cz,hor?len:.07,.07,hor?.07:len)}
 solid(cx,cz,hor?len/2:.12,hor?.12:len/2,h)}
function bus(x,z,ry=0){const n=Math.abs(Math.sin(ry))>.7,w=n?8:2.6,d=n?2.6:8;if(window.CITY){CITY.bus(x,z,n);solid(x,z,w/2,d/2,3);return}box('metal',x,1.7,z,w,2.2,d);box('wood',x,2.95,z,w*.96,.25,d*.96);
 for(let a=-3;a<=3;a+=1.5)for(const s of[-1,1])n?box(sr()<.12?'win':'glass',x+a,2.1,z+s*1.33,1.1,.8,.06):box(sr()<.12?'win':'glass',x+s*1.33,2.1,z+a,.06,.8,1.1);
 for(const a of[-2.7,2.7])for(const s of[-1.1,1.1])put('rock',place(cyl,x+(n?a:s),.5,z+(n?s:a),n?HP_:0,0,n?0:HP_,.5,.35,.5));solid(x,z,w/2,d/2,3)}
function container(x,z,ry,k,level=0){const n=ry?1:0,w=n?2.5:6,d=n?6:2.5,y=1.3+level*2.6;if(window.MAPS){MAPS.container(x,z,ry,k,level);if(!level)solid(x,z,w/2,d/2,2.6);return}box(k,x,y,z,w,2.55,d);for(let a=-2.4;a<=2.4;a+=.8)box('wood',x+(n?0:a),y,z+(n?a:0),n?w+.08:.12,2.4,n?.12:d+.08);if(!level)solid(x,z,w/2,d/2,2.6)}
function tent(x,z){if(window.MAPS){MAPS.tent(x,z);solid(x,z,1.5,1.5,1.4);return}put('glass',place(roof,x,1.5,z,0,0,0,2.4,1.3,2.4));for(const a of[-1.5,1.5])for(const b of[-1.5,1.5])box('wood',x+a,.45,z+b,.09,.9,.09);box('metal',x,.5,z,.9,.12,2);box('white',x,.6,z,.85,.08,1.9);solid(x,z,1.5,1.5,1.4)}
function bench(x,z,ry=0){const n=ry?1:0;if(window.MAPS){MAPS.bench(x,z,ry);solid(x,z,n?.3:.9,n?.9:.3,.6);return}box('wood',x,.5,z,n?.5:1.8,.1,n?1.8:.5);box('wood',x+(n?-.26:0),.85,z+(n?0:-.26),n?.08:1.8,.45,n?1.8:.08);solid(x,z,n?.3:.9,n?.9:.3,.6)}
function stall(x,z,col){if(window.MAPS){for(let i=0;i<5;i++)sr();MAPS.stall(x,z,col);solid(x,z+.6,1.4,.35,1);return}for(const a of[-1.4,1.4])for(const b of[-.9,.9])box('wood',x+a,1.2,z+b,.1,2.4,.1);box(col,x,2.45,z,3.2,.14,2.3,0,.12);for(let i=-1;i<=1;i++)box('white',x+i*1.05,2.47,z,.45,.14,2.34,0,.12);
 box('wood',x,.5,z+.6,2.8,1,.6);for(let i=0;i<5;i++)box(i%2?'barrel':'wood',x-1.1+i*.55,1.15,z+.6,.35,.28,.35,sr());solid(x,z+.6,1.4,.35,1)}
function sandbags(x,z,len,hor){const bags=[];for(let y=0;y<3;y++)for(let a=-len/2+.45+(y%2)*.4;a<len/2-.2;a+=.82){const q=[x+(hor?a:0),.18+y*.3,z+(hor?0:a),sr()*.2];if(window.MAPS)bags.push(q);else box('rock',q[0],q[1],q[2],hor?.8:.55,.3,hor?.55:.8,q[3])}window.MAPS?.sandbags(x,z,hor,bags);solid(x,z,hor?len/2:.35,hor?.35:len/2,.95)}

const BUILD={
 hub(g){patch(g,0,0,40,46,0x1c1a18);for(let i=-18;i<=18;i+=4)patch(g,i,0,.08,44,0x0c0b0a,.01);
  // памятник
  box('rock',-12,.4,-13,4,.8,4);box('rock',-12,1.2,-13,2.6,.8,2.6);box('wall',-12,3.6,-13,.9,4,.9);put('metal',place(sph,-12,6,-13,0,0,0,.6,.8,.6));box('metal',-11.3,5.2,-13,1.6,.18,.18,0,0,.6);solid(-12,-13,2,2);
  // вход в метро
  if(window.MAPS?.ow){MAPS.ow.metro(13,-13);for(const s of[-1,1])solid(13+s*2.2,-13,.25,3,1.7);solid(13,-16.2,2.4,.3);}else{
  for(const s of[-1,1]){box('wall',13+s*2.2,.55,-13,.4,1.1,6);box('metal',13+s*2.2,1.4,-13,.1,.6,6);solid(13+s*2.2,-13,.25,3,1.7)}box('wall',13,1.6,-16.2,4.8,3.2,.5);solid(13,-16.2,2.4,.3);box('gun',13,.05,-13,3.9,.06,5.6);for(let i=0;i<6;i++)box('rock',13,.1,-10.6-i*.9,3.8,.08,.4);box('wood',13,3.4,-13.5,5.4,.25,6);}
  sign(g,'М  МЕТРО',13,2.7,-10.4,4,0,'#ffffff','#8a0c14');lampL(13,3,-10.2,3,0xff3020,2);
  for(const[x,z]of[[-17,-19],[17,-19],[-17,19],[17,19],[0,-21],[0,21]]){lamp(x,z,false);lampL(x+(x>0?-1.4:1.4),5,z,4.2,0xffc070,x?0:3)}
  tent(-13,8);tent(-13,14);tent(14,12);bench(-5,3,1);bench(5,-9,0);for(const[x,z]of[[16,3],[17,4.3],[-17,-3]])crate(x,z);barrel(-16,16);
  sandbags(-12,-22.5,9,1);sandbags(12,-22.5,9,1);sandbags(-12,22.5,9,1);sandbags(12,22.5,9,1);sandbags(-19.5,-13,8,0);sandbags(19.5,13,8,0);
  sign(g,'УБЕЖИЩЕ',-13,2.6,6.3,2.8,0,'#d8ffe0','#10402c');box('wood',-13,1.3,6.2,.12,2.6,.1);
  fireAt(-9,.6,16,.5,false);box('metal',-9,.35,16,.8,.7,.8);solid(-9,16,.45,.45,.7)},
 park(g){patch(g,0,-55.5,40,49,0x10160e);patch(g,0,-55.5,4,49,0x221e18,.01);patch(g,0,-52,40,3.4,0x221e18,.011);
  if(window.MAPS?.ow)MAPS.ow.fountain(0,-52);else{put('rock',place(cyl,0,.35,-52,0,0,0,3.4,.7,3.4));put('gun',place(cyl,0,.72,-52,0,0,0,2.9,.06,2.9));put('rock',place(cyl,0,1.4,-52,0,0,0,.45,2.2,.45));put('rock',place(cyl,0,2.5,-52,0,0,0,1.3,.22,1.3));}SOL.push({x:0,z:-52,r:3.45,top:.75},{x:0,z:-52,r:.5,top:99});
  // часовня
  blk(12,-37,6,5,4.2);put('wood',place(roof,12,5.6,-37,0,0,0,4.6,2.6,3.9));box('metal',12,7.6,-37,.14,1.5,.14);box('metal',12,7.85,-37,.75,.13,.13);lampL(12,1.6,-34.2,3,0xffd080,2);
  for(let i=0,n=0;i<900&&n<54;i++){const x=-19+sr()*38,z=-79+sr()*46;if(Math.abs(x)<3.6||Math.abs(z+52)<3.2||Math.hypot(x,z+52)<6.5||Math.hypot(x+4,z+64)<9||Math.hypot(x-3,z+35)<4||(Math.abs(x-12)<6&&z>-44)||(x<-12&&z<-70)||!free(x,z,2.4))continue;tree(x,z,.6+sr()*.45);n++}
  for(const z of[-40,-47,-58,-70]){bench(-3,z,1);bench(3,z-3,1)}for(const[x,z]of[[-9,-44],[9,-44],[-10,-60],[10,-62],[11,-72]]){box('rock',x,.5,z,.9,1,.3);box('rock',x,1.05,z,.6,.15,.3);solid(x,z,.45,.18,1)}
  for(const z of[-38,-62,-74]){lamp(3.2,z,false);lampL(1.8,5,z,3.6,0xd0ffd0,z===-62?3:0)}rock(-15,-48,1.4);rock(16,-66,1.7);sign(g,'СТАРЫЙ ПАРК',0,3.4,-31.6,5,0,'#d8ffe0','#10301c');if(window.MAPS?.ow)MAPS.ow.parkGate(0,-31.8);for(const s of[-1,1]){if(!window.MAPS?.ow)box('wall',s*3,1.9,-31.8,.5,3.8,.5);solid(s*3,-31.8,.3,.3)}
  fence(-20,-31.8,-7,-31.8);fence(7,-31.8,20,-31.8)},
 hosp(g){patch(g,-50,-55.5,44,49,0x1a1824);patch(g,-50,-45,30,10,0x23202e,.01);
  // главный корпус
  blk(-52,-68,26,9,13);box('white',-52,9.5,-63.4,.7,2.6,.12);box('white',-52,9.5,-63.4,2.6,.7,.12);sign(g,'ГОРОДСКАЯ БОЛЬНИЦА',-52,6.3,-63.3,9,0,'#eaf2ff','#14305a');lampL(-52,9.5,-62.8,5,0xd8d0ff,2);lampL(-52,3,-62.8,3.5,0xe8e0ff,3);
  blk(-68,-55,6,13,8);blk(-34,-61,8,8,6.5);
  car('white',-40,-40,HP_);box('red',-40,1.9,-40,.9,.18,.3);box('red',-40,1.15,-40.92,2.6,.2,.06);car('white',-60,-36,.2);lampL(-40,2.1,-40,2.5,0xff3030,4);
  tent(-62,-46);tent(-44,-55);tent(-44,-50);
  for(const[x,z]of[[-57,-41],[-55,-40],[-48,-37],[-64,-61]]){box('metal',x,.6,z,.9,.12,2);box('white',x,.72,z,.85,.1,1.9);solid(x,z,.5,1,.8)}
  wall(-58,-58,5,.6,2.2);wall(-36,-49,.6,7,2.2);barrel(-70,-35);barrel(-30,-57);crate(-46,-33);crate(-70,-77);
  fence(-72,-31.8,-44,-31.8);fence(-38,-31.8,-34,-31.8);fence(-28.4,-80,-28.4,-44);
  for(const[x,z]of[[-46,-34],[-64,-50],[-34,-44]]){lamp(x,z,false);lampL(x+1.4,5,z,3.8,0xc8b0ff,3)}},
 ind(g){patch(g,50,-55.5,44,49,0x1e1410);
  for(const[x,z,r,h]of[[66,-72,4,9],[66,-52,3.4,7],[36,-72,3.6,8],[44,-50,2.6,6]]){put('metal',place(cyl,x,h/2,z,0,0,0,r,h,r));put('metal',place(sph,x,h,z,0,0,0,r,r*.45,r));for(let i=1;i<3;i++)put('wood',place(cyl,x,h*i/3,z,0,0,0,r*1.04,.2,r*1.04));SOL.push({x,z,r:r+.05,top:99})}
  // подстанция
  for(const x of[52,56,60]){box('metal',x,1.3,-33,2.4,2.6,1.6);for(let i=-1;i<2;i++)box('wood',x+i*.7,2.9,-33,.2,.6,.2);solid(x,-33,1.2,.8,2.6)}
  blk(36,-56,9,8,7);put('metal',place(cyl,38,13,-57,0,0,0,.9,12,.9));W.smoke.push([38,19,-57,3,.3]);
  for(const z of[-44,-66]){box('metal',50,5.2,z,44,.35,.35);for(const x of[30,42,58,70]){box('metal',x,2.6,z,.25,5.2,.25);SOL.push({x,z,r:.22,top:99})}}
  container(62,-62,0,'barrel');container(48,-76,0,'metal');
  for(const[x,z]of[[31,-48],[46,-62],[61,-47],[70,-42],[58,-72],[32,-64],[47,-36]])barrel(x,z);for(const[x,z]of[[42,-36],[43.2,-36.2],[68,-64],[30,-78]])crate(x,z,1.2);
  fireAt(70,.4,-34,.9);fireAt(33,.4,-42,.6);box('metal',33,.35,-42,.8,.7,.8);solid(33,-42,.45,.45,.7);
  sign(g,'ПОДСТАНЦИЯ · НЕ ВХОДИТЬ',56,3.4,-32.1,6,0,'#141008','#c89818');fence(28.4,-80,28.4,-46);fence(62,-31.8,72,-31.8)},
 res(g){patch(g,-50,0,44,46,0x16181e);patch(g,-50,0,44,5,0x0e0f13,.01);
  blk(-64,-14,11,9,12);blk(-46,-15,10,8,9);blk(-64,9,9,8,7.5);blk(-47,17,13,8,13);blk(-35,-13,7,9,7);
  sign(g,'ДОМ №7',-35,3,-8.4,2.4,0,'#eef4ff','#16406a');
  // двор: качели, песочница, бельё
  for(const s of[-1,1]){box('metal',-52+s*1.6,1.3,-4,.12,2.6,.12);solid(-52+s*1.6,-4,.1,.1)}box('metal',-52,2.6,-4,3.4,.1,.1);box('wood',-52.5,.6,-4,.6,.06,.3);box('metal',-52.5,1.6,-4,.03,2,.03);
  box('wood',-57,.15,2,3,.3,3);box('rock',-57,.32,2,2.6,.06,2.6);
  for(const x of[-44,-39]){box('wood',x,1.2,9,.1,2.4,.1);solid(x,9,.1,.1)}box('metal',-41.5,2.35,9,5,.03,.03);for(let i=0;i<4;i++)box(i%2?'white':'glass',-43+i,1.9,9,.6,.8,.03);
  car('metal',-58,-4,HP_+.1);car('metal',-41,-2,.1);car('metal',-68,18,0);
  wall(-57,18,.6,6,1.4);wall(-38,7,5,.6,1.3);barrel(-31,18);barrel(-69,-2);crate(-55,-20);crate(-30,-20);
  tree(-69,3,.6);tree(-56,-20,.55);tree(-36,20,.5);
  for(const[x,z]of[[-56,-7],[-38,4],[-69,-20]]){lamp(x,z,false);lampL(x+1.4,5,z,3.8,0xa8c0ff,x<-60?3:0)}fireAt(-70,7,-12,.8)},
 mart(g){patch(g,50,0,44,46,0x1e1810);
  const cols=['red','barrel','wood','metal'];for(const z of[-16,-8,8,16])for(const x of[38,45,59,66]){if(sr()<.15)continue;stall(x,z,cols[(x+z&3)]);if(sr()<.5)lampL(x,2.2,z+.2,1.8,0xffc060,sr()<.3?3:0)}
  // мясной павильон
  blk(68,0,6,7,4.5);sign(g,'МЯСО · СВЕЖЕЕ',64.9,3.4,0,5,-HP_,'#ffd0c0','#6a0c10');for(let i=0;i<4;i++){box('metal',62,2.7,-2.4+i*1.6,.05,.7,.05);box('red',62,2,-2.4+i*1.6,.35,.85,.45)}box('metal',62,3.1,0,.1,.1,6.4);lampL(62.5,3,0,3.5,0xff3020,3);
  sign(g,'РЫНОК',28.5,4,0,6,-HP_,'#ffe8b0','#5a2410');for(const s of[-1,1]){box('wall',28.5,2.4,s*3.6,.5,4.8,.5);solid(28.5,s*3.6,.3,.3)}
  car('metal',34,17,HP_);car('barrel',56,-21,HP_+.2);crate(31,-18);crate(32,-19.3);crate(55,4);crate(70,-14);barrel(52,12);barrel(41,-2);barrel(70,20);
  for(const[x,z]of[[34,-18],[52,-14],[52,18]]){lamp(x,z,false);lampL(x-1.4,5,z,3.8,0xffb050,0)}},
 school(g){patch(g,-50,55.5,44,49,0x141c1e);patch(g,-50,40,20,14,0x20282a,.01);
  blk(-50,53,22,9,8.5);blk(-66,49,8,16,6);sign(g,'ШКОЛА №4',-50,4.4,48.4,6,Math.PI,'#eef4ff','#16406a');box('wood',-50,.15,47.6,4,.3,2);box('wood',-50,3,47.2,4.4,.2,2.6);for(const s of[-1,1])box('metal',-50+s*2,1.5,46.2,.12,3,.12);lampL(-50,2.8,47.5,3,0xc0e8ff,2);
  bus(-36,68,HP_);for(const s of[-1,1]){box('metal',-62+s*4,1.3,72,.14,2.6,.14);solid(-62+s*4,72,.12,.12)}box('metal',-62,2.6,72,8,.12,.12);
  bench(-40,37,0);bench(-60,37,0);tree(-68,34,.6);tree(-42,73,.65);tree(-55,76,.55);tree(-31,56,.55);
  fence(-72,31.8,-55,31.8);fence(-45,31.8,-36,31.8);fence(-28.4,44,-28.4,80);
  barrel(-57,63);barrel(-33,48);crate(-44,64);crate(-58,44);wall(-44,62,6,.6,1.3);
  for(const[x,z]of[[-58,34],[-36,54]]){lamp(x,z,false);lampL(x+1.4,5,z,3.8,0xb0e8d8,x<-50?0:3)}},
 depot(g){patch(g,0,55.5,40,49,0x1a1814);for(let x=-16;x<=16;x+=8)patch(g,x,56,.18,40,0x6a5a30,.012);
  bus(-10,44,0);bus(-10,66,.02);bus(10,52,0);bus(8,75,HP_);bus(-6,77,HP_);
  for(const z of[40,56]){box('wood',16,2.9,z,4,.16,8);for(const a of[-3.5,3.5]){box('metal',17.5,1.45,z+a,.14,2.9,.14);solid(17.5,z+a,.1,.1)}bench(17,z,1)}
  sign(g,'АВТОВОКЗАЛ',0,4.2,31.6,7,Math.PI,'#fff4cc','#2c2810');for(const s of[-1,1]){box('metal',s*3.8,2.4,31.6,.3,4.8,.3);solid(s*3.8,31.6,.2,.2)}
  // заправка
  box('wall',-13,3.6,35,8,.5,5);for(const a of[-16,-10]){box('metal',a,1.8,35,.3,3.6,.3);solid(a,35,.2,.2)}for(const a of[-14.5,-11.5]){box('red',a,.8,35,.6,1.6,.5);solid(a,35,.35,.3,1.6)}barrel(-17,39);barrel(-8,37);lampL(-13,3.2,35,4,0xfff0c0,3);
  wall(2,57,.6,7,1.4);sandbags(-3,42,6,1);crate(3,66);crate(-17,52);crate(18,68);barrel(14,61);barrel(-4,61);
  for(const[x,z]of[[-18,46],[5,42],[18,76]]){lamp(x,z,false);lampL(x+(x>0?-1.4:1.4),5,z,3.8,0xffd890,0)}fireAt(17,.5,33,.5);box('metal',17,.3,33,.7,.6,.7);solid(17,33,.4,.4,.6)},
 port(g){patch(g,50,55.5,44,49,0x121a20);for(let x=30;x<72;x+=3.2)patch(g,x,74,.1,12,0x070b0e,.01);
  const k=['barrel','metal','wood','rock'];let i=0;for(const[x,z,r]of[[40,46,0],[40,52,0],[48,40,1],[63,38,0],[63,44,0],[63,56,1],[68,66,1],[36,62,1],[44,62,0],[58,50,1]]){container(x,z,r,k[i%4]);if(i%3===0)container(x,z,r,k[(i+1)%4],1);i++}
  // портальный кран
  for(const a of[44,58]){for(const b of[66,75]){box('metal',a,7,b,.6,14,.6);solid(a,b,.35,.35)}box('metal',a,14,70.5,.6,.6,10)}box('metal',51,14.6,70.5,17,.8,.8);box('metal',53,10.5,70.5,.08,8,.08);box('barrel',53,6.4,70.5,2,1.2,1.4);lampL(44,14.8,66,4,0xff3020,4);lampL(58,14.8,75,4,0xff3020,4);
  blk(33,68,7,9,5);sign(g,'ПОРТОВАЯ КОНТОРА',33,3.6,63.4,5,Math.PI,'#e8f4ff','#12344a');
  for(let x=30;x<=70;x+=5){put('metal',place(cyl,x,.45,78.6,0,0,0,.28,.9,.28));SOL.push({x,z:78.6,r:.3,top:.9})}
  for(const[x,z]of[[31,52],[54,34],[70,60],[47,55],[30,42]])barrel(x,z);for(const[x,z]of[[38,34],[39.2,34.4],[55,62],[71,34],[60,77]])crate(x,z,1.2);
  for(const[x,z]of[[31,33],[54,44],[70,48],[38,76]]){lamp(x,z,false);lampL(x+(x>0?-1.4:1.4),5,z,4,0x90d0ff,x===54?3:0)}fence(28.4,44,28.4,80)}};

// общие куски для внешних районов; координаты — от центра района
const ground=(g,d,c)=>patch(g,d.cx,d.cz,48,d.z1-d.z0,c);
const lampAt=(x,z,col=0xffc070,m=0)=>{lamp(x,z,false);lampL(x+(x>0?-1.4:1.4),5,z,3.8,col,m)};
const woods=(d,n,keep=[])=>{for(let i=0,k=0;i<n*12&&k<n;i++){const x=d.x0+2+sr()*44,z=d.z0+2+sr()*45;if(keep.some(([a,b,r])=>Math.hypot(x-d.cx-a,z-d.cz-b)<r)||!free(x,z,2.2))continue;tree(x,z,.6+sr()*.5);k++}};
const Z={
 forest(g,d,x,z){ground(g,d,0x0c140c);patch(g,x,z,5,49,0x241e14,.012);woods(d,58,[[0,-6,9],[0,6,4],[0,16,4],[14,15,7]]);for(const[a,b]of[[-14,8],[12,-12],[-8,-18],[16,4]])rock(x+a,z+b,1+sr());
  car('metal',x+4,z+19,.4);fireAt(x+4,1,z+19,.5);box('wood',x-4,.5,z+2,3,.8,.8,.3);solid(x-4,z+2,1.5,.5,.9)},
 rangers(g,d,x,z){ground(g,d,0x14200e);woods(d,30,[[0,0,13],[14,15,7],[-12,-17,6]]);blk(x,z-6,9,7,4);put('wood',place(roof,x,5.3,z-6,0,0,0,6.8,2.6,5.4));sign(g,'ЛЕСНИЧЕСТВО',x,3,z-2.4,4,0,'#e8f4c0','#22380c');lampL(x,2.6,z-2.2,3,0xffd080,2);
  for(const s of[-1,1])for(const b of[-1,1]){box('wood',x-14+s*1.6,3,z-16+b*1.6,.25,6,.25);solid(x-14+s*1.6,z-16+b*1.6,.2,.2)}box('wood',x-14,6.2,z-16,4,.3,4);box('wood',x-14,7.6,z-16,4.4,.2,4.4);for(let i=0;i<5;i++)box('wood',x+12,.3+i%2*.5,z-4+i*.2,1,.5,3);solid(x+12,z-3.6,.7,1.7,1);fence(x-10,z+6,x-3,z+6);fence(x+3,z+6,x+10,z+6)},
 stadium(g,d,x,z){ground(g,d,0x18260f);patch(g,x,z,34,40,0x1f3818,.011);for(const b of[-18,0,18])patch(g,x,z+b,34,.18,0xaab0a0,.014);for(const a of[-17,17])patch(g,x+a,z,.18,36,0xaab0a0,.014);
  for(const s of[-1,1]){for(let i=0;i<3;i++)box(i%2?'metal':'rock',x+s*(20+i*.9),.35+i*.45,z,.9,.45,34);solid(x+s*21,z,1.6,17,1.6);for(const b of[-19,19]){box('metal',x+s*19,4.5,z+b,.3,9,.3);solid(x+s*19,z+b,.2,.2);box('metal',x+s*19,9.2,z+b,1.8,.8,.3);lampL(x+s*19,9.2,z+b,4.5,0xe8f0ff,0)}}
  for(const b of[-18,18]){for(const a of[-3,3]){box('white',x+a,1.2,z+b,.14,2.4,.14);solid(x+a,z+b,.1,.1)}box('white',x,2.4,z+b,6.1,.14,.14)}for(const[a,b]of[[-12,-8],[11,7],[9,-12],[-9,13]])crate(x+a,z+b);barrel(x-15,z+4);sign(g,'СТАДИОН «ТРУД»',x,4,d.z1-.5,7,0,'#e8f0ff','#16305a')},
 tower(g,d,x,z){ground(g,d,0x16121e);for(const s of[-1,1])for(const b of[-1,1]){for(let i=0;i<6;i++)box('metal',x+s*(4.4-i*.6),i*3.4+1.7,z-8+b*(4.4-i*.6),.35,3.5,.35,0,b*.17,-s*.17);solid(x+s*4.4,z-8+b*4.4,.3,.3)}for(let i=1;i<6;i++){const w=(4.6-i*.6)*2;for(const b of[-1,1]){box('metal',x,i*3.4,z-8+b*w/2,w,.14,.14);box('metal',x+b*w/2,i*3.4,z-8,.14,.14,w)}}box('red',x,23,z-8,.3,5,.3);lampL(x,25.8,z-8,6,0xff3030,4);
  blk(x-15,z+4,8,9,4.5);sign(g,'АППАРАТНАЯ',x-10.9,3,z+4,4,Math.PI/2,'#f0e0ff','#2c1840');for(const[a,b]of[[9,-18],[14,-6],[-9,14]]){box('metal',x+a,1.1,z+b,1.8,2.2,1);solid(x+a,z+b,.9,.5,2.2);lampL(x+a,2.3,z+b+.6,1.2,0x60ffa0,3)}fence(x-8,z-20,x+8,z-20);barrel(x+17,z+10);lampAt(x+8,z+6,0xc090ff,3)},
 labz(g,d,x,z){ground(g,d,0x0e1c1a);blk(x,z-16,24,9,11);sign(g,'ИНСТИТУТ «ВЕКТОР»',x,7,z-11.4,9,0,'#c8fff0','#0c3a34');lampL(x,3.4,z-11,4,0x60ffd0,2);blk(x-17,z-2,7,12,7);blk(x+17,z+2,7,10,6);
  for(const a of[-9,9]){put('metal',place(cyl,x+a,1.8,z-4,0,0,0,1.5,3.6,1.5));put('glass',place(sph,x+a,3.8,z-4,0,0,0,1.5,.9,1.5));SOL.push({x:x+a,z:z-4,r:1.6,top:99});lampL(x+a,4.4,z-4,2.6,0x60ff90,1)}
  wall(x-9,z+10,8,.6,2.4);wall(x+9,z+10,8,.6,2.4);for(const[a,b]of[[-4,2],[5,5],[13,-7],[-14,12]])barrel(x+a,z+b);car('white',x-12,z+19,Math.PI/2);lampAt(x+6,z+12,0x90ffe0)},
 avenue(g,d,x,z){ground(g,d,0x121318);patch(g,x,z,48,12,0x0a0b0e,.012);for(let a=-22;a<24;a+=5)patch(g,x+a,z,2.2,.18,0x4a4438,.015);
  for(const[a,b,ry,k]of[[-18,-3,1.5,'metal'],[-9,3,1.8,'barrel'],[2,-3.4,1.3,'white'],[15,3.2,1.6,'metal'],[20,-2,.4,'barrel']])car(k,x+a,z+b,ry);bus(x-6,z-16);bus(x+14,z+17,Math.PI/2);
  blk(x-15,z-19,11,8,9);blk(x+12,z-18,9,9,12);blk(x-16,z+17,9,10,7);sandbags(x+5,z-7,7,1);sandbags(x+5,z+7,7,1);sandbags(x+10,z,6,0);sign(g,'БЛОКПОСТ №3',x+5,3,z-7,4,0,'#ffe0b0','#5a2a08');box('wood',x+5,1.5,z-7.1,.12,3,.12);fireAt(x-2,1,z+9,.6);box('metal',x-2,.5,z+9,.8,1,.8);solid(x-2,z+9,.45,.45,1);for(const a of[-12,8])lampAt(x+a,z+9,0xffd0a0,a<0?3:0)},
 bridgez(g,d,x,z){ground(g,d,0x101a20);const w=new THREE.Mesh(planeG,flatM(0x0a2232));w.position.set(x+17,.03,z);w.scale.set(14,1,d.z1-d.z0);g.add(w);solid(x+17,z-14.5,7,10.5,1);solid(x+17,z+14.5,7,10.5,1);patch(g,x+17,z,14,8,0x26282c,.04);
  for(const s of[-1,1]){for(let a=-7;a<=7;a+=2)box('metal',x+17+a,.7,z+s*4,.14,1.4,.14);box('metal',x+17,1.4,z+s*4,14,.14,.14);box('wall',x+11,4,z+s*5,1.4,8,1.4);solid(x+11,z+s*5,.8,.8);lampL(x+11,8.4,z+s*5,3.6,0xff4030,4)}box('metal',x+11,7,z,.5,.5,10);
  blk(x-15,z-16,9,9,6);tent(x-12,z+13);tent(x-6,z+16);sandbags(x+4,z-9,8,0);sandbags(x+4,z+9,8,0);for(const[a,b]of[[-3,-18],[0,19],[6,16],[-18,2]])barrel(x+a,z+b);car('metal',x-7,z-5,1.2);for(const b of[-12,12])lampAt(x+7,z+b,0x90d0ff)},
 garages(g,d,x,z){ground(g,d,0x1a1410);for(const b of[-16,-4,8,20])for(let a=-19;a<=19;a+=7.6){if(sr()<.16||(Math.abs(a)<5&&b===8))continue;box('metal',x+a,1.4,z+b,6,2.8,4.4);box('wood',x+a,2.95,z+b,6.3,.3,4.7);box(sr()<.5?'barrel':'wood',x+a,1.15,z+b+2.23,3.4,2.3,.1);solid(x+a,z+b,3,2.2,3)}
  sign(g,'ГСК «МОТОР»',d.x1-.6,3.4,z,5,Math.PI/2,'#ffd890','#3a2008');for(const[a,b]of[[-12,-10],[9,2],[15,14],[-6,14],[3,-10]])barrel(x+a,z+b);car('barrel',x-9,z+2,.3);car('white',x+12,z-10,1.4);fireAt(x+2,.5,z+2.5,.5);box('metal',x+2,.3,z+2.5,.8,.6,.8);solid(x+2,z+2.5,.45,.45,.6);lampAt(x-2,z-10,0xffb060)},
 clinic(g,d,x,z){ground(g,d,0x14141e);blk(x+4,z-12,22,9,9);blk(x+17,z+4,6,13,6);sign(g,'КЛИНИКА «ТИШИНА»',x+4,4.4,z-7.4,8,0,'#e4e8ff','#20244a');box('white',x+4,7.6,z-7.4,.5,1.8,.1);box('white',x+4,7.6,z-7.4,1.8,.5,.1);lampL(x+4,3,z-7,3.4,0xa0b0ff,3);
  fence(x-18,z+12,x-3,z+12);fence(x+3,z+12,x+20,z+12);woods(d,12,[[4,-12,16],[0,4,10],[-14,15,7]]);for(const[a,b]of[[-12,0],[-9,-6],[9,4]]){box('metal',x+a,.6,z+b,.9,.12,2);box('white',x+a,.72,z+b,.85,.1,1.9);solid(x+a,z+b,.5,1,.8)}for(const b of[0,17])lampAt(x-4,z+b,0xb0b8ff,b?0:3)},
 graves(g,d,x,z){ground(g,d,0x10161a);patch(g,x,z,4,49,0x20201c,.012);for(let a=-19;a<=19;a+=4.2)for(let b=-18;b<=18;b+=5.2){if(Math.abs(a)<4||sr()<.3||Math.hypot(a-10,b+4)<6)continue;const h=.7+sr()*.6;box('rock',x+a,h/2,z+b,.8,h,.24,sr()*.3-.15);if(sr()<.4){box('wood',x+a,h+.35,z+b,.12,.8,.12);box('wood',x+a,h+.5,z+b,.5,.12,.12)}box('trunk',x+a,.08,z+b+.9,.9,.16,1.5);solid(x+a,z+b,.45,.2,1)}
  blk(x+10,z-4,5,5,4);put('wood',place(roof,x+10,5.3,z-4,0,0,0,3.8,2.6,3.8));lampL(x+10,2,z-1.2,2.4,0x90ffd0,1);woods(d,14,[[10,-4,6],[0,0,6],[-14,15,7]]);for(const b of[-18,6,20])lampL(x+2.4,.5,z+b,1.1,0xffa040,1);fence(d.x1-.6,z-22,d.x1-.6,z-4);fence(d.x1-.6,z+4,d.x1-.6,z+22)},
 burnz(g,d,x,z){ground(g,d,0x1c0e08);for(const[a,b,w,dp,h]of[[-15,-16,11,9,7],[2,-18,9,7,10],[16,-10,9,10,5],[-16,4,8,11,9],[14,12,11,8,8],[-4,14,9,8,4]]){blk(x+a,z+b,w,dp,h);if(sr()<.7)fireAt(x+a+sr()*3-1.5,h+.4,z+b,1.3);box('trunk',x+a,h*.7,z+b+dp/2+.1,w*.6,.2,.2,0,0,.4)}
  for(const[a,b]of[[-6,-4],[7,-1],[0,7],[9,19],[-19,18]]){fireAt(x+a,.3,z+b,.7);box('trunk',x+a,.2,z+b,1.6,.3,.3,sr()*3)}car('metal',x-3,z+1,.9);car('barrel',x+8,z-6,2);for(const[a,b]of[[-9,-9],[5,9],[18,2]])barrel(x+a,z+b)},
 home(g,d,x,z){ground(g,d,0x1c1620);patch(g,x,z,6,49,0x14121a,.012);for(const[a,b]of[[-13,-15],[13,-13],[-14,3],[14,7]]){blk(x+a,z+b,7,6,3.4);put('barrel',place(roof,x+a,4.7,z+b,0,0,0,5.4,2.6,4.6));fence(x+a-5,z+b+5.4,x+a+5,z+b+5.4,.9)}
  blk(x,z+17,9,6,4);put('red',place(roof,x,5.4,z+17,0,0,0,6.8,2.8,4.6));box('win',x,1.7,z+13.95,1.6,1.3,.08);lampL(x,2,z+13.5,4,0xffc060,2);sign(g,'ДОМ',x-3,2.6,z+13.9,1.8,Math.PI,'#ffe0c0','#4a1c2a');
  woods(d,12,[[0,0,9],[0,-12,6],[0,12,7],[14,-15,7]]);for(const b of[-18,-4,9])lampAt(x+4.6,z+b,0xffb0c0,b===-4?3:0);car('white',x-5,z-6,.1)},
 private(g,d,x,z){ground(g,d,0x161408);patch(g,x,z,48,5,0x262010,.012);for(const b of[-13,13])for(const a of[-15,0,15]){if(b>0&&a===15)continue;const s=Math.sign(b);blk(x+a,z+b,6,5,3);put(sr()<.5?'barrel':'wood',place(roof,x+a,4.2,z+b,0,0,0,4.7,2.4,3.9));fence(x+a-5,z+b-s*6,x+a-1.4,z+b-s*6,1);fence(x+a+1.4,z+b-s*6,x+a+5,z+b-s*6,1)}
  for(const[a,b]of[[-21,-3],[8,3],[18,-19],[-7,19]])tree(x+a,z+b,.6);crate(x+7,z-4);barrel(x-8,z+3);for(const a of[-9,11])lampAt(x+a,z+3.2,0xffd070,a<0?3:0)},
 freight(g,d,x,z){ground(g,d,0x161210);for(const b of[-14,0,14]){for(const s of[-.75,.75])patch(g,x,z+b+s,48,.14,0x6a625a,.016);for(let a=-23;a<24;a+=1.3)patch(g,x+a,z+b,.3,2.2,0x241810,.013)}
  for(const[a,b,k]of[[-15,-14,'barrel'],[-8,-14,'metal'],[12,0,'wood'],[19,0,'metal'],[-18,14,'rock']]){box(k,x+a,1.7,z+b,6,2.4,2.4);for(const w of[-2,2])box('boot',x+a+w,.4,z+b,.8,.8,2);solid(x+a,z+b,3,1.2,2.9)}
  blk(x-10,z+22,6,4,3.4);sign(g,'ТОВАРНАЯ',x-10,2.8,z+19.9,3.4,Math.PI,'#ffe8c0','#3a2410');for(const a of[-20,4,20]){box('metal',x+a,2.6,z+7,.16,5.2,.16);solid(x+a,z+7,.12,.12);lampL(x+a,5.3,z+7,2,a?0xff4030:0x40ff80,3)}for(const[a,b]of[[4,-6],[-4,6],[16,-20],[-20,-4]])barrel(x+a,z+b);container(x+13,z-19,0,'barrel');lampAt(x+6,z+6)},
 docks(g,d,x,z){ground(g,d,0x0e1418);for(let a=-22;a<24;a+=3)patch(g,x+a,d.z1-5,.12,10,0x05080a,.014);for(const[a,b,w]of[[-14,-14,12],[9,-15,14],[-16,6,9]]){box('wall',x+a,2.4,z+b,w,4.8,7);box('metal',x+a,5,z+b,w+.6,.5,7.8);box('wood',x+a,1.5,z+b+3.55,3,3,.1);solid(x+a,z+b,w/2,3.5)}
  for(const[a,b,ry]of[[10,4,0],[18,12,1],[-6,18,0]])container(x+a,z+b,ry,sr()<.5?'metal':'rock');for(let a=-20;a<=20;a+=5){put('metal',place(cyl,x+a,.45,d.z1-1,0,0,0,.28,.9,.28));SOL.push({x:x+a,z:d.z1-1,r:.3,top:.9})}for(const[a,b]of[[-2,-4],[3,10],[20,-2],[-19,17]])barrel(x+a,z+b);crate(x-2,z+8);crate(x+2,z-8);for(const a of[-9,12])lampAt(x+a,z+14,0x80c0e8,a<0?3:0)},
 dump(g,d,x,z){ground(g,d,0x181c08);for(let i=0;i<34;i++){const a=sr()*42-21,b=sr()*43-22;if(Math.hypot(a-2,b+2.5)<9||Math.hypot(a-14,b-15)<7)continue;const u=x+a,v=z+b;if(!free(u,v,2.4))continue;for(let j=0;j<6;j++)box(['metal','wood','rock','barrel','boot'][j%5],u+sr()*1.6-.8,.2+sr()*1.1,v+sr()*1.6-.8,.5+sr()*1.2,.3+sr()*.6,.4+sr(),sr()*3,sr()*.5,sr()*.5);solid(u,v,1.2,1.2,1.6)}
  car('metal',x-6,z-10,.7);car('barrel',x+10,z-8,2.3);for(const[a,b]of[[-11,3],[13,-1],[1,-13]])barrel(x+a,z+b);fireAt(x-14,.6,z+12,.9);fireAt(x+16,.6,z-16,.7);lampAt(x+2,z+12,0xd0ff60,3)}};
for(const id in Z)BUILD[id]=g=>{const d=DIST[id];Z[id](g,d,d.cx,d.cz)};
// оцепление вокруг ещё закрытого района
function cordon(g,d){const w=d.x1-d.x0,h=d.z1-d.z0;for(const[x,z,hx,hz]of[[d.cx,d.z0,w/2,.4],[d.cx,d.z1,w/2,.4],[d.x0,d.cz,.4,h/2],[d.x1,d.cz,.4,h/2]]){const hor=hx>hz,len=(hor?hx:hz)*2;for(let a=-len/2+1;a<len/2;a+=2.4){const u=x+(hor?a:0),v=z+(hor?0:a);if(window.MAPS){MAPS.cordon(u,v,hor,Math.round(a/2.4)%2);continue}box('rock',u,.55,v,hor?2.2:.7,1.1,hor?.7:2.2);box(Math.round(a/2.4)%2?'red':'white',u,1.2,v,hor?2.2:.3,.24,hor?.3:2.2)}solid(x,z,hx,hz,1.4)}
 for(const[x,z,ry]of[[d.cx,d.z0-.5,Math.PI],[d.cx,d.z1+.5,0],[d.x0-.5,d.cz,-HP_],[d.x1+.5,d.cz,HP_]])sign(g,`ОЦЕПЛЕНИЕ · ГЛАВА ${d.need+1}`,x,2.2,z,6,ry,'#ffd0c0','#6a0c10')}
function campfire(g,c){const[x,z]=spot(c.at[0],c.at[1],1);c.x=x;c.z=z;for(let i=0;i<3;i++)put('wood',place(cyl,x,.12,z,HP_,i*1.05,0,.09,1,.09));for(let i=0;i<7;i++)rock(x+Math.sin(i*.9)*.75,z+Math.cos(i*.9)*.75,.16,false);fireAt(x,.3,z,.55);lampL(x,1,z,3,0xffa040,1);window.MAPS?.camp(x,z)}

function streets(g){const X_=BOUNDS.x,Zb=BOUNDS.z1;
 // асфальт, разметка, бордюры и тротуары — из x_maps.js
 if(window.MAPS)MAPS.streets();else{for(const x of[-77,-24,24,77]){patch(g,x,0,8,Zb*2,0x0b0c0e,.014);for(let z=-Zb+2;z<Zb;z+=5)patch(g,x,z,.16,2.2,0x4a4438,.016)}
 for(const z of[-85,-27,27,85]){patch(g,0,z,X_*2,8,0x0b0c0e,.015);for(let x=-X_+2;x<X_;x+=5)patch(g,x,z,2.2,.16,0x4a4438,.017)}}
 for(const x of[-77,-24,24,77])for(let z=-Zb;z<Zb;z+=3.4)for(const s of[-1,1])if(sr()<.7)blot(g,x+s*(4+sr()*.8),z+sr()*3,.7+sr()*1.5);
 for(const z of[-85,-27,27,85])for(let x=-X_;x<X_;x+=3.4)for(const s of[-1,1])if(sr()<.7)blot(g,x+sr()*3,z+s*(4+sr()*.8),.7+sr()*1.5);
 for(const[x,z,r]of[[-22,-60,.15],[-26,-6,3],[-22.5,46,.05],[22.5,-48,3.1],[26,8,.1],[22.3,62,2.9],[-79,-40,.1],[-75,62,3],[79,-20,.2],[75,100,3.1],[-75,-110,.15],[79,-108,3]])car('metal',x,z,r);
 for(const[x,z,r]of[[-52,-25,1.5],[6,-29,1.62],[46,-25.2,1.57],[-44,28.8,1.57],[9,25.2,1.5],[58,29,1.66],[-100,-83,1.6],[40,87,1.55],[-44,-87,1.5],[100,29,1.6],[-103,25,1.58],[60,-83,1.6]])car('barrel',x,z,r);
 bus(34,-28.6,HP_);bus(-20,87,HP_);bus(79,48);
 for(const x of[-77,-24,24,77])for(const z of[-85,-27,27,85]){lamp(x+3.4,z+3.4,false);lampL(x+2,5,z+3.4,3.6,0xffc880,x<0&&z<0?3:0)}
 fireAt(-24,.8,73,1);box('metal',-24,.5,73,1.8,1,3,.4);solid(-24,73,1.1,1.6,1.1);fireAt(64,.8,-27,.9);box('metal',64,.5,-27,3,1,1.8,.3);solid(64,-27,1.6,1,1.1)}
// стена домов и вода вокруг города; side: 0 запад, 1 восток, 2 север, 3 юг; от lo до hi
function edge(side,g,lo,hi){const X_=BOUNDS.x+6,Zb=BOUNDS.z1+6;
 if(side<2){const s=side?1:-1;for(let z=lo;z<hi;){const d=9+sr()*7,h=7+sr()*13;blk(s*(X_+sr()),z+d/2,9,d,h,false);z+=d+(sr()<.3?2.5:.2)}}
 else{const s=side===3?1:-1;for(let x=lo;x<hi;){const w=9+sr()*8,h=7+sr()*14;if(!(s>0&&x>0&&x<70))blk(x+w/2,s*(Zb+sr()),w,9,h,false);x+=w+(sr()<.3?2.5:.2)}
  if(s>0&&lo<40&&hi>=40){const sea=new THREE.Mesh(planeG,flatM(0x0a1a26));sea.position.set(46,.02,184);sea.scale.set(90,1,88);g.add(sea);box('metal',24,1.6,154,26,3.2,8);box('white',32,4.4,154,6,2.4,6);box('wood',16,6,154,.3,6,.3);lampL(34,5.5,151,3,0xffd890,1)}}}

function buildWorld(){seed=137;begin({...BOUNDS});groups=[];window.OWBREAK?.begin();
 W={k:'city',cfg:{sky:'city',part:'ash',fogp:.05,birds:8,crows:5,rats:6,stars:.5,clouds:.45},y:.02,lamps:[],fire:[],smoke:[],spark:[],eyes:[],drip:[],steam:[]};
 const chunk=(x0,x1,z0,z1,fn,always)=>{const g=new THREE.Group();levelG.add(g);fn(g);finish(g);mergeQuads(g);
  // спрятанный район не пересчитываем каждый кадр
  if(!always)g.updateMatrixWorld=function(f){if(this.visible)THREE.Object3D.prototype.updateMatrixWorld.call(this,f)};groups.push({g,x0,x1,z0,z1,always})};
 chunk(0,0,0,0,streets,true);
 for(const d of D)chunk(d.x0,d.x1,d.z0,d.z1,g=>{BUILD[d.id](g);litterField(g,d,70);if(!unlocked(d))cordon(g,d);else if(d.id!=='hub')campfire(g,CAMPS.find(c=>c.id===d.id))});
 campfire(levelG,CAMPS.find(c=>c.id==='hub'));finish(levelG);
 campPos=CAMPS.filter(c=>unlocked(DIST[c.id]));
 X.build?.(chunk);
 {const avoid=[[HUB[0],HUB[1],SAFE],[SPAWN[0],SPAWN[1],6],...CAMPS.map(c=>[c.at[0],c.at[1],7]),...Object.values(NPC).map(n=>[n.at[0],n.at[1],4]),...Object.values(BOSSES).map(b=>[b.at[0],b.at[1],11])];
  // места заданий и тайников: дома и машины туда не ставим
  const pts=o=>{if(Array.isArray(o)&&o.length===2&&typeof o[0]==='number')avoid.push([o[0],o[1],3]);else if(o&&typeof o==='object')Object.values(o).forEach(pts)};pts(Q);pts(CACHE);pts(X.main);
  window.OWBREAK?.place(D,avoid);
  for(const h of window.OWBREAK?.houses||[])avoid.push([h.x,h.z,5]); // мелочь не должна прорастать внутрь домиков
  if(window.OWDETAIL)for(const d of D)chunk(d.x0,d.x1,d.z0,d.z1,g=>{window.MAPS?.district(d,avoid);OWDETAIL(d,avoid);window.MAPS?.defer?.(g)});for(let i=groups.length-D.length;i<groups.length;i++)groups[i].far=32}
  window.OWROOMS?.finish();
 const X_=BOUNDS.x,Zb=BOUNDS.z1,dx=X_*2/5,dz=(Zb*2+16)/5;
 for(let i=0;i<5;i++){const z=-Zb-8+i*dz,x=-X_+i*dx;chunk(-X_-12,-X_-2,z,z+dz,g=>edge(0,g,z,z+dz));chunk(X_+2,X_+12,z,z+dz,g=>edge(1,g,z,z+dz));chunk(x,x+dx,-Zb-10,-Zb-2,g=>edge(2,g,x,x+dx));chunk(x,x+dx,Zb+2,Zb+60,g=>edge(3,g,x,x+dx))}
 levelG.userData.w2=W;
 for(let i=0;i<420;i++){const x=rnd(X_-2,-X_+2),z=rnd(Zb-2,-Zb+2);if(free(x,z,.3)&&Math.hypot(x,z)>12)decal(x,z,rnd(1.3,.25))}}

// ближайшее свободное место от нужной точки
function spot(x,z,r=.6){if(free(x,z,r))return[x,z];for(let d=.6;d<8;d+=.6)for(let i=0;i<12;i++){const a=i/12*TAU,u=x+Math.sin(a)*d,v=z+Math.cos(a)*d;if(Math.abs(u)<L.x-1&&v>L.z0+1&&v<L.z1-1&&free(u,v,r))return[u,v]}return[x,z]}

// ================= ЖИТЕЛИ НА УЛИЦАХ =================
const actors={};
function hat(a,k,cm){const h=a.head,t=a.t;
 if(k==='cap'){mk(h,half,cm,0,.1,0,.2,.14,.2);mk(h,cube,cm,0,.13,.19,.18,.025,.13)}
 if(k==='helmet'){const m=flatM(0x8a6a10);mk(h,half,m,0,.08,0,.225,.21,.23);mk(h,cyl,m,0,.09,0,.245,.03,.25)}
 if(k==='ushanka'){mk(h,half,cm,0,.09,0,.22,.2,.22);for(const s of[-1,1])mk(h,cube,cm,s*.19,-.02,0,.07,.24,.14)}
 if(k==='hood'){mk(h,cap,cm,0,.04,-.03,.235,.27,.245,-.5);mk(t,cube,flatM(0x9a7a30),0,.34,.23,.045,.22,.02);mk(t,cube,flatM(0x9a7a30),0,.39,.23,.13,.04,.02)}
 if(k==='mask'){mk(h,cube,flatM(0x9ab8c0),0,-.05,.165,.19,.11,.05);mk(t,cube,flatM(0x8a1018),.15,.42,.2,.04,.12,.02);mk(t,cube,flatM(0x8a1018),.15,.42,.2,.12,.04,.02)}
 if(k==='glasses'){const m=flatM(0x5a6470);for(const s of[-1,1])mk(h,cube,m,s*.065,.045,.18,.085,.012,.012);mk(h,cube,m,0,.05,.18,.04,.01,.01)}}
function person(id,o){if(actors[id])return actors[id];const a=new Actor(!!o.girl),m=a.m,cm=mat(o.c,.55);
 m.g.traverse(q=>{if(q.isMesh&&(q.material===M.shirt||q.material===M.dress))q.material=cm});
 if(m.gun)m.gun.visible=!!o.gun;m.g.userData.ribbon.visible=false;hat(m,o.hat,cm);
 if(o.robe)mk(m.t,new THREE.CylinderGeometry(.26,.46,.95,10,1,true),mat(o.c,.5,{side:THREE.DoubleSide}),0,-.3,0);
 if(o.s)a.g.scale.setScalar(o.s);a.pose('idle');a.j=[...a.to];a.gait=o.s||1;a.g.visible=false;return actors[id]=a}
// значки над головой
const iconTex=(ch,col)=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.font='900 56px Rubik,sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineWidth=9;x.strokeStyle='#140306';x.strokeText(ch,32,35);x.fillStyle=col;x.fillText(ch,32,35);return new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),fog:false,depthWrite:false,transparent:true})};
const ICON={'★':iconTex('★','#ff4a5a'),'!':iconTex('!','#ffd21f'),'?':iconTex('?','#6dffb0'),'…':iconTex('?','#8a9096')};
const icons={};for(const id in NPC){const s=new THREE.Sprite(ICON['!']);s.scale.set(.62,.62,1);s.visible=false;scene.add(s);icons[id]=s}
// что у жителя над головой
function markOf(id){if(X.mark?.(id))return'★';const d=active();for(const q of d){const s=stage(q);if(!s&&turnIn(q)===id)return'?';if(s?.t==='talk'&&s.to===id)return'?';if(s?.t==='choice'&&s.opts[id])return'?'}
 if(!npcOpen(id))return'';if(Object.values(Q).some(q=>q.npc===id&&avail(q)))return'!';if(d.some(q=>q.npc===id))return'…';return''}
const npcPos=id=>{const a=actors[id];return a?[a.g.position.x,a.g.position.z]:NPC[id].at};

// ================= ПРЕДМЕТЫ, ЦЕЛИ, СОПРОВОЖДЕНИЕ =================
const ITEMS={
 can:g=>ITEM.can(g),
 book:g=>{mk(g,cube,flatM(0x7a1018),0,.55,0,.42,.5,.12,.2);mk(g,cube,flatM(0xc8c0b0),.02,.55,0,.38,.44,.09,.2)},
 bear:g=>{const m=flatM(0x6a4420);mk(g,ball,m,0,.4,0,.2,.24,.16);mk(g,ball,m,0,.72,0,.17,.16,.15);for(const s of[-1,1]){mk(g,ball,m,s*.13,.86,0,.07);mk(g,ball,m,s*.2,.45,0,.07,.13,.07);mk(g,ball,m,s*.11,.17,.04,.08)}mk(g,ball,M.white,.06,.75,.14,.035)},
 med:g=>{mk(g,cube,flatM(0xc8ccd0),0,.55,0,.52,.36,.3);mk(g,cube,M.red,0,.55,0,.28,.09,.32);mk(g,cube,M.red,0,.55,0,.09,.26,.32)},
 candle:g=>{mk(g,cyl,flatM(0x8a1420),0,.42,0,.13,.3,.13);mk(g,ball,flatM(0xffd060),0,.66,0,.06,.1,.06)},
 case:g=>{mk(g,cube,flatM(0x1c5a3a),0,.45,0,.8,.45,.5);mk(g,cube,M.white,0,.69,0,.3,.04,.09);mk(g,cube,M.white,0,.69,0,.09,.04,.3)},
 radio:g=>{mk(g,cube,flatM(0x2a2a30),0,.5,0,.55,.34,.2);mk(g,cyl,M.metal,.18,.9,0,.012,.55,.012);mk(g,ball,flatM(0x40ff90),-.15,.55,.11,.05)}};
let marks=[],esc=null,def=null,caches=[],boss={},foeTag=0;
function removeObj(o){scene.remove(o)}
function syncQuests(){for(const m of marks)removeObj(m.g);marks=[];
 for(const q of active()){const s=stage(q);if(!s||(s.t!=='fetch'&&s.t!=='find'))continue;const got=qs(q.id).got||[];s.at.forEach((p,i)=>{if(got.includes(i))return;const[x,z]=spot(p[0],p[1],.7),g=new THREE.Group();window.MAPS?.item(s.kind,g)||ITEMS[s.kind](g);const l=glow(1.8,{color:0xffe0a0,opacity:.6});l.position.y=.6;g.add(l);if(s.t==='fetch'){const c=pillar(0xffe0a0);c.scale.set(.5,.6,.5);c.position.y=4.4;g.add(c)}g.position.set(x,0,z);scene.add(g);marks.push({g,x,z,i,q:q.id})})}
 // сопровождение
 const eq=active().find(q=>stage(q)?.t==='escort');
 if(esc&&esc.q!==eq?.id){esc.a.g.visible=false;esc=null}
 if(eq&&!esc){const s=stage(eq),a=s.who==='pasha'?person('pasha',{c:0x1a3050,hat:'cap'}):person(s.who,NPC[s.who]),[x,z]=spot(s.from[0],s.from[1],.5);a.g.position.set(x,0,z);a.g.visible=true;esc={a,q:eq.id,hp:100,on:false,name:s.who==='pasha'?'Паша':NPC[s.who].n,warn:0}}
 // оборона
 const dq=active().find(q=>stage(q)?.t==='defend');
 if(def&&def.q!==dq?.id){removeObj(def.g);def=null}
 if(dq&&!def){const s=stage(dq),g=new THREE.Group(),[x,z]=spot(s.at[0],s.at[1],1);
  if(window.MAPS?.item(s.obj==='gen'||s.obj==='lamp'?s.obj:'gate',g)){if(s.obj!=='gen'){const l=glow(s.obj==='lamp'?3:1.6,{color:s.obj==='lamp'?0xfff0b0:0x80e0ff,opacity:s.obj==='lamp'?.7:.6});l.position.set(0,s.obj==='lamp'?1.75:2.5,s.obj==='lamp'?.4:0);g.add(l)}}
  else if(s.obj==='gen'){mk(g,cube,M.metal,0,.7,0,1.6,1.4,1);mk(g,cyl,M.metal,.45,1.7,0,.14,.8,.14);for(let i=0;i<3;i++)mk(g,ball,flatM(0x40ff70),-.45+i*.28,1.2,.52,.07)}
  else if(s.obj==='lamp'){for(let i=0;i<3;i++)mk(g,cyl,M.metal,Math.sin(i*2.1)*.35,.8,Math.cos(i*2.1)*.35,.05,1.7,.05,Math.cos(i*2.1)*.35,0,-Math.sin(i*2.1)*.35);mk(g,cyl,M.metal,0,1.75,0,.45,.5,.45,HP_);mk(g,ball,flatM(0xfff4c0),0,1.75,.27,.34,.34,.08);const l=glow(3,{color:0xfff0b0,opacity:.7});l.position.set(0,1.75,.4);g.add(l)}
  else{mk(g,cube,M.wood,0,1.1,0,1.5,2.2,.3);mk(g,cube,M.metal,0,1.1,.18,1.3,.12,.06);mk(g,cube,M.metal,0,1.7,.18,1.3,.12,.06);const l=glow(1.6,{color:0x80e0ff,opacity:.6});l.position.y=2.5;g.add(l)}
  const r=new THREE.Mesh(new THREE.RingGeometry(s.r-.18,s.r,48).rotateX(-HP_),new THREE.MeshBasicMaterial({color:0x60d0ff,transparent:true,opacity:.35,depthWrite:false,fog:false,side:THREE.DoubleSide}));r.position.y=.05;g.add(r);
  g.position.set(x,0,z);scene.add(g);def={g,q:dq.id,x,z,hp:100,left:s.time,on:false,warn:0}}}
function placeCaches(){for(const c of caches)removeObj(c.g);caches=[];const o=data(),now=Date.now();CACHE.forEach((p,i)=>{if(now-(o.cache[i]||0)<600000)return;const[x,z]=spot(p[0],p[1],.6),g=new THREE.Group();if(!window.MAPS?.item('cache',g)){mk(g,cube,M.wood,0,.28,0,.7,.5,.5);mk(g,cube,flatM(0x8a7020),0,.56,0,.74,.08,.54)}const l=glow(1.2,{color:0xffd040,opacity:.5});l.position.y=.8;g.add(l);g.position.set(x,0,z);scene.add(g);caches.push({g,x,z,i})})}

function give(r){const got=[];
 if(r.coins){coins(r.coins);got.push(`${r.coins} монет`)}
 if(r.ammo){for(const k of owned()){if(WPN[k].melee)continue;meta.res[k]=(meta.res[k]||0)+(k==='shotgun'?Math.ceil(r.ammo/4):r.ammo)}got.push('патроны')}
 if(r.gren){meta.gren+=r.gren;got.push(`гранаты ×${r.gren}`)}
 if(r.med){S.hp=st.max;got.push('здоровье восстановлено')}
 if(r.armor){if(meta.armor<4){meta.armor++;st=STAT();S.hp=Math.min(st.max,S.hp+25);got.push('бронежилет +1')}else{coins(150);got.push('150 монет')}}
 if(r.weapon){const k=r.weapon,w=WPN[k];if(!meta.own[k]){meta.own[k]=1;if(w.mag){meta.mag[k]=w.mag;meta.res[k]=w.pack*2}got.push(w.n.toLowerCase())}else{coins(200);got.push('200 монет')}}
 return got.join(', ')}

// этап выполнен
function advance(q){const s=qs(q.id);s.st++;s.n=0;s.got=[];SFX.pick();
 if(!q.st[s.st]&&q.noret)return finishQ(q);
 const nx=q.st[s.st];say(nx?`${q.t}: ${nx.txt}`:`${q.t}: вернитесь — ${NPC[turnIn(q)].n}`,2600);
 // босс уже повержен
 if(nx?.t==='boss'&&data().boss[nx.k])return advance(q);
 save();syncQuests()}
function accept(q){data().q[q.id]={st:0,n:0,got:[]};data().track=q.id;delete data().way;SFX.radio();say(`Новое задание: ${q.t}`,2400);const s=stage(q);if(s.t==='boss'&&data().boss[s.k])advance(q);else{save();syncQuests()}}
function finishQ(q,extra){const o=data(),s=o.q[q.id];s.done=true;if(o.track===q.id)delete o.track;const got=give(extra||q.rw||{});if(extra&&q.rw)give(q.rw);SFX.coin();say(`Задание выполнено: ${q.t}${got?' · '+got:''}`,3200);track('quest');if(window.UI2)UI2.card('Задание выполнено',q.t,got,2600);save();syncQuests()}

// ================= ДИАЛОГИ =================
const E=(tag,id,html,par=document.body)=>{const e=document.createElement(tag);if(id)e.id=id;if(html)e.innerHTML=html;par.append(e);return e};
const css=`
#owdlg{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 8px);width:min(680px,96vw);max-height:66vh;display:flex;flex-direction:column;gap:6px;padding:12px 14px;border-radius:12px;background:linear-gradient(#1a0e12f4,#0a0507f8);border:1px solid #8a2a34;box-shadow:0 10px 30px #000c;z-index:30;text-align:left}
#owdlg b{font-size:19px;color:#ffd66a;line-height:1.1}#owdlg small{color:#b9aaa4;font-size:12px}#owdlg p{margin:2px 0;font-size:16px;line-height:1.35;overflow:auto;touch-action:pan-y;flex:0 1 auto;min-height:2.7em}
#owdlg .ow-b{display:flex;flex-wrap:wrap;gap:8px;flex:none}#owdlg button{flex:1 1 150px;min-height:46px;border-radius:9px;background:linear-gradient(#2a1d22,#140c0f);border:1px solid #ffffff38;color:#eadfd2;font-weight:800;padding:4px 10px}
#owdlg button.go{background:linear-gradient(#e8243a,#8c0214);border-color:#ff8a90}#owdlg em{font-style:normal;color:#8dffb0;font-size:13px}
#owmini{position:absolute;right:150px;top:calc(env(safe-area-inset-top,0px) + 8px);width:108px;height:108px;border-radius:12px;border:2px solid #c9a6a0aa;background:#0a0708;box-shadow:0 0 0 2px #000c,0 5px 14px #000a;pointer-events:auto;touch-action:none}
#owdist{position:absolute;right:150px;top:calc(env(safe-area-inset-top,0px) + 118px);width:108px;text-align:center;font-size:9px;white-space:pre-line;font-weight:800;letter-spacing:.04em;text-transform:uppercase;color:#eadfd2;text-shadow:0 1px 3px #000;pointer-events:none;line-height:1.15}
#ownames{position:absolute;inset:0;overflow:hidden;pointer-events:none}#ownames div{position:absolute;left:0;top:0;translate:-50% -50%;white-space:nowrap;font-size:11px;font-weight:800;color:#ffe9c0;text-shadow:0 1px 2px #000,0 0 6px #000;display:none;text-align:center}
#ownames i{display:block;height:4px;width:54px;margin:2px auto 0;background:#000a}#ownames u{display:block;height:100%;background:#5ae080}
body:not(.owmode) #owmini,body:not(.owmode) #owdist,body:not(.owmode) #ownames{display:none}
body.owmode #task{max-width:calc(100% - 24px)}
@media(orientation:landscape){body.owmode #task{max-width:min(36ch,44vw)}body.owmode #feed{right:270px}body.owmode #boss{width:min(40%,360px)}}
@media(orientation:portrait){
 #owmini{right:8px;top:calc(env(safe-area-inset-top,0px) + 86px)}#owdist{right:8px;top:calc(env(safe-area-inset-top,0px) + 196px)}
 body.owmode #task{max-width:calc(100% - 132px)}body.owmode #chat{max-width:calc(100% - 142px)}body.owmode #boss{margin:8px 126px 0 12px;width:auto}}
#owmap{position:fixed;inset:0;z-index:39;display:flex;gap:10px;padding:10px;background:#070405f8}
#owmap .ow-m{flex:1 1 55%;min-width:0;min-height:0;display:flex;align-items:center;justify-content:center}#owmap canvas{max-width:100%;max-height:100%;border:1px solid #6d2a32;border-radius:8px;touch-action:none}
#owmap .ow-s{flex:1 1 45%;min-width:0;min-height:0;display:flex;flex-direction:column;gap:8px}
#owmap .ow-t{display:flex;gap:5px}#owmap button{min-height:40px;border-radius:8px;background:linear-gradient(#261b20,#0e090b);border:1px solid #6d2a32;color:#eadfd2;font-weight:800}
#owmap .ow-t button{flex:1;font-size:12px}#owmap button.on{background:linear-gradient(#d0152c,#6c000f);border-color:#ff8a90}
#owlist{flex:1 1 0;min-height:0;overflow:auto;touch-action:pan-y;overscroll-behavior:contain;display:flex;flex-direction:column;gap:6px}
#owlist button{flex:none;text-align:left;padding:7px 10px;font-weight:400}#owlist button b{display:block;font-size:14px}#owlist button span{display:block;font-size:12px;color:#b9aaa4;line-height:1.25}#owlist button.sel{border-color:#ffd66a;box-shadow:0 0 0 1px #ffd66a inset}
#owlist p{margin:0;font-size:13px;color:#b9aaa4}@media(orientation:landscape){#owmap .ow-s{padding-top:42px}}
#owleg{font-size:11px;color:#b9aaa4;line-height:1.3;margin:0}#owx,#owzoom{flex:none;min-height:40px!important}
@media(orientation:landscape){#owleg{display:none}}
@media(orientation:portrait){#owmap{flex-direction:column}#owmap .ow-m{flex:1 1 52%}#owmap .ow-s{flex:1 1 48%}}
#m-open{flex:none;width:min(100%,320px);min-height:46px;border-radius:12px;background:linear-gradient(#1f4a5a,#0a1c26);border:1px solid #6ac0e0;box-shadow:0 4px 0 #03080c;color:#eaf8ff;font-weight:800;font-size:17px}
`;
E('style','owcss',css,document.head);
const openBtn=document.createElement('button');openBtn.id='m-open';openBtn.textContent='Открытый мир';$('play').after(openBtn);
const mini=E('canvas','owmini','',$('hud'));mini.width=mini.height=216;mini.setAttribute('aria-label','Карта');
const distEl=E('div','owdist','',$('hud'));
const namesEl=E('div','ownames','',$('hud'));
const nameTags={};for(const id of[...Object.keys(NPC),'_esc','_def']){const d=E('div','','<span></span>'+(id[0]==='_'?'<i><u></u></i>':''),namesEl);nameTags[id]=d}
const dlg=E('div','owdlg');dlg.hidden=true;
const bigm=E('div','owmap',`<div class="ow-m"><canvas id="owbig"></canvas></div><div class="ow-s"><div class="ow-t"></div><div id="owlist"></div><p id="owleg">Белая стрелка — вы · жёлтый «!» — новое задание · зелёный «?» — сдать · ромб — цель · зелёная точка — торговец · череп — босс · треугольник — костёр · ★ — сюжет. Нажмите на карту, чтобы поставить метку.</p><button id="owzoom">Крупнее</button><button id="owx">Назад</button></div>`);bigm.hidden=true;

let dlgNpc=null,dlgBack=null;
function leave(){dlg.hidden=true;dlgNpc=null;if(S.mode==='owdlg'){S.mode='shop';setMode('play')}}
function show(id,lines,buttons){const n=NPC[id];let i=0;dlg.hidden=false;
 const draw=()=>{dlg.replaceChildren();E('b','',null,dlg).textContent=n.n;E('small','',null,dlg).textContent=n.role;E('p','',null,dlg).textContent=fill(lines[i]);const row=E('div','','',dlg);row.className='ow-b';
  if(i<lines.length-1){const b=E('button','',null,row);b.textContent='Дальше';b.className='go';b.onclick=()=>{SFX.click();i++;draw()}}
  else for(const[t,f,go,note]of buttons){const b=E('button','',null,row);b.textContent=t;if(go)b.className='go';if(note){b.append(document.createElement('br'));E('em','',null,b).textContent=note}b.onclick=()=>{SFX.click();f()}}};
 draw()}
const rwText=r=>[r.coins&&`${r.coins} монет`,r.ammo&&'патроны',r.gren&&`гранаты ×${r.gren}`,r.med&&'лечение',r.armor&&'броня',r.weapon&&WPN[r.weapon].n.toLowerCase()].filter(Boolean).join(', ');
function talk(id){audio();dlgNpc=id;setMode('owdlg');const a=actors[id];a.turn(Math.atan2(pos.x-a.g.position.x,pos.z-a.g.position.z));menu(id)}
function menu(id){const n=NPC[id],bye=['До встречи',leave];
 if(X.menu?.(id,show,leave))return;
 // сначала сдача и разговоры по заданиям
 for(const q of active()){const s=stage(q);
  if(!s&&turnIn(q)===id){show(id,q.done,[['Принять награду',()=>{leave();finishQ(q)},1,rwText(q.rw)]]);return}
  if(s?.t==='talk'&&s.to===id){show(id,s.lines,[['Ясно',()=>{leave();advance(q)},1]]);return}
  if(s?.t==='choice'&&s.opts[id]){const o=s.opts[id];show(id,[`${s.txt}. Вы уверены, что это сюда?`],[[o.b,()=>show(id,o.line,[['Принять',()=>{leave();qs(q.id).choice=o.k;finishQ(q,o.rw)},1,rwText(o.rw)]]),1],['Ещё подумаю',leave]]);return}}
 const list=Object.values(Q).filter(q=>q.npc===id&&avail(q));
 const busy=active().filter(q=>q.npc===id&&stage(q));
 if(!list.length&&!busy.length){show(id,[n.idle[Math.floor(rnd(n.idle.length))]],[bye]);return}
 const q=list[0];
 if(q){show(id,q.offer,[['Берусь',()=>{leave();accept(q)},1,rwText(q.rw)||(q.st.some(s=>s.t==='choice')?'награда зависит от выбора':'')],['Не сейчас',leave]]);return}
 const b=busy[0];show(id,[b.remind],[['Иду',()=>{data().track=b.id;delete data().way;save();leave()},1],bye])}

// ================= КАРТА =================
const MS=3,PAD=34;// пикселей на метр; поле вокруг города под берег и острова
// карта нарисована «от руки»: перекрёстки сдвинуты кто куда, а улицы изогнуты — у каждого района своя форма.
// Сам мир не меняется: всё, что есть на карте, проходит через одно и то же искажение.
const GX=[-130,-77,-24,24,77,130],GZ=[-139,-85,-27,27,85,139];
const SH=[// сдвиг [вбок, вниз] каждого перекрёстка в метрах, по рядам сверху вниз
 [[-12,8],[4,-13],[-6,3],[9,-9],[-3,-16],[9,5]],
 [[5,-4],[-13,7],[8,-11],[-9,9],[13,3],[-7,-8]],
 [[-14,6],[10,-9],[-11,-3],[12,-12],[-8,11],[14,2]],
 [[7,-8],[-10,-4],[13,10],[-6,4],[10,-13],[-10,9]],
 [[-9,-3],[14,8],[-8,-12],[11,11],[-13,-2],[8,-10]],
 [[10,-10],[-6,12],[9,2],[-12,14],[5,6],[-14,-6]]];
function shift(x,z,n){let i=0,j=0;while(i<4&&x>GX[i+1])i++;while(j<4&&z>GZ[j+1])j++;
 const a=clamp((x-GX[i])/(GX[i+1]-GX[i]),0,1),b=clamp((z-GZ[j])/(GZ[j+1]-GZ[j]),0,1);
 return lerp(lerp(SH[j][i][n],SH[j][i+1][n],a),lerp(SH[j+1][i][n],SH[j+1][i+1][n],a),b)}
const wx=(x,z)=>x+shift(x,z,0)+5*Math.sin(z/17+1)*Math.cos(x/61)+1.8*Math.sin(z/8.5+x/23),wz=(x,z)=>z+shift(x,z,1)+5*Math.sin(x/19)*Math.cos(z/53)+1.8*Math.sin(x/9+z/29);
const unwarp=(u,v)=>{let x=u,z=v;for(let i=0;i<40;i++){const a=u-wx(x,z),b=v-wz(x,z);x+=a*.7;z+=b*.7}return[x,z]};
const MX=()=>-BOUNDS.x-PAD,MZ=()=>BOUNDS.z0-PAD;
const toMap=(x,z)=>[(wx(x,z)-MX())*MS,(wz(x,z)-MZ())*MS];
function drawStatic(){const X_=BOUNDS.x,z0=BOUNDS.z0,z1=BOUNDS.z1,c=document.createElement('canvas');c.width=(X_+PAD)*2*MS;c.height=(z1-z0+PAD*2)*MS;const x=c.getContext('2d');let q=7;const R=()=>(q=q*48271%2147483647)/2147483647;
 x.lineJoin=x.lineCap='round';
 const line=(pts,close)=>{x.beginPath();pts.forEach((p,i)=>x[i?'lineTo':'moveTo'](...toMap(...p)));if(close)x.closePath()};
 const seg=(a,b)=>{const n=Math.max(2,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/4));return Array.from({length:n+1},(_,i)=>[lerp(a[0],b[0],i/n),lerp(a[1],b[1],i/n)])};
 const ring=(x0,x1,a,b)=>[...seg([x0,a],[x1,a]),...seg([x1,a],[x1,b]),...seg([x1,b],[x0,b]),...seg([x0,b],[x0,a])];
 // море, мели, берег с бухтами и мысами, острова
 x.fillStyle='#14384a';x.fillRect(0,0,c.width,c.height);x.strokeStyle='#3a6a7c';x.lineWidth=1.5;for(let i=0;i<520;i++){const u=R()*c.width,v=R()*c.height;x.beginPath();x.arc(u,v,5+R()*5,.3,2.8);x.stroke()}
 const land=(path,fill)=>{for(const[col,w]of[['#1d5263',34],['#2c7280',20],['#c8b080',9]]){path();x.strokeStyle=col;x.lineWidth=w;x.stroke()}path();x.fillStyle=fill;x.fill()};
 const coast=ring(-X_-2,X_+2,z0-2,z1+2).map(([a,b],i)=>{const k=Math.max(0,2+1.6*R()+5*Math.sin(i*.19)+4*Math.sin(i*.47+2));return[a+(Math.abs(a)>X_?Math.sign(a)*k:0),b+(b>z1?k:b<z0?-k:0)]});
 land(()=>line(coast,true),'#2a3226');
 // острова — только для красоты, туда не попасть
 const isles=[[-150,-96,9,17],[151,-34,10,22],[-149,62,8,13],[152,104,9,12],[-62,160,20,8],[46,-159,17,7],[92,161,11,7]].map(([a,b,rx,rz])=>{const cu=(a+X_+PAD)*MS,cv=(b-z0+PAD)*MS,p=Array.from({length:14},(_,i)=>{const t=i/14*TAU,l=.7+R()*.5;return[cu+Math.cos(t)*rx*l*MS,cv+Math.sin(t)*rz*l*MS]});
  return{cu,cv,path(){x.beginPath();const m=i=>[(p[i%14][0]+p[(i+1)%14][0])/2,(p[i%14][1]+p[(i+1)%14][1])/2];x.moveTo(...m(13));for(let i=0;i<14;i++)x.quadraticCurveTo(...p[i],...m(i));x.closePath()}}});
 for(const n of isles){land(n.path,'#3a4a2c');for(let i=0;i<9;i++){x.fillStyle=R()<.5?'#2f5a34':'#5f9a52';x.beginPath();x.arc(n.cu+(R()-.5)*22,n.cv+(R()-.5)*18,2.5+R()*3,0,TAU);x.fill()}}
 // районы — пятна с мягкими краями
 for(const d of D){const open=unlocked(d);line(ring(d.x0+1,d.x1-1,d.z0+1,d.z1-1),true);x.fillStyle=open?d.col:'#2c1a1c';x.strokeStyle=x.fillStyle;x.lineWidth=16;x.stroke();x.fill();
  for(let i=0;i<26;i++){const[u,v]=toMap(d.x0+4+R()*(d.x1-d.x0-8),d.z0+4+R()*(d.z1-d.z0-8)),r=3+R()*9;x.fillStyle=R()<.5?'#00000026':'#ffffff10';x.beginPath();for(let k=0;k<7;k++){const a=k/7*TAU,l=r*(.6+R()*.7);x[k?'lineTo':'moveTo'](u+Math.cos(a)*l,v+Math.sin(a)*l)}x.fill()}}
 // улицы
 const roads=[...[-77,-24,24,77].map(v=>seg([v,z0-2],[v,z1+2])),...[-85,-27,27,85].map(v=>seg([-X_-2,v],[X_+2,v]))];
 for(const[col,w,dash]of[['#0c0b0a',27],['#4a4438',20],['#b8a878',2,[9,11]]]){x.strokeStyle=col;x.lineWidth=w;x.setLineDash(dash||[]);for(const r of roads){line(r);x.stroke()}}x.setLineDash([]);
 // дома, деревья, камни
 for(const o of SOL){if(!(o.top>.85))continue;x.globalAlpha=o.top>3?.9:.6;const hx=o.hx||o.r,hz=o.hz||o.r;
  if(o.hx&&hx>.9&&hz>.9){line(ring(o.x-hx+.8,o.x+hx-.8,o.z-hz+.8,o.z+hz-.8),true);x.fillStyle=x.strokeStyle='#d8cfc4';x.lineWidth=4.5;x.stroke();x.fill();x.fillStyle='#00000038';line(ring(o.x-hx*.45,o.x+hx*.45,o.z-hz*.45,o.z+hz*.45),true);x.fill()}
  else if(o.hx){line(ring(o.x-hx,o.x+hx,o.z-hz,o.z+hz),true);x.fillStyle=x.strokeStyle='#a89c8a';x.lineWidth=1.5;x.stroke();x.fill()}
  else{const[u,v]=toMap(o.x,o.z),r=clamp(Math.max(hx,hz)*MS*1.15,1.8,9);x.fillStyle=o.top>3?'#4f7a48':'#8a8478';x.beginPath();x.arc(u,v,r,0,TAU);x.fill()}}
 x.globalAlpha=1;window.MAPART?.(x,D,unlocked,toMap,(d,m)=>line(ring(d.x0+m,d.x1-m,d.z0+m,d.z1-m),true));
 x.strokeStyle='#8affb077';x.lineWidth=2.5;const[u,v]=toMap(...HUB);x.beginPath();x.arc(u,v,SAFE*MS,0,TAU);x.stroke();
 mapImg=c}
function goalTarget(){const o=data();if(o.way)return{p:o.way,way:1};
 if(o.track==='main'||!o.track){const m=X.goal?.();if(m)return m}
 let q=o.track&&Q[o.track];if(!q||!qs(q.id)||qs(q.id).done){q=active()[0];if(q)o.track=q.id}
 if(!q){const m=X.goal?.();if(m)return m}
 if(q){const s=stage(q),r={q};
  if(!s)r.p=npcPos(turnIn(q));
  else if(s.t==='kill'){const d=DIST[s.d];if(distAt(pos.x,pos.z)===d)return null;r.p=[d.cx,d.cz]}
  else if(s.t==='fetch'||s.t==='find'){let best=null,bd=1e9;for(const m of marks)if(m.q===q.id){const v=Math.hypot(m.x-pos.x,m.z-pos.z);if(v<bd){bd=v;best=m}}if(!best)return null;r.p=s.t==='find'&&bd>13?s.area:[best.x,best.z]}
  else if(s.t==='escort')r.p=esc?.on?s.to:esc?[esc.a.g.position.x,esc.a.g.position.z]:s.from;
  else if(s.t==='defend')r.p=s.at;
  else if(s.t==='boss')r.p=boss[s.k]?[boss[s.k].m.g.position.x,boss[s.k].m.g.position.z]:BOSSES[s.k].at;
  else if(s.p)r.p=s.p;
  else if(s.t==='talk')r.p=npcPos(s.to);
  else if(s.t==='choice'){let bd=1e9;for(const id in s.opts){const p=npcPos(id),v=Math.hypot(p[0]-pos.x,p[1]-pos.z);if(v<bd){bd=v;r.p=p}}}
  return r}
 let best=null,bd=1e9;for(const id in NPC)if(markOf(id)==='!'){const p=npcPos(id),v=Math.hypot(p[0]-pos.x,p[1]-pos.z);if(v<bd){bd=v;best=p}}return best&&{p:best,free:1}}

function arrow(x,px,py,yaw,s){const an=Math.atan2(Math.cos(yaw),Math.sin(yaw));x.save();x.translate(px,py);x.rotate(an);x.fillStyle='#fff';x.strokeStyle='#000';x.lineWidth=2;x.beginPath();x.moveTo(s,0);x.lineTo(-s*.7,s*.65);x.lineTo(-s*.3,0);x.lineTo(-s*.7,-s*.65);x.closePath();x.stroke();x.fill();x.restore()}
// значки карты рисуем один раз и дальше копируем: обводка текста каждый раз дорогая
const ICONS=new Map;
function icon(x,px,py,ch,col,s){const k=ch+col+s;let c=ICONS.get(k);if(!c){c=document.createElement('canvas');c.width=c.height=Math.ceil(s*2);const q=c.getContext('2d');q.font=`900 ${s}px Rubik,sans-serif`;q.textAlign='center';q.textBaseline='middle';q.lineWidth=s*.22;q.strokeStyle='#000';q.strokeText(ch,c.width/2,c.height/2);q.fillStyle=col;q.fillText(ch,c.width/2,c.height/2);if(document.fonts?.check(`900 12px Rubik`)!==false)ICONS.set(k,c)}
 x.drawImage(c,px-c.width/2,py-c.height/2)}
function diamond(x,px,py,s,col='#ffd21f'){x.save();x.translate(px,py);x.rotate(Math.PI/4);x.fillStyle=col;x.strokeStyle='#000';x.lineWidth=2;x.fillRect(-s/2,-s/2,s,s);x.strokeRect(-s/2,-s/2,s,s);x.restore()}
const dot=(x,px,py,r,col)=>{x.fillStyle=col;x.beginPath();x.arc(px,py,r,0,TAU);x.fill()};
// общие значки для обеих карт; P переводит мир в холст, k — масштаб значков
function overlay(x,P,k){const o=data();
 for(const c of caches){const[a,b]=P(c.x,c.z);x.fillStyle='#d0a030';x.fillRect(a-2.5*k,b-2.5*k,5*k,5*k)}
 {const[a,b]=P(trader.position.x,trader.position.z);dot(x,a,b,5*k,'#8affb0')}
 {const got=camps();for(const c of campPos){const[a,b]=P(c.x,c.z);x.fillStyle=got[c.id]?'#ff9020':'#806050';x.strokeStyle='#000';x.lineWidth=1.5;x.beginPath();x.moveTo(a,b-6*k);x.lineTo(a+5*k,b+4*k);x.lineTo(a-5*k,b+4*k);x.closePath();x.fill();x.stroke()}}
 if(0)for(const id in BOSSES)if(!o.boss[id]&&openAt(BOSSES[id].at)){const e=boss[id],[a,b]=e?P(e.m.g.position.x,e.m.g.position.z):P(...BOSSES[id].at);icon(x,a,b,'☠','#ff5060',15*k)}
 for(const m of marks){const s=Q[m.q].st[qs(m.q).st];if(s?.t==='fetch'){const[a,b]=P(m.x,m.z);diamond(x,a,b,6*k,'#ffe0a0')}else if(s?.t==='find'){const[a,b]=P(...s.area),[u]=P(s.area[0]+13,s.area[1]);x.strokeStyle='#ffd21f99';x.lineWidth=2;x.beginPath();x.arc(a,b,u-a,0,TAU);x.stroke()}}
 for(const e of foes){if(e.m.ghost||e.k.big||e.owBoss)continue;const p=e.m.g.position;if(p.distanceTo(pos)<28){const[a,b]=P(p.x,p.z);dot(x,a,b,2.6*k,'#ff3b30')}}
 for(const id in NPC){if(esc?.a===actors[id]||!npcOpen(id))continue;const[a,b]=P(...npcPos(id)),m=markOf(id);if(m)icon(x,a,b,m==='★'?'★':m==='!'?'!':'?',m==='★'?'#ff4a5a':m==='!'?'#ffd21f':m==='?'?'#6dffb0':'#9aa0a6',(m==='★'?22:17)*k);else dot(x,a,b,3.5*k,'#e8d8b8')}
 X.overlay?.(x,P,k);
 if(esc){const p=esc.a.g.position,[a,b]=P(p.x,p.z);dot(x,a,b,5*k,'#60e0ff')}
 if(def){const[a,b]=P(def.x,def.z);diamond(x,a,b,9*k,'#60d0ff')}}
let miniT=0,goal=null;
function drawMini(){const x=mini.getContext('2d'),S_=216,R=36,k=S_/(R*2),px=wx(pos.x,pos.z),pz=wz(pos.x,pos.z),P=(a,b)=>[S_/2+(wx(a,b)-px)*k,S_/2+(wz(a,b)-pz)*k];
 x.fillStyle='#08090b';x.fillRect(0,0,S_,S_);const ix=(px-R-MX())*MS,iz=(pz-R-MZ())*MS;x.drawImage(mapImg,ix,iz,R*2*MS,R*2*MS,0,0,S_,S_);
 overlay(x,P,1.35);
 if(goal){let[a,b]=P(...goal.p);const m=14;if(a<m||a>S_-m||b<m||b>S_-m){const dx=a-S_/2,dy=b-S_/2,q=(S_/2-m)/Math.max(Math.abs(dx),Math.abs(dy));a=S_/2+dx*q;b=S_/2+dy*q;x.save();x.translate(a,b);x.rotate(Math.atan2(dy,dx));x.fillStyle='#ffd21f';x.strokeStyle='#000';x.lineWidth=3;x.beginPath();x.moveTo(13,0);x.lineTo(-7,10);x.lineTo(-7,-10);x.closePath();x.stroke();x.fill();x.restore()}else diamond(x,a,b,13)}
 arrow(x,S_/2,S_/2,S.yaw,13);
 x.font='800 17px Rubik,sans-serif';x.textAlign='center';x.fillStyle='#fff9';x.fillText('С',S_/2,15)}

let tab=0,mapBack='play';
function openMap(back='play'){if(!S.open)return;audio();mapBack=back;tab=0;view=null;setMode('owmap');bigm.hidden=false;drawBig();drawList()}
function closeMap(){bigm.hidden=true;if(mapBack==='pause')setMode('pause');else{S.mode='shop';setMode('play')}}
let zoom=false,view=null;
function drawBig(){const cv=$('owbig'),W_=mapImg.width,H_=mapImg.height;cv.width=W_;cv.height=H_;const x=cv.getContext('2d');
 // view — какой кусок карты (в метрах) сейчас на холсте
 const s=zoom?2.6:1,fw=(BOUNDS.x+PAD)*2,fh=BOUNDS.z1-BOUNDS.z0+PAD*2,vw=fw/s,vh=fh/s,c=view||{x:wx(pos.x,pos.z),z:wz(pos.x,pos.z)},mid=MZ()+fh/2,cx=zoom?clamp(c.x,MX()+vw/2,-MX()-vw/2):0,cz=zoom?clamp(c.z,MZ()+vh/2,MZ()+fh-vh/2):mid;view={x:cx,z:cz,x0:cx-vw/2,z0:cz-vh/2,w:vw,h:vh};
 const P=(a,b)=>[(wx(a,b)-view.x0)*MS*s,(wz(a,b)-view.z0)*MS*s];x.drawImage(mapImg,(view.x0-MX())*MS,(view.z0-MZ())*MS,vw*MS,vh*MS,0,0,W_,H_);
 x.textAlign='center';x.textBaseline='middle';x.lineWidth=4;x.strokeStyle='#000c';
 for(const d of D){const open=unlocked(d),words=d.n.split(' '),wd=(d.x1-d.x0)*MS*s-4,fs=zoom?22:17,lines=words.length>1?[words.slice(0,-1).join(' '),words.at(-1)]:words;if(!open)lines.push('(закрыто)');
  lines.forEach((t,j)=>{x.font=`800 ${fs}px Rubik,sans-serif`;const m=x.measureText(t).width;if(m>wd)x.font=`800 ${fs*wd/m|0}px Rubik,sans-serif`;const[a,b]=P(d.cx,d.z0+5);x.strokeText(t,a,b+j*fs);x.fillStyle=open?'#fff':'#a89890';x.fillText(t,a,b+j*fs)})}
 overlay(x,P,zoom?2:1.6);
 if(zoom){x.font='800 17px Rubik,sans-serif';x.lineWidth=3;x.strokeStyle='#000c';for(const id in NPC)if(npcOpen(id)){const[a,b]=P(...npcPos(id));x.strokeText(NPC[id].n,a,b+24);x.fillStyle='#ffe9c0';x.fillText(NPC[id].n,a,b+24)}}
 const g=goalTarget();if(g){const[a,b]=P(...g.p),[u,v]=P(pos.x,pos.z),col=g.main?'#ff4a5a':'#ffd21f';x.strokeStyle=col;x.setLineDash([9,8]);x.lineWidth=3;x.beginPath();x.moveTo(u,v);x.lineTo(a,b);x.stroke();x.setLineDash([]);diamond(x,a,b,17,col)}
 const[a,b]=P(pos.x,pos.z);arrow(x,a,b,S.yaw,19)}
function objective(q){const s=stage(q);if(!s)return`Вернитесь — ${NPC[turnIn(q)].n}`;const p=qs(q.id);return s.txt+(s.t==='kill'?` — ${p.n} из ${s.n}`:s.t==='fetch'&&s.at.length>1?` — ${p.got.length} из ${s.at.length}`:'')}
function drawList(){const t=bigm.querySelector('.ow-t'),list=$('owlist'),o=data(),got=camps(),fires=campPos.filter(c=>got[c.id]);
 const done=Object.values(Q).filter(q=>qs(q.id)?.done),av=Object.values(Q).filter(avail);
 t.replaceChildren(...[`В работе ${active().length}`,`Новые ${av.length}`,`Готово ${done.length}`,`Костры ${fires.length}`].map((n,i)=>{const b=document.createElement('button');b.textContent=n;if(i===tab)b.className='on';b.onclick=()=>{tab=i;drawList()};return b}));
 list.replaceChildren();const row=(title,text,sel,f)=>{const b=E('button','',null,list);E('b','',null,b).textContent=title;E('span','',null,b).textContent=text;if(sel)b.className='sel';b.onclick=()=>{SFX.click();f?.()}};
 if(tab===0){const m=X.main?.();if(m)row('★ '+m.t,m.d,(o.track==='main'||!o.track)&&!o.way,()=>{o.track='main';delete o.way;save();drawBig();drawList()});
  for(const q of active())row(q.t,`${NPC[q.npc].n}: ${objective(q)}`,o.track===q.id&&!o.way,()=>{o.track=q.id;delete o.way;save();drawBig();drawList()});if(!active().length&&!m)E('p','',null,list).textContent='Заданий пока нет. Найдите на карте жёлтый «!».'}
 if(tab===1){for(const q of av)row(q.t,`${NPC[q.npc].n}, ${distAt(...NPC[q.npc].at).n}. Награда: ${rwText(q.rw)||'по выбору'}`,false,()=>{o.way=[...npcPos(q.npc)];save();drawBig()});if(!av.length)E('p','',null,list).textContent='Новых поручений нет — сначала выполните взятые.'}
 if(tab===3){for(const c of fires)row(c.n,`Перейти к костру · ${Math.round(Math.hypot(c.x-pos.x,c.z-pos.z))} м`,false,()=>{if(travel(c.id)){mapBack='play';closeMap()}});E('p','',null,list).textContent='Новые костры открываются, когда вы подходите к ним. Там ждут торговец и мотоцикл.'}
 if(tab===2){for(const q of done)row(q.t,NPC[q.npc].n+(qs(q.id).choice?` · выбор: ${NPC[qs(q.id).choice].n}`:''),false);if(!done.length)E('p','',null,list).textContent='Пока ничего.'}}
$('owx').onclick=()=>{SFX.click();closeMap()};
$('owzoom').onclick=()=>{SFX.click();zoom=!zoom;view=null;$('owzoom').textContent=zoom?'Весь город':'Крупнее';drawBig()};
// касание — метка или выбор цели, движение пальцем — сдвиг крупной карты
let drag=null;
$('owbig').addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,vx:view.x,vz:view.z,m:0};try{$('owbig').setPointerCapture(e.pointerId)}catch{}});
$('owbig').addEventListener('pointermove',e=>{if(!drag)return;const r=$('owbig').getBoundingClientRect(),dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.m=Math.max(drag.m,Math.hypot(dx,dy));if(zoom&&drag.m>8){view.x=drag.vx-dx/r.width*view.w;view.z=drag.vz-dy/r.height*view.h;drawBig()}});
$('owbig').addEventListener('pointerup',e=>{const d=drag;drag=null;if(!d||d.m>8)return;const r=$('owbig').getBoundingClientRect(),[x,z]=unwarp(view.x0+(e.clientX-r.left)/r.width*view.w,view.z0+(e.clientY-r.top)/r.height*view.h),o=data(),near=zoom?5:10;
 const c=campPos.find(c=>camps()[c.id]&&Math.hypot(c.x-x,c.z-z)<near);if(c){tab=3;drawList();say(`${c.n}: выберите в списке, чтобы перейти`,1600);return}
 const q=active().find(q=>{const was=o.track,way=o.way;delete o.way;o.track=q.id;const g=goalTarget();o.track=was;if(way)o.way=way;return g&&Math.hypot(g.p[0]-x,g.p[1]-z)<near});
 const m=X.goal?.();if(m&&Math.hypot(m.p[0]-x,m.p[1]-z)<near){o.track='main';delete o.way}else if(q){o.track=q.id;delete o.way;say(q.t,1200)}else o.way=[x,z];save();SFX.click();drawBig();drawList()});
mini.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(S.mode==='play')openMap('play')});

// ================= НАВИГАЦИЯ =================
const navBuild=NAV.build,navFlow=NAV.flow;
NAV.build=function(){if(!S.open)return navBuild.call(this);this.x0=-L.x-1;this.z0=L.z0-1;const w=this.w=Math.ceil(L.x*2+3),h=this.h=Math.ceil(L.z1-L.z0+3),n=w*h;this.wall=new Uint8Array(n);this.f=new Int16Array(n);if(this.q.length<n)this.q=new Int32Array(n);
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){const x=this.x0+i+.5,z=this.z0+j+.5;if(Math.abs(x)>L.x+.3||z<L.z0-.3||z>L.z1+.3)this.wall[j*w+i]=1}
 for(const o of SOL){if(o.on===false||o.barrel||!(o.top>.9))continue;const ex=(o.hx||o.r)+.42,ez=(o.hz||o.r)+.42;for(let j=Math.max(0,Math.floor(o.z-ez-this.z0-.5));j<h&&this.z0+j+.5<o.z+ez;j++)for(let i=Math.max(0,Math.floor(o.x-ex-this.x0-.5));i<w&&this.x0+i+.5<o.x+ex;i++){const x=this.x0+i+.5,z=this.z0+j+.5;if(o.hx?Math.abs(x-o.x)<ex&&Math.abs(z-o.z)<ez:Math.hypot(x-o.x,z-o.z)<o.r+.42)this.wall[j*w+i]=1}}};
NAV.flow=function(x,z,f=this.f){if(!S.open)return navFlow.call(this,x,z,f);f.fill(32000);const q=this.q,w=this.w,n=f.length;let a=0,b=0,s=this.id(x,z);f[s]=0;q[b++]=s;while(a<b){const c=q[a++],v=f[c]+1;if(v>(S.navMax||90))continue;for(const d of[1,-1,w,-w]){const t=c+d;if(t>=0&&t<n&&!this.wall[t]&&f[t]>v){f[t]=v;q[b++]=t}}}return f};

// ================= КОСТРЫ, ПЕРЕХОДЫ, МОТОЦИКЛ =================
const CAMPS=D.map(d=>({id:d.id,n:d.n,at:d.id==='hub'?[-6,16]:[d.cx+(d.c<2?14:-14),d.cz+(d.r<2?15:-15)]}));
const camps=()=>data().camps||(data().camps={hub:1});
let campPos=[];
const campNear=(x,z,r)=>campPos.find(c=>Math.hypot(c.x-x,c.z-z)<r);
function campTick(){const got=camps();for(const c of campPos){if(got[c.id]||Math.hypot(c.x-pos.x,c.z-pos.z)>9||!unlocked(DIST[c.id]))continue;got[c.id]=1;say(`Костёр открыт: ${c.n}`,2200);SFX.pick();save()}
 // торговец и мотоцикл ждут у ближайшего открытого костра
 const c=campNear(pos.x,pos.z,34);if(c&&got[c.id]){data().camp=c.id;if(S.ow.camp!==c.id){S.ow.camp=c.id;const[x,z]=c.id==='hub'?[HUB[0]+2.5,HUB[1]-2]:spot(c.x+2.6,c.z,1.1);trader.position.set(x,0,z);if(!S.ride){const[u,v]=spot(c.x-2.6,c.z+1.4,.6);moto.position.set(u,0,v);moto.visible=true}}}}
function travel(id){const c=campPos.find(c=>c.id===id);if(!c||!camps()[id])return false;window.LOADING?.show('Переход к костру');
 if(def?.on||foes.some(e=>(e.k.big||e.owBoss)&&e.m.g.position.distanceTo(pos)<22)){say('Сейчас не уйти — идёт бой',1800);return false}
 for(const e of[...foes]){foes.splice(foes.indexOf(e),1);scene.remove(e.m.g)}for(const k in boss)delete boss[k];S.bossDom=0;S.bossE=null;S.ride=false;
 const[x,z]=spot(c.x,c.z+2.2,.5);pos.set(x,0,z);vel.set(0,0,0);S.air=0;S.cy=undefined;S.cp=[x,z];data().camp=id;S.ow.camp=null;S.ow.d=null;
 if(esc?.on){const[u,v]=spot(x+1.4,z+1.4,.4);esc.a.g.position.set(u,0,v)}
 campTick();NAV.flow(x,z);S.navT=0;S.t=Math.max(S.t,3);fade();SFX.jump();save();return true}
function fade(){const e=$('black');e.style.transition='none';e.style.opacity=1;e.offsetWidth;e.style.transition='opacity .7s';e.style.opacity=0}
const ridePrev=rideTick;rideTick=function(dt){if(!S.open)return ridePrev(dt);if(!S.ride)return;moto.position.copy(pos);moto.rotation.y=S.face;
 const v=Math.hypot(vel.x,vel.z);if(v>4)for(const e of[...foes])if(!e.k.big&&!e.k.fixed&&!e.owBoss&&e.m.g.position.distanceTo(pos)<1.5){S.inv=Math.max(S.inv,.3);damage(e,90,{dir:new V3(vel.x/v,0,vel.z/v)});S.shake=.3}};

// ================= ЗАПУСК =================
function start(at){audio();SFX.jump();if(Cine.on){Cine.done=null;Cine.stop()}
 clearAll();Cine.clearProps();clearBlood();st=STAT();S.surv=true;S.open=true;S.ch=0;S.step=0;S.wave=0;S.has2=true;S.fails=Math.min(S.fails||0,2);S.ride=false;S.waved=S.mini=true;S.chT=0;S.ow={d:null,thT:1,th:'hub',from:'hub',spawnT:3,escT:0};
 buildWorld();NAV.build();applyTheme('ow_hub');rain.visible=false;
 document.body.classList.add('owmode');hero.g.visible=true;const home=typeof at==='string'?at:data().camp,hc=campPos.find(c=>c.id===home&&c.id!=='hub'&&camps()[c.id]);place0(hc?spot(hc.x,hc.z+2.2,.5):SPAWN);S.hp=st.max;S.cp=[pos.x,pos.z];
 trader.position.set(HUB[0]+2.5,0,HUB[1]-2);trader.visible=true;moto.position.set(7,0,14);moto.rotation.y=HP_;moto.visible=true;
 for(const id in NPC){const p=person(id,NPC[id]);p.gone=!npcOpen(id);const[x,z]=spot(NPC[id].at[0],NPC[id].at[1],.6);p.g.position.set(x,0,z);p.g.rotation.y=Math.atan2(HUB[0]-x,HUB[1]+6-z);p.g.visible=!p.gone}
 drawStatic();placeCaches();syncQuests();campTick();NAV.flow(pos.x,pos.z);
 if(!meta.own.pistol)meta.own.pistol=1;if(!(meta.res.pistol>0)&&!(meta.mag.pistol>0)){meta.mag.pistol=8;meta.res.pistol=16}else if((meta.res.pistol||0)+(meta.mag.pistol||0)<8)meta.res.pistol=16;
 chatQ.length=0;chatT=0;$('chat').hidden=true;resize();setMode('play');Music.play('tense');say('Открытый мир',2000);
 const o=data();if(!o.intro&&!hc){o.intro=1;chat([['H','Город большой. Если кто-то ещё жив — они наверху, на карте их не пропустить.'],['V','Жёлтый знак — человек с просьбой. Нажмите на мини-карту, чтобы открыть всю.']])}save();X.started?.();
 // шейдеры готовим сразу, под экраном загрузки, чтобы не было рывков в пути
 renderer.compile(scene,camera)}
openBtn.onclick=()=>start();
// заранее построить город под заставкой: модели, фактуры и карта готовы до первого выхода
OPENW.warm=()=>{const was=S.open;S.open=true;try{buildWorld();NAV.build();applyTheme('ow_hub');drawStatic();for(const id in NPC){const p=person(id,NPC[id]);p.g.visible=true}renderer.compile(scene,camera)}finally{for(const id in NPC)if(actors[id])actors[id].g.visible=false;S.open=was}};
function cleanup(){S.open=false;S.ow=null;document.body.classList.remove('owmode');for(const id in actors)actors[id].g.visible=false;for(const id in icons)icons[id].visible=false;
 for(const m of marks)removeObj(m.g);marks=[];for(const c of caches)removeObj(c.g);caches=[];if(def)removeObj(def.g);def=null;esc=null;boss={};groups=[];goal=null;dlg.hidden=bigm.hidden=true;
 for(const d of Object.values(nameTags))d.style.display='none';
 document.querySelector('#over h2').textContent='История не окончена';$('again').textContent='Попробовать снова';$('o-redo').textContent='С контрольной точки'}
const clearPrev=resetCombat;resetCombat=function(){if(S.open)cleanup();clearPrev()};
const retryPrev=retry;retry=function(){if(S.open)return start(data().camp);retryPrev()};
$('again').onclick=()=>retry();
const endPrev=end;end=function(why){endPrev(why);if(!S.open||S.mode!=='over')return;document.querySelector('#over h2').textContent='Вы погибли';$('again').textContent='Очнуться у костра';S.ride=false;
 $('res').textContent=$('res').textContent.replace(/ Волна \d+\./,'')+' Задания и находки сохранены.';delete data().way;save()};
const modePrev=setMode;setMode=function(m){modePrev(m);if(m!=='owmap')bigm.hidden=true;if(m!=='owdlg')dlg.hidden=true;if(S.open){if(m==='pause')$('o-redo').textContent='Вернуться к костру';if(m==='menu')cleanup()}};
const mapClick=$('o-map').onclick;$('o-map').onclick=()=>{if(S.open)openMap('pause');else mapClick()};
addEventListener('keydown',e=>{if(!S.open)return;if(e.code==='KeyM'){if(S.mode==='play')openMap('play');else if(S.mode==='owmap')closeMap()}else if(e.code==='Escape'){if(S.mode==='owmap')closeMap();else if(S.mode==='owdlg')leave()}});

// тема мира вместо «дома» после территорий
const themePrev=applyTheme;applyTheme=function(n,to,k){if(S.open&&n==='home'){n='ow_'+(S.ow?.th||'hub');to=undefined;k=0}themePrev(n,to,k)};
const goalPrev=goalPos;goalPos=function(){if(!S.open)return goalPrev();return goal?goal.p:null};
const trackGoal=()=>{goal=goalTarget();goalMark.visible=!!goal&&Math.hypot(goal.p[0]-pos.x,goal.p[1]-pos.z)>11;if(goal)goalMark.position.set(goal.p[0],7,goal.p[1]);
 if(goal?.way&&Math.hypot(goal.p[0]-pos.x,goal.p[1]-pos.z)<4){delete data().way;save()}};

// кнопка действия
const actPrev=actionTick;actionTick=function(){if(!S.open)return actPrev();let t='';S.ow.near=null;let bd=2.7;
 for(const id in NPC){const a=actors[id];if(esc?.a===a)continue;const d=a.g.position.distanceTo(pos);if(d<bd){bd=d;S.ow.near=id}}
 if(S.ow.near)t='Поговорить';if(trader.position.distanceTo(pos)<Math.min(3,bd))t='Торговать';
 if(!t){const m=X.action?.();if(m)t=m;else if(S.ride)t='Слезть';else if(moto.visible&&moto.position.distanceTo(pos)<2.4)t='Сесть на мотоцикл'}
 $('talk').hidden=!t;txt('talk',t)};
const doPrev=doAction;doAction=function(){if(S.open){const t=$('talk').textContent;if(t==='Поговорить'&&S.ow.near)return talk(S.ow.near);if(X.doAction?.(t))return}doPrev()};

// убийства для заданий и боссов
const dmgPrev=damage;damage=function(e,d,o={}){const was=e.hp;dmgPrev(e,d,o);if(!S.open||!(was>0)||e.hp>0)return;
 const od=data();if(e.owBoss){const k=e.owBoss;od.boss[k]=1;delete boss[k];S.bossDom=0;S.bossE=null;applyTheme('home');
  say(`${BOSSES[k].n} повержен · +150 монет`,2600);coins(150);const bq=active().find(q=>{const s=stage(q);return s?.t==='boss'&&s.k===k});if(bq)advance(bq);else save();return}
 if(e.k.fixed)return;const dn=distAt(e.m.g.position.x,e.m.g.position.z).id;X.kill?.(dn);
 for(const q of active()){const s=stage(q);if(s?.t==='kill'&&s.d===dn){const p=qs(q.id);p.n++;if(p.n>=s.n)advance(q);else{if(p.n%2===0||s.n-p.n<3)say(`${s.txt}: ${p.n} из ${s.n}`,900);save()}}}};

// где появиться заражённому: за спиной, на достижимом месте
function spawnAt(cx,cz,min,max,behind){for(let i=0;i<30;i++){const an=behind&&i<15?S.yaw+Math.PI+rnd(1.6,-1.6):rnd(TAU),r=rnd(max,min),x=cx+Math.sin(an)*r,z=cz+Math.cos(an)*r;
  if(Math.abs(x)>L.x-1||z<L.z0+1||z>L.z1-1||Math.hypot(x-HUB[0],z-HUB[1])<SAFE+4||Math.hypot(x-pos.x,z-pos.z)<10||!free(x,z,.8)||!(NAV.f[NAV.id(x,z)]<70)||campNear(x,z,9)||window.OWROOMS?.inside(x,z))continue;return[x,z]}return null}
function spawnKind(k,at,lvl){S.wave=lvl*3-2;const e=spawn(k,at);S.wave=lvl;return e}
const pick=k=>{const o={};for(const i in k)if(KIND[i])o[i]=k[i];return pickKind(o)};

// убрать босса с улицы: вернётся, когда игрок снова подойдёт
function dropBoss(k){const e=boss[k];foes.splice(foes.indexOf(e),1);scene.remove(e.m.g);delete boss[k];if(S.bossE===e){S.bossDom=0;S.bossE=null;applyTheme('home')}Music.play('tense')}
function bossTickW(){const od=data(),dist=k=>Math.hypot(BOSSES[k].at[0]-pos.x,BOSSES[k].at[1]-pos.z);for(const k in BOSSES){const b=BOSSES[k],e=boss[k];
  if(e&&!foes.includes(e)){delete boss[k];continue}
  const d=dist(k);
  // пока держим оборону рядом, босс не вмешивается
  if(!e&&!od.boss[k]&&d<26&&openAt(b.at)&&!(def&&Math.hypot(def.x-b.at[0],def.z-b.at[1])<32)&&!X.quiet?.(b.at)){
   // одновременно на улице только один: тот, к кому игрок ближе
   const other=Object.keys(boss)[0];if(other){if(dist(other)<d+8)continue;dropBoss(other)}
   const[x,z]=spot(b.at[0],b.at[1],1.2),q=spawnKind(b.kind||k,[x,z],distAt(x,z).dg);q.owBoss=k;boss[k]=q;SFX.growl();S.shake=.5;Music.play('boss')}
  else if(e){const q=e.m.g.position,far=q.distanceTo(pos),away=Math.hypot(q.x-b.at[0],q.z-b.at[1]);
   // далеко от логова или от игрока — возвращается к себе
   if(d>48&&far>34||away>44){if(far<25)say(`${b.n} отстал и вернулся в логово`,1600);dropBoss(k)}}}}

function escortTick(dt){if(!esc)return;const q=Q[esc.q],s=stage(q),p=esc.a.g.position;let dx=pos.x-p.x,dz=pos.z-p.z,d=Math.hypot(dx,dz)||.01,v=0;
 if(!esc.on){if(d<3){esc.on=true;chat([['R',`${esc.name}: ${s.who==='liza'?'Пойдём. Только рядышком.':'Ну, повели. Нога ноет, но иду.'}`]])}esc.a.turn(Math.atan2(dx,dz))}
 else{if(d>30){const[x,z]=spot(pos.x+1.4,pos.z+1.4,.4);p.set(x,0,z)}else if(d>2.2){v=Math.min(5,(d-1.8)*2.6);let ux=dx/d,uz=dz/d;a.set(p.x,.8,p.z);b.set(ux,0,uz);if(ray(a,b,d).t<d-.5){const n=NAV.dir(p.x,p.z);if(n)[ux,uz]=n}p.x+=ux*v*dt;p.z+=uz*v*dt;collide(p,.3);esc.a.g.rotation.y=Math.atan2(ux,uz)}else esc.a.g.rotation.y=Math.atan2(dx,dz);
  let near=0;for(const e of foes)if(!e.sleep&&e.m.g.position.distanceTo(p)<1.4)near++;if(near){esc.hp-=near*6*dt;if((esc.warn-=dt)<0){esc.warn=5;chat([['R',`${esc.name}: Они рядом!`]]);SFX.snarl()}}else esc.hp=Math.min(100,esc.hp+4*dt);
  if(esc.hp<=0){say(`${esc.name}: нужна передышка. Начните сопровождение заново`,2600);chat([['R',`${esc.name}: Я не могу… вернись за мной.`]]);esc.a.g.visible=false;esc=null;syncQuests();return}
  if(Math.hypot(p.x-s.to[0],p.z-s.to[1])<6&&d<9){const who=s.who;esc.a.g.visible=false;esc=null;if(NPC[who]){const h=actors[who],[x,z]=spot(NPC[who].at[0],NPC[who].at[1],.6);h.g.position.set(x,0,z);h.g.visible=true}advance(q);return}}
 esc.a.v=v;}
function defendTick(dt){if(!def)return;const q=Q[def.q],s=stage(q),d=Math.hypot(pos.x-def.x,pos.z-def.z),inside=d<s.r;
 if(!def.on){if(!inside)return;def.on=true;S.ow.spawnT=.5;say(s.txt,1800);SFX.growl();Music.play('fight')}
 if(d>34){def.on=false;def.left=s.time;def.hp=100;say('Вы ушли слишком далеко — начните оборону заново',2400);Music.play('tense');return}
 let near=0;for(const e of foes){const p=e.m.g.position;if(Math.hypot(p.x-def.x,p.z-def.z)<3)near++}if(near){def.hp-=near*2.6*dt;if((def.warn-=dt)<0){def.warn=4;say('Бьют по цели!',900)}}
 if(inside)def.left-=dt;
 if(def.hp<=0){def.on=false;def.left=s.time;def.hp=100;say('Не удержали. Подойдите и начните снова',2400);Music.play('tense');return}
 if(def.left<=0){for(const e of[...foes])if(!e.k.big&&!e.owBoss&&e.m.g.position.distanceTo(pos)<16)damage(e,200);removeObj(def.g);def=null;Music.play('tense');advance(q)}}
function pickups(dt){for(const m of[...marks]){m.g.rotation.y+=dt*1.4;if(Math.hypot(m.x-pos.x,m.z-pos.z)<1.6){removeObj(m.g);marks.splice(marks.indexOf(m),1);const q=Q[m.q],s=stage(q),p=qs(m.q);p.got.push(m.i);SFX.pick();burst(a.set(m.x,.8,m.z),14,0xffe0a0,3,.07);if(p.got.length>=s.at.length)advance(q);else{say(`${s.txt}: ${p.got.length} из ${s.at.length}`,1400);save()}}}
 for(const c of[...caches])if(Math.hypot(c.x-pos.x,c.z-pos.z)<1.4){removeObj(c.g);caches.splice(caches.indexOf(c),1);data().cache[c.i]=Date.now();const r=Math.random();window.CRAFT?.find(3);SFX.pick();burst(a.set(c.x,.6,c.z),16,0xffd040,3,.07);
  say('Припасы: '+give(r<.4?{ammo:12}:r<.65?{coins:Math.round(rnd(70,30))}:r<.8?{gren:1}:r<.92?{ammo:8,coins:20}:{med:1}),1600);save()}}

// главный кадр открытого мира — вместо глав и волн
const stepPrev=stepTick;stepTick=function(dt){if(!S.open)return stepPrev(dt);const o=S.ow,dn=distAt(pos.x,pos.z);
 if(o.d!==dn){if(o.d&&S.t>2)say(dn.n+(dn.dg?` · опасность ${'●'.repeat(dn.dg)}`:' · тихо'),1800);o.d=dn;if(o.th!==dn.id){o.from=o.th;o.th=dn.id;o.thT=0}}
 if(o.thT<1&&!(S.bossDom>0)&&!(S.domain>0)&&!S.dom2&&!S.clash&&!(S.castT>0)){o.thT=Math.min(1,o.thT+dt*.7);if((o.tick=(o.tick||0)-dt)<0||o.thT>=1){o.tick=.14;themePrev('ow_'+o.from,'ow_'+o.th,o.thT)}}
 S.wave=dn.dg;
 campTick();X.tick?.(dt);if(!S.open||S.mode!=='play')return;
 trackGoal();escortTick(dt);if(!S.open)return;defendTick(dt);pickups(dt);
 // у костра спокойно
 if(!def?.on&&!S.horde)for(const e of[...foes])if(!e.k.big&&!e.k.fixed&&!e.owBoss&&!e.wanted&&!e.golden&&!window.MYSTERY?.state.q?.foes.includes(e)&&(Math.hypot(e.m.g.position.x-HUB[0],e.m.g.position.z-HUB[1])<SAFE||campNear(e.m.g.position.x,e.m.g.position.z,7))){burst(center(e,a),12,0x2a1a10,3,.14);foes.splice(foes.indexOf(e),1);scene.remove(e.m.g)}
 // заражённые района
 o.spawnT-=dt;const n=foes.filter(e=>!e.k.fixed&&!e.k.big&&!e.owBoss).length,fight=def?.on,bossNear=foes.some(e=>e.k.big||e.owBoss);
 const max=fight?4:bossNear?1:esc?.on?2:Math.min(3,dn.dg);
 if(o.spawnT<=0){o.spawnT=fight?2.2:9-dn.dg*.6;if(n<max&&foes.length<9){const at=fight?spawnAt(def.x,def.z,11,20,false):spawnAt(pos.x,pos.z,14,27,true);
   if(at){const z=distAt(...at),src=z.dg?z:DIST.depot;spawnKind(pick(src.k),at,Math.max(1,src.dg))}}S.wave=dn.dg}
 const q=goal?.q;let t=goal?.main?goal.txt:q?`${q.t}: ${objective(q)}`:goal?.way?'Идите к метке':goal?.free?'Найдите того, кому нужна помощь (!)':dn.n;
 if(def&&q&&def.q===q.id&&def.on)t=`${stage(q).txt} — ${Math.ceil(def.left)} с${Math.hypot(pos.x-def.x,pos.z-def.z)>stage(q).r?' · вернитесь в круг':''}`;
 txt('task',t)};

// значки, имена, мини-карта, отсечение дальнего
const v=new V3;
function tag(el,x,y,z,name,hp){v.set(x,y,z).project(camera);const on=S.mode==='play'&&v.z<1&&Math.abs(v.x)<1&&Math.abs(v.y)<1;el.style.display=on?'block':'none';if(!on)return;
 el.style.transform=`translate(${(v.x*.5+.5)*VW|0}px,${(.5-v.y*.5)*VH|0}px)`;if(el.firstChild.textContent!==name)el.firstChild.textContent=name;if(hp!==undefined)el.querySelector('u').style.width=Math.max(0,hp)+'%'}
function worldTick(dt){const c=camera.position,t=performance.now()/1000;
 for(const q of groups){if(q.always)continue;const dx=Math.max(q.x0-c.x,0,c.x-q.x1),dz=Math.max(q.z0-c.z,0,c.z-q.z1);q.g.visible=dx*dx+dz*dz<(q.far||52)**2}
 for(const b of barrels)b.g.visible=b.on&&Math.abs(b.x-c.x)<55&&Math.abs(b.z-c.z)<55;
 for(const x of caches)x.g.visible=Math.abs(x.x-c.x)<45&&Math.abs(x.z-c.z)<45;
 trader.visible=Math.hypot(trader.position.x-c.x,trader.position.z-c.z)<45;
 camera.updateMatrixWorld();
 for(const id in actors){const a_=actors[id],p=a_.g.position,d=Math.hypot(p.x-pos.x,p.z-pos.z),mine=esc?.a===a_,n=NPC[id];
  if(id!=='pasha'){a_.g.visible=d<34&&!a_.gone;const icon_=icons[id],m=!a_.gone&&(a_.g.visible||d<60)?markOf(id):'';icon_.visible=!!m&&!mine;if(icon_.visible){icon_.material=ICON[m];icon_.position.set(p.x,p.y+(n.s?1.6:2.45)+Math.sin(t*3+d)*.07,p.z);icon_.scale.setScalar(clamp(d/22,.6,1.35))}}
  if(a_.g.visible&&d<30){if(!mine){a_.v=0;if(d<5&&S.mode==='play')a_.turn(Math.atan2(pos.x-p.x,pos.z-p.z))}a_.update(dt)}
  if(n){if(d<13&&!mine&&a_.g.visible&&(!n.room||Math.abs(p.y-pos.y)<1.5))tag(nameTags[id],p.x,p.y+(n.s?1.3:2.05),p.z,n.n);else nameTags[id].style.display='none'}}
 if(esc&&esc.a.g.visible)tag(nameTags._esc,esc.a.g.position.x,esc.a.gait<1?1.45:2.2,esc.a.g.position.z,esc.name,esc.hp);else nameTags._esc.style.display='none';
 if(def&&def.on)tag(nameTags._def,def.x,2.9,def.z,'Цель',def.hp);else nameTags._def.style.display='none';
 if(S.mode==='play'&&(miniT-=dt)<0){miniT=.25;drawMini();const d=distAt(pos.x,pos.z),g=goal?` · ${Math.round(Math.hypot(goal.p[0]-pos.x,goal.p[1]-pos.z))} м`:'';const s=d.n+g.replace(' · ','\n');if(distEl.textContent!==s)distEl.textContent=s}
 if(S.mode!=='play')for(const d of Object.values(nameTags))d.style.display='none'}
const fxPrev=fxTick;fxTick=function(dt){fxPrev(dt);if(S.open)worldTick(Math.min(.05,dt))};

// в разговоре камера смотрит на собеседника
const camPrev=cam;cam=function(dt){camPrev(dt);if(S.mode!=='owdlg'||!dlgNpc)return;const a_=actors[dlgNpc],p=a_.g.position;let ux=pos.x-p.x,uz=pos.z-p.z;const l=Math.hypot(ux,uz)||1;ux/=l;uz/=l;
 const h=NPC[dlgNpc].s?.95:1.6,tall=innerWidth<innerHeight,r=tall?2.9:2.3;a.set(p.x,p.y+h,p.z);b.set(ux-uz*.55,0,uz+ux*.55).normalize();const rr=Math.max(1.1,Math.min(r,ray(a,b,r+.3).t-.3));
 camera.position.set(p.x+b.x*rr,p.y+h+.15,p.z+b.z*rr);camera.lookAt(p.x,p.y+h-(tall?.7:.55),p.z);hero.g.visible=false};
const modePrev2=setMode;setMode=function(m){modePrev2(m);if(S.open&&m!=='owdlg')hero.g.visible=true};

Object.assign(OPENW,{start,sign,lampL,npcPos,travel,camps,campPos:()=>campPos,unlocked,DIST,distAt,openAt,leave,arrow,diamond,dot,icon,spawnKind,openMap,closeMap,talk,accept,advance,finishQ,Q,NPC,D,BOSSES,CACHE,data,spot,syncQuests,actors,goal:()=>goal,objective,stage,active,avail,boss:()=>boss,groups:()=>groups,esc:()=>esc,def:()=>def,marks:()=>marks});
})();
