import type { LessonTutorPack } from '../types'

// ============================================================
// 语脉 5.0 · 导师级「没懂就讲透」深度辅导与转向微训练库
// 覆盖全部 16 课（m0 ~ m15），绝不默认你已经懂了：
// 任何地方卡壳，点「这里没懂」→ 选具体卡点 → 大白话类比 + 因果拆解 + 音频对比 + 零门槛转向微练
// ============================================================

export const LESSON_TUTOR_PACKS: Record<string, LessonTutorPack> = {
  'm0-grand-axioms': {
    lessonId: 'm0-grand-axioms',
    introPrompt: '总纲概念跨度大，第一次觉得抽象太正常了。选你最卡住的那一点，我们换大白话拆透：',
    branches: [
      {
        id: 'm0-b1',
        symptom: '「四大总律」听起来太抽象，还是没感觉怎么用？',
        plainAnalogy: '把语言想象成手机的「省电模式 + 模块化零件」：英语不是老天随便发明的，它像一个极度怕麻烦的工程师设计的系统——省力（声学经济律）、复用零件（词素裂变律）、先说重点（形合建筑律）、一尺多用（距离隐喻律）。',
        extraExample: '举个最直观的日常例子：你看单词 "comfortable"（舒服的），书面上 11 个字母，但母语口语因为「声学经济律（省力）」只念 3 拍 /ˈkʌmf.tə.bəl/（直接点 comfortable 听原声），把中间非重读元音全省力弱化了！再看 "record"（记录），因为「词素裂变律」= re-(回)+cord(心) → 记回到心里！每条怪现象背后都有具体物理/画面原因。',
        labId: 'voicing-mouth',
        stepByStep: [
          '不需要你现在背住 4 条总律！你只需记住一件事：以后每遇到英语的「怪现象」，背后都不是乱规定的，都有物理或心理原因。',
          '比如：为什么英语单词里常常有不发音的字母？不是为了坑你，是「省力律」——几百年前嘴懒省掉了。',
          '为什么英文总是先把「谁干了啥」放最前面？因为「建筑律」——先立主梁，再挂装饰。',
        ],
        audioContrasts: [
          { label: '感受重音夺能：banana /bəˈnæn.ə/', speak: 'banana', tip: '第 2 音节重读最响亮，首尾两个 a 均放松弱化为 /ə/' },
        ],
        miniDrill: [
          {
            prompt: '热身题：英语长词里很多不重读的元音听起来都很含糊（/ə/），这背后是哪条人性本能？',
            speak: 'moment, banana',
            options: [
              { text: '嘴巴为了省力，把能量全集中到重读音节上，其余放松带过', explain: '对了！这就叫声学经济律，一点都不神秘，就是说话怕累的物理本能。', correct: true },
              { text: '字典编纂者故意把读音搞复杂', explain: '语言都是普通人说出来的，省力才是一切语音演变的终极推手。', correct: false },
            ],
          },
        ],
      },
      {
        id: 'm0-b2',
        symptom: '「距离隐喻律」没太懂：过去式怎么就能表达礼貌和虚拟？',
        plainAnalogy: '想象你向陌生人借伞：直接冲到面前说「把伞给我！」（零距离，很冲）；往后退半步微微欠身说「请问方便借我一下吗？」（拉开物理距离 = 礼貌！）。英语把这种「后退一步」写进了动词里。',
        extraExample: '对比三句话，体会同一把尺子：\n① 时间远了：I live here（现在住）→ 退一格 I lived there（以前住过）。\n② 礼貌退一步：Will you help me?（直接）→ 退一格 Would you help me?（温和客气）。\n③ 现实退一步：I am a bird（现实）→ 退一格 If I were a bird（假如我是鸟）。',
        labId: 'tense-distance',
        stepByStep: [
          '动词原形（can / will / am）代表「贴在眼前、此时此刻的现实」。',
          '动词退一格变成过去式形态（could / would / were），核心信号不是「昨天」，而是「离眼前现实退开了一步」。',
          '用在时间上 → 离现在退一步 = 过去发生的事；用在人际上 → 退半步 = 客气礼貌（Could you...?）；用在假设上 → 离事实退一步 = 虚拟（If I were you）。',
        ],
        audioContrasts: [
          { label: '零距离直接问：Can you help me?', speak: 'Can you help me?', tip: '熟人之间很直接' },
          { label: '退半步更礼貌：Could you help me?', speak: 'Could you help me?', tip: '不是问昨天，是用过去式形态拉开礼貌距离' },
        ],
        miniDrill: [
          {
            prompt: '转向练习：你现在想很客气地请一位教授推荐两本书，为什么用 "Could you recommend...?" 而不是 "Can you...?"？',
            speak: 'Could you recommend two books?',
            options: [
              { text: '用 could 往后退半步拉开心理距离，听起来温和有余地', explain: '彻底通透了！你看，根本不用死背「could 比 can 客气」，你已经懂了背后的心理物理！', correct: true },
              { text: '因为你在问教授昨天能不能推荐', explain: '这里的 could 表达的是当下这一秒的礼貌距离，不是过去时间。', correct: false },
            ],
          },
        ],
      },
    ],
  },

  'm1-sound-physics': {
    lessonId: 'm1-sound-physics',
    introPrompt: '零基础起步最容易卡在「声音和字母的对应」，选你卡住的具体地方，马上带你拆透：',
    branches: [
      {
        id: 'm1-b1',
        symptom: '还是分不清「字母名」和「字母音」到底差在哪里？',
        plainAnalogy: '就像一把吉他上的 6 根弦：每根弦有它的编号名称（1 弦、2 弦、3 弦），但拨动它时发出的是实际乐音。拼读单词用的是字母在词里发出的实际声音（字母音），而不是背字母表时的名称（字母名）。不会读的词直接点英文即可听原声！',
        extraExample: '对比点听下面几个词：dog 是 /d/ + /ɑː/ + /ɡ/ 三个短音滑成；bed 是 /b/ + /e/ + /d/ 滑成；sit 是 /s/ + /ɪ/ + /t/ 滑成。页面上所有带虚线下划线的英文词都可以直接点一下听标准读音！',
        labId: 'voicing-mouth',
        stepByStep: [
          '背字母表 ABC 时念的是「字母名」：C 的字母名是 /siː/，A 是 /eɪ/，T 是 /tiː/。',
          '但如果直接把三个字母名 /siː/-/eɪ/-/tiː/ 连起来念，完全读不出 cat /kæt/！',
          '字母进入单词拼读时，一律改用短促干脆的「拼读音（字母音）」：c 发清爆破 /k/，a 发大口短元音 /æ/，t 发舌尖清爆破 /t/ → 顺滑连起来就是 cat /kæt/！',
        ],
        audioContrasts: [
          { label: '按拼读音滑读：cat (/k/·/æ/·/t/)', speak: 'cat', tip: '开头 c 发舌根清爆破 /k/，不读字母名 /siː/' },
          { label: '按拼读音滑读：map (/m/·/æ/·/p/)', speak: 'map', tip: '开头 m 双唇闭合发鼻音 /m/，不读字母名 /em/' },
        ],
        miniDrill: [
          {
            prompt: '转向热身 1：拼读单词 "sun" 时，开头的字母 s 应该发它的字母名 /es/，还是发清擦音 /s/？（可点 sun 听原声）',
            speak: 'sun',
            options: [
              { text: '发清擦音 /s/（齿缝送气），再顺滑连上 /ʌ/ + /n/ → sun /sʌn/', explain: '完全正确！拼读任何单词，永远忘掉字母名，直接把各个音素滑连起来。', correct: true },
              { text: '逐个念出三个字母名 /es/-/juː/-/en/', explain: '字母名只用于口头拼写字母（如报姓名拼写），不能用来拼读单词发音。', correct: false },
            ],
          },
          {
            prompt: '转向热身 2：单词 "mat"（垫子）由哪 3 个音素顺滑拼成？（点 mat 可直接听读音）',
            speak: 'mat',
            options: [
              { text: '双唇鼻音 /m/ → 大口短元音 /æ/ → 舌尖清爆破 /t/（/mæt/）', explain: '漂亮！你已经掌握用纯音素直接滑读单词的核心动作了！', correct: true },
              { text: '按三个字母名 /em/ → /eɪ/ → /tiː/ 连念', explain: '那是字母表名称，无法拼出 /mæt/。', correct: false },
            ],
          },
        ],
      },
      {
        id: 'm1-b2',
        symptom: '摸喉结还是感觉不出「清辅音」和「浊辅音」的区别？',
        plainAnalogy: '把两只手掌轻轻捂住自己的双耳！发清擦音 /s/（如 sip 开头）时，耳朵里只有纯气流摩擦声；口型丝毫不动、开启声带发浊擦音 /z/（如 zip 开头），颅骨立刻把声带共鸣传进耳朵里！',
        extraExample: '现在切到「2 动手实验」里的口腔实验室，反复点听 fan(/f/) ↔ van(/v/) 和 think(/θ/) ↔ this(/ð/)，对照口腔接触图练 1 分钟，比看十页文字更直观！',
        labId: 'voicing-mouth',
        stepByStep: [
          '为什么捂住双耳最清楚？因为声带震动会通过骨骼直接传导到内耳，震与不震一秒分清。',
          '清辅音（/p, t, k, f, s, θ/）= 只送气流，声带静止；浊辅音（/b, d, ɡ, v, z, ð/）= 完全相同的唇舌位置，开启声带震动。',
          '这组配对还会直接贯通后面的语法词尾读音：清辅音后加 -s 读清音 /s/（books），浊辅音后加 -s 读浊音 /z/（dogs）。',
        ],
        audioContrasts: [
          { label: '清 vs 浊对比：sip (/s/) vs zip (/z/)', speak: 'sip, zip', tip: '唇齿不动，只差声带是否开启震动' },
          { label: '清 vs 浊对比：fan (/f/) vs van (/v/)', speak: 'fan, van', tip: '上齿均轻触下唇，van 开启声带震动' },
        ],
        miniDrill: [
          {
            prompt: '物理实测：点听并跟读 "fan" 和 "van"，哪一个词的开头辅音需要开启声带震动？',
            speak: 'fan, van',
            options: [
              { text: 'van 的 /v/（浊唇齿擦音：上齿轻触下唇 + 声带震动）', explain: '到位！掌握上齿触下唇+声带震动，就彻底分清了 van 与 wan 的区别。', correct: true },
              { text: 'fan 的 /f/ 需要声带震动', explain: '/f/ 是清辅音，只有上齿与下唇之间的气流声，声带不震动。', correct: false },
            ],
          },
        ],
      },
    ],
  },

  'm2-open-closed-magic-e': {
    lessonId: 'm2-open-closed-magic-e',
    introPrompt: '开闭音节和哑音 e 是见词能读最核心的开关。选你没绕明白的点，我们拆成最直观的画面：',
    branches: [
      {
        id: 'm2-b1',
        symptom: '什么是「开音节」和「闭音节」？术语看着就晕！',
        plainAnalogy: '忘掉「开音节/闭音节」这六个学术字！只看元音字母（a/e/i/o/u）身后有没有挡着一堵「辅音墙」：身后有墙挡着（cap）→ 声音撞墙憋短了；身后没墙或有尾 e 帮忙推开门（cape）→ 声音彻底放飞，喊出字母本名！',
        extraExample: '再看 3 组超清晰对照：\n· mad（生气，被 d 关门 → 短 /æ/）→ made（制造，尾 e 开门 → A 本名 /eɪ/）\n· tap（轻敲 → 短 /æ/）→ tape（磁带 → A 本名 /eɪ/）\n· tub（浴盆 → 短 /ʌ/）→ tube（管子 → U 本名 /juː/）\n切到「2. 动手实验」亲手推拉门把手听一听，立刻彻底明白！',
        labId: 'magic-e-door',
        stepByStep: [
          '第 1 步：只盯住单词中间的元音字母（a, e, i, o, u）。',
          '第 2 步：看它后面有没有被辅音堵死结尾。像 cap、hop、bit，末尾是辅音 p/t 堵死 → 元音受委屈发短音（/æ/, /ɑː/, /ɪ/）。',
          '第 3 步：一旦末尾加上安静的 e（cape, hope, bite），这个 e 像一把钥匙，从外面帮元音推开了门——元音立刻扬眉吐气，念出 ABC 歌里的字母本名（A=/eɪ/, O=/oʊ/, I=/aɪ/）！',
        ],
        audioContrasts: [
          { label: '关门 vs 开门：cap → cape', speak: 'cap, cape', tip: 'a 从短 /æ/ 变成字母名 A /eɪ/' },
          { label: '关门 vs 开门：hop → hope', speak: 'hop, hope', tip: 'o 从短 /ɑː/ 变成字母名 O /oʊ/' },
          { label: '关门 vs 开门：bit → bite', speak: 'bit, bite', tip: 'i 从短 /ɪ/ 变成字母名 I /aɪ/' },
        ],
        miniDrill: [
          {
            prompt: '零门槛热身 1：对比 "not"（不）和 "note"（笔记），哪一个里面的 o 像 ABC 歌一样读字母本名 /oʊ/？',
            speak: 'not, note',
            options: [
              { text: 'note（末尾有哑音 e 钥匙开门，o 读字母名 /oʊ/）', explain: '秒懂！以后看到「元音 + 1个辅音 + e」结尾，眼睛一扫就知道读字母本名！', correct: true },
              { text: 'not（因为更短所以读字母名）', explain: 'not 结尾被辅音 t 关门堵死了，所以 o 被憋成短音 /ɑː/。', correct: false },
            ],
          },
          {
            prompt: '零门槛热身 2：陌生词 "pine"（松树）和 "pin"（大头针），哪一个里面的 i 读短音 /ɪ/？',
            speak: 'pin, pine',
            options: [
              { text: 'pin（末尾被 n 关门，憋成短音 /ɪ/）', explain: '100% 拿捏！你已经不用查音标就能读出上千个此类单词了！', correct: true },
              { text: 'pine（有尾 e 反而读短音）', explain: '刚好相反，尾 e 是把元音拉长的钥匙，pine 读 /paɪn/。', correct: false },
            ],
          },
        ],
      },
    ],
  },

  'm3-historical-digraphs': {
    lessonId: 'm3-historical-digraphs',
    introPrompt: '这正是你之前问的「我不明白为什么要这样拆」的核心——选你的疑惑，我给你彻底讲透：',
    branches: [
      {
        id: 'm3-b1',
        symptom: '我还是不理解：为什么 light 有 5 个字母，却只拆成 3 个音盒？',
        plainAnalogy: '就像钢琴上的和弦或电脑上的组合快捷键：两三个键同时按下，只发出 1 个整体指令！英语里的 sh、igh、tch 就是绑在一起只发 1 个独立音素的「连体字母块」，绝不能拆成单字母逐个念。',
        extraExample: '再对比两个你认识的词（点英文词即可听原声）：\n· phone（电话，5 字母）→ 其实只有 3 个音：[ph=/f/] + [o=/oʊ/] + [n=/n/]（尾 e 静音拉长 o）。\n· thought（思考过，7 字母！）→ 嘴巴竟然只动 3 下：[th=/θ/] + [ough=/ɔː/] + [t=/t/]！\n切到「2. 动手实验」用 600 年时光机亲眼看 gh 是怎么消失的！',
        labId: 'soundbox-history',
        stepByStep: [
          '人脑记拼写不是像照相机死拍 5 个散字母，而是按「声音格子」对号入座。',
          '点一下 light（/laɪt/）慢听一遍，数一数嘴巴一共动了几下？只有 3 下：① 舌尖顶齿龈 /l/ → ② 双元音滑出 /aɪ/ → ③ 舌尖清爆破 /t/！',
          '既然嘴巴只发 3 个音，拼写上就只能开 3 个抽屉：[ l ] 装 /l/，[ igh ] 整个装 /aɪ/（因为历史静音 gh 绑在 i 身上拉长它），[ t ] 装 /t/！',
          '一旦你把 -igh- 当成 1 个整体音块，记住这 1 块，light / night / bright / flight / sight / might / right 一瞬间全会拼、全会读！',
        ],
        audioContrasts: [
          { label: '3 个音块：l + igh + t = light', speak: 'light', tip: '嘴巴只动 3 下，不是 5 下' },
          { label: '同块换头：n + igh + t = night', speak: 'night', tip: '只换第 1 块，后面完全照搬' },
        ],
        miniDrill: [
          {
            prompt: '数抽屉热身：单词 "ship"（船，读 /ʃɪp/）有 4 个字母，按声音数应该装进几个音盒？',
            speak: 'ship',
            options: [
              { text: '3 个音盒：[sh] + [i] + [p]（双字母 sh 合发 1 个清擦音 /ʃ/）', explain: '彻底开窍了！按真实音素数装进音盒，拼写和读音立刻严丝合缝！', correct: true },
              { text: '4 个音盒：[s] + [h] + [i] + [p]', explain: '如果拆开，分别发 /s/ 和 /h/，拼不出单音素 /ʃ/（点 ship 直接听原声）。', correct: false },
            ],
          },
          {
            prompt: '同块裂变：既然 [igh] 整块读 /aɪ/，那看到陌生词 "blight"（枯萎病），你能直接拼出它的读音吗？',
            speak: 'blight',
            options: [
              { text: '可以！[b][l] + [igh](/aɪ/) + [t] → /blaɪt/', explain: '这就是一通百通！你刚没查词典就读准了一个专八/GRE 级生词！', correct: true },
              { text: '读不出来，得把 g 和 h 也读出来', explain: 'igh 组合里的 gh 永远静音，只管读 /aɪ/！', correct: false },
            ],
          },
        ],
      },
      {
        id: 'm3-b2',
        symptom: '还是没懂为什么 catch 要写 tch、bridge 要写 dge？',
        plainAnalogy: '把末尾的哑音 e 想象成一只爱伸手拉长元音的「长臂猿」。它的手臂只能跨过 1 个辅音！只要在元音和 e 之间多塞 1 个辅音保安（变成 2 个辅音），长臂猿就够不着了！',
        extraExample: '快去「2. 动手实验」里的「实验 B · 保安字母实验」，亲手把 bridge 中间的 d 撤掉又装上，一眼就明白英语拼写的底层防线！',
        labId: 'soundbox-history',
        stepByStep: [
          '看 bridge（桥 /brɪdʒ/）：中间的 i 是短音 /ɪ/，末尾需要 ge 才能发 /dʒ/（软 g 遇 e 读 /dʒ/）。',
          '但如果直接写成 brige，末尾的 e 就会跨过单个 g，把前面的 i 拉长成 /aɪ/（读成怪词 /braɪdʒ/）！',
          '怎么办？英语往中间塞进一个保安字母 d 构成 dge！现在 i 和 e 之间隔了两堵墙（d 和 g），e 够不着 i 了，于是既保住了短音 /ɪ/，又保留了 /dʒ/！',
          'catch / match / watch 的 tch 同理：紧跟在短元音后面，一看到 tch/dge 就铁定知道前面元音读短音！',
        ],
        audioContrasts: [
          { label: '短音护卫：bridge / catch', speak: 'bridge, catch', tip: 'dge 和 tch 牢牢守住前面的短元音' },
        ],
        miniDrill: [
          {
            prompt: '逻辑推演：为什么 "page"（页，读长音 /peɪdʒ/）用 ge，而 "badge"（徽章，读短音 /bædʒ/）偏要多插一个 d 写成 dge？',
            speak: 'page, badge',
            options: [
              { text: 'page 需要尾 e 拉长 a（只隔 1 个 g）；badge 的 a 是短音，必须插 d 挡住尾 e！', explain: '惊艳吧！英语拼写表面杂乱，拆到底层全是严丝合缝的工程逻辑！', correct: true },
              { text: '只是古人拼错了忘记改回来', explain: '不是拼错，每一笔都有精确的保短音/拉长音功能！', correct: false },
            ],
          },
        ],
      },
    ],
  },

  'm4-syllable-laws': {
    lessonId: 'm4-syllable-laws',
    introPrompt: '长词切音节是很多成人最容易懵的一步。选你没懂的环节，我用最直白的大白话拆给你看：',
    branches: [
      {
        id: 'm4-b1',
        symptom: 'V·CV 和 VC·CV 字母代码看得头疼，能不能用纯白话讲？',
        plainAnalogy: 'V 就是元音（a/e/i/o/u，像房间里的主角），C 就是辅音（像隔断墙）。切长词只看「两个主角之间有几堵墙」：只有 1 堵墙，让它站到后面去；有 2 堵墙，从两堵墙正中间劈开！',
        extraExample: '最经典的一对双胞胎单词：\n· super（超级）：u 和 e 之间只有 1 个 p → 切 su | per → u 敞开门读长音 /uː/！\n· supper（晚饭）：双写两个 p → 从中间劈成 sup | per → u 被 p 关门憋成短音 /ʌ/！\n点上方「2. 动手实验」，在真实手术台亲手切 6 个词，切完你就彻底会了！',
        labId: 'syllable-scissors',
        stepByStep: [
          '第 1 步（找主角）：先圈出词里发声的元音（a/e/i/o/u）。有几个元音核，就有几个音节。',
          '第 2 步（看中间有几个辅音）：看 open（o 和 e 之间只有 1 个辅音 p）→ 把 p 分给后面：o | pen → 前面 o 没被关门，读字母本名 /oʊ/！',
          '第 3 步（2 个辅音居中劈）：看 letter（e 和 e 之间有 2 个 t）→ 从正中间劈开：let | ter → 前面 let 被 t 关了门，读短音 /e/！',
          '记住这句 14 字口诀：「一辅归后开门长，两辅劈中关门短」！',
        ],
        audioContrasts: [
          { label: '一辅归后开门长：o|pen · mu|sic', speak: 'open, music', tip: '第一格敞开门，元音读本名' },
          { label: '两辅劈中关门短：let|ter · hap|py', speak: 'letter, happy', tip: '双写辅音正中劈开，前格关门读短音' },
        ],
        miniDrill: [
          {
            prompt: '套用 14 字口诀：单词 "silent"（寂静的），元音 i 和 e 之间只有 1 个辅音 l，该怎么切、第一个 i 读什么？',
            speak: 'silent',
            options: [
              { text: '一辅归后切成 si | lent → si 开门读字母本名 /aɪ/（/ˈsaɪ.lənt/）', explain: '一击必中！这下你彻底懂「为什么要这样切」了吧！', correct: true },
              { text: '切成 sil | ent，i 读短音', explain: '中间只有 1 个辅音 l，英语优先归给后面音节。', correct: false },
            ],
          },
          {
            prompt: '再来一题：单词 "dinner"（晚餐）为什么要双写两个 n，而不是写 diner（小餐馆）？',
            speak: 'diner, dinner',
            options: [
              { text: 'diner 只有 1 个 n，切成 di|ner（i 读长音 /aɪ/）；dinner 双写 nn 居中劈成 din|ner，把 i 关门压成短音 /ɪ/！', explain: '豁然开朗！！终于知道为什么英语动不动要双写辅音了——它就是告诉读者「前面读短音」的路牌！', correct: true },
              { text: '两个词读音其实一模一样', explain: 'diner 读 /ˈdaɪ.nər/，dinner 读 /ˈdɪn.ər/，双写辅音直接改了元音读法！', correct: false },
            ],
          },
        ],
      },
      {
        id: 'm4-b2',
        symptom: '还是听不懂弱化音 /ə/（Schwa）到底怎么发？',
        plainAnalogy: '它是英语里最放松的中性元音：舌头和嘴唇完全不使劲、保持自然放松位置，短促轻巧地滑过去（切忌用中文汉字给它注音，直接点下面英文单词听母语者的轻重反差最准！）。',
        extraExample: '依次点听这 3 个词：about（重音在第二格 bout，开头 a 极轻滑过 /ə/）、pencil（重音在 pen，后格轻滑过 /səl/）、problem（重音在 prob，后格轻滑过 /ləm/）。千万别把每个音节都平均用力读满！',
        labId: 'syllable-scissors',
        stepByStep: [
          '非母语者读英语显得生硬一字一顿，往往是因为把非重读元音也发得过于饱满（例如把 moment 的第二音节也重读成 /ment/）。',
          '母语者把 80% 音量给第一格重音（/ˈmoʊ/），第二格能量收掉，元音自然弱化为轻短的 /mənt/。',
          '只要把重读音节拉饱满、非重读音节大胆放松轻读，你的英语立刻出现地道的节奏起伏。',
        ],
        audioContrasts: [
          { label: '点听重轻落差：moment · nature · banana', speak: 'moment, nature, banana', tip: '留意非重读音节轻快短促的 /ə/' },
        ],
        miniDrill: [
          {
            prompt: '听音辨析：点听单词 "about"（重音在第二音节 /əˈbaʊt/），开头的非重读字母 a 应该怎么处理？',
            speak: 'about',
            options: [
              { text: '口腔完全放松、极轻极短地滑过中性弱元音 /ə/，把力量留给后面的 bout', explain: '完全到位！这就是声学经济律在单词发音里的直接体现。', correct: true },
              { text: '用力重读成饱满的长元音 /eɪ/ 或 /ɑː/', explain: '非重读元音如果重读，会彻底破坏英语的自然重音节拍。', correct: false },
            ],
          },
        ],
      },
    ],
  },

  'm5-three-bloodlines': {
    lessonId: 'm5-three-bloodlines',
    introPrompt: '词源三层血统和格林定律是每天记 100 词的核武器。选你不理解的地方，我们把它讲透：',
    branches: [
      {
        id: 'm5-b1',
        symptom: '为什么英语一个意思要搞出三个词（如 ask / question / interrogate）？',
        plainAnalogy: '想象 1066 年法国诺曼底贵族占领了英国：干农活养猪养牛的是底层英国农民（说古英语：pig / cow / sheep），坐在城堡宴会厅吃肉的是法国贵族（说法语：pork / beef / mutton），写法律论文和神学的是教士学者（用拉丁语）。三批人各说各的词，最后全融进了英语！',
        stepByStep: [
          '第 1 层（古英语）：短小、直接、有体温（ask, begin, help, heart, foot）。',
          '第 2 层（法语）：社交、礼仪、雅致（question, commence, assist, royal）。',
          '第 3 层（拉丁/希腊）：专业、精准、长词（interrogate, cardiac, pedestrian），几乎全部由「前缀+词根+后缀」组装！',
        ],
        audioContrasts: [
          { label: '听三层梯度：ask → question → interrogate', speak: 'ask, question, interrogate', tip: '越来越正式、越来越长、越来越书面' },
        ],
        miniDrill: [
          {
            prompt: '活学活用：给亲密朋友写信说「我想开始一段新旅程」，选哪一层的词更自然有温度？',
            speak: 'I want to begin a new journey.',
            options: [
              { text: 'begin（古英语短词，自然真诚有温度）', explain: '没错！commence 是拉丁/法语层，用在毕业典礼或法律文件里，写给朋友会像在念公文。', correct: true },
              { text: 'commence（越长越高级越好）', explain: '好英文讲究选对层级，不是越长越好。', correct: false },
            ],
          },
        ],
      },
      {
        id: 'm5-b2',
        symptom: '格林定律（p↔f, k↔h）听起来像牵强附会，真是语音演变吗？',
        plainAnalogy: '你现在试着发 /p/（双唇闭紧再炸开），然后故意把嘴唇留一条极细的缝吹气——听！/p/ 直接就变成了 /f/！再试着发 /k/（喉根闭紧），同样留一条缝漏气——/k/ 直接就变成了 /h/！',
        stepByStep: [
          '几千年前日耳曼部落（英语祖先）说话嘴唇和喉咙稍微放松「漏了点风」，于是整批塞音发生系统性漂移：p→f, k→h, d→t。',
          '而留在罗马的拉丁语保留了原始硬音（p, c/k, d），后来又以学术词身份重新借回英语！',
          '结果就是同一对亲兄弟重逢了：heart(h) ↔ cord(c) 都是心，foot(f) ↔ ped(p) 都是脚，two(t) ↔ du(d) 都是二！',
        ],
        audioContrasts: [
          { label: '血缘重逢：heart ↔ cordial / record', speak: 'heart, cordial, record', tip: 'c/h 千年转声，内核全是「心」' },
        ],
        miniDrill: [
          {
            prompt: '举一反三：既然拉丁 p ↔ 古英语 f（如 foot ↔ ped），那看到 "paternal"（拉丁 pater-），你能猜出它对应哪个日常古英语亲人词吗？',
            speak: 'father, paternal',
            options: [
              { text: 'father（父亲 → paternal 父亲的/父系的）', explain: '太神了吧！！pater → father（p→f, t→th），懂了这条规律，几百个拉丁冷僻词瞬间变成老熟人！', correct: true },
              { text: 'sister（姐妹）', explain: '把 p 换成 f 读一遍：pater → father！', correct: false },
            ],
          },
        ],
      },
    ],
  },

  'm6-five-patterns-and-be': {
    lessonId: 'm6-five-patterns-and-be',
    introPrompt: '语法第一课最重要——一旦这里彻底通透，后面所有长难句都会变简单。选你最卡住的一点：',
    branches: [
      {
        id: 'm6-b1',
        symptom: '为什么中文说「我很高兴」不用动词，英文偏要加 am（I am happy），但说「我同意」却不能加 am？',
        plainAnalogy: '把英语的句子想象成一条电路：每个句子必须且只能装「1 个电源开关（真动词）」！形容词（happy, cold, tired）只是灯泡，本身不带电，所以必须靠万能接线盒 be（am/is/are）来通电；而实义动词（agree, like, read）自己就是带电源的电器，再接个 am 就会短路跳闸！',
        extraExample: '光看文字还觉得抽象？立刻切到上方「2. 动手实验」，在真实电路板上亲手合上/断开 am 开关，配不同的词块亲眼看绿灯通电和红灯短路！',
        labId: 'sentence-circuit',
        stepByStep: [
          '判断口诀：先问自己核心词是「状态/特征（…的）」，还是「动作（干某事）」？',
          '如果是状态（开心 happy、安静 quiet、准备好 ready）→ 它是灯泡 → 必须配 be：I am happy / It is quiet。',
          '如果是动作（同意 agree、喜欢 like、知道 know）→ 它自带电源 → 直接主语+动词：I agree / I like it，绝对不加 am！',
        ],
        audioContrasts: [
          { label: '灯泡配电源：I am ready.', speak: 'I am ready.', tip: 'ready 是形容词状态，必须加 am' },
          { label: '自带电源：I agree with you.', speak: 'I agree with you.', tip: 'agree 本身是动词，绝不加 am' },
        ],
        miniDrill: [
          {
            prompt: '电路体检 1：「我非常确定（sure 是形容词，表状态）」，下面哪一句电路正常？',
            speak: 'I am sure.',
            options: [
              { text: 'I am sure.（sure 是形容词灯泡，配 am 通电！）', explain: '精准！这下再也不会漏掉 be 动词了。', correct: true },
              { text: 'I sure.', explain: '缺了电源开关，英语电路不通！', correct: false },
            ],
          },
          {
            prompt: '电路体检 2：「我理解这个原理（understand 是动作动词）」，下面哪一句正确？',
            speak: 'I understand the principle.',
            options: [
              { text: 'I understand the principle.（自带电源，绝不叠加 am）', explain: '彻底打通！你刚才已经一次性根治了中国人 60% 的初级语法病！', correct: true },
              { text: 'I am understand the principle.', explain: '双电源短路！am 和动词原形 understand 绝不能直接撞在一起。', correct: false },
            ],
          },
        ],
      },
      {
        id: 'm6-b2',
        symptom: '五大句型里 S+V+O+O（双宾）和 S+V+O+C（宾补）还是分不清？',
        plainAnalogy: '一秒钟神仙试金石：在最后两个词中间悄悄塞进一个中文「是（is）」字读一遍！读得通就是宾补（O=C），读不通就是双宾（两个毫无等号关系的东西）！',
        stepByStep: [
          '测试 1：I gave [him] [a book]. → 中间加「是」：「他是书」？荒谬！所以这是双宾（给某人某物：O + O）。',
          '测试 2：Reading makes [me] [calm]. → 中间加「是」：「我是平静的」？完全合理！所以 calm 是在补充说明 me 的状态（O + C）！',
          '就这一招，100% 永不混淆！',
        ],
        miniDrill: [
          {
            prompt: '一秒试金石：在 "We call this method LingoFlow." 中，[this method] 和 [LingoFlow] 中间加个「是」读得通吗？',
            speak: 'We call this method LingoFlow.',
            options: [
              { text: '读得通（这个方法就是 LingoFlow）→ 所以是 S + V + O + C（宾补）！', explain: '秒杀！你已经具备旋元佑《语法俱乐部》最核心的句型透视眼了！', correct: true },
              { text: '读不通 → 是双宾 O + O', explain: '「这个方法 = LingoFlow」完全成立，是典型的宾语补语！', correct: false },
            ],
          },
        ],
      },
    ],
  },

  'm7-tense-matrix': {
    lessonId: 'm7-tense-matrix',
    introPrompt: '时态是中国学生最容易混淆的板块。选你卡住的那个时态，我们用直观画面讲透：',
    branches: [
      {
        id: 'm7-b1',
        symptom: '过去式（did）和现在完成时（have done）到底什么时候用哪个？',
        plainAnalogy: '过去式（did）像一本「合上放进抽屉的旧相册」——只交代过去某个时间发生过，和现在无关；现在完成时（have done）像「一直亮着灯连到现在此刻的桥」——你说话的重点是【现在的结果或一直延续到此刻】！',
        extraExample: '快去「2. 动手实验」的时态二维坐标盘，分别点「过去 × 一般事实（I wrote）」和「现在 × 累积桥梁（I have written）」，亲眼看同一个动作如何随着坐标切换而改变含义！',
        labId: 'tense-distance',
        stepByStep: [
          '看同一个动作「丢钥匙」：',
          '① "I lost my key yesterday."（过去式）→ 交代昨天发生的一件旧事，也许你昨晚已经找到了。',
          '② "I have lost my key!"（现在完成时）→ 潜台词是「我现在进不了门了！」重点砸在「此刻的结果」上。',
          '所以只要句子里出现了明确封死的过去时间（yesterday / in 2020），必须用过去式；只要想强调「到现在为止已经/一直…」，就用 have done！',
        ],
        audioContrasts: [
          { label: '旧相册：I read that book last year.', speak: 'I read that book last year.', tip: '封死在 last year，用过去式' },
          { label: '连到现在：I have read that book three times.', speak: 'I have read that book three times.', tip: '截止到现在累计读过三次，用 have done' },
        ],
        miniDrill: [
          {
            prompt: '情景实战：朋友问你「要不要一起吃晚饭？」，你想回答「谢谢，我已经吃过了（意思是现在饱着呢！）」，选哪个？',
            speak: 'Thanks, I have already eaten.',
            options: [
              { text: 'I have already eaten.（现在完成时：吃过的结果持续到现在＝现在不饿！）', explain: '彻底拿捏！这就是老外脑子里完成时的真实画面感！', correct: true },
              { text: 'I am eating.', explain: 'am eating 是「我正在吃（嘴里正嚼着）」。', correct: false },
            ],
          },
        ],
      },
    ],
  },

  'm8-clauses-and-order': {
    lessonId: 'm8-clauses-and-order',
    introPrompt: '从句听起来吓人，其实只是「给名词贴便签」。选你卡住的点：',
    branches: [
      {
        id: 'm8-b1',
        symptom: '定语从句（that / which / who）一长我就晕，不知道怎么顺着读？',
        plainAnalogy: '把它当成「先举起物品，再念它背面贴的便利贴」！中文习惯先念完半页便利贴最后才举起东西；英文永远先让你看清东西（the book），然后用一个挂钩（that / which）把便利贴挂在后面慢慢念！',
        extraExample: '去「2. 动手实验」的长难句剥洋葱手术器，亲手把 21 词长句里的定语便签一层层剥掉再装回去，你一眼就能看清英语是怎么挂接长句的！',
        labId: 'sentence-onion',
        stepByStep: [
          '看到 the book that I bought yesterday：',
          '不要倒回去翻！顺着眼睛读两拍：第 1 拍先看到画面「那本书（the book）」→ 第 2 拍遇到挂钩 that，顺着补充「它是我昨天买的」。',
          '挂钩选择也极简单：前面是人用 who/that，前面是物用 which/that。',
        ],
        audioContrasts: [
          { label: '先给核心再挂便签：the book | that I bought yesterday', speak: 'the book that I bought yesterday', tip: '中间轻微停顿感受挂钩' },
        ],
        miniDrill: [
          {
            prompt: '贴便签练习：想表达「教我底层原理的那位老师」，按英文先亮主角再挂便签的顺序，开头先说哪两个词？',
            speak: 'the teacher who taught me the principles',
            options: [
              { text: '先亮主角 "the teacher"，再挂便签 "who taught me the principles"', explain: '太顺畅了！彻底摆脱中文倒序翻译，你就迈入母语思维大门了！', correct: true },
              { text: '先说 "taught me the principles"，最后才说 "the teacher"', explain: '这是中文「前重后轻」语序，英文里长修饰必须放后面。', correct: false },
            ],
          },
        ],
      },
    ],
  },

  'm9-nonfinite-surgery': {
    lessonId: 'm9-nonfinite-surgery',
    introPrompt: '非谓语（to do / doing / done）是专八长难句最大的拦路虎，选你没看懂的地方：',
    branches: [
      {
        id: 'm9-b1',
        symptom: '什么时候用 to do、什么时候用 doing、什么时候用 done？总分不清！',
        plainAnalogy: '记住三个极简图标：to do = 指向未来的箭头（还没做/去做）；doing = 正在转动的齿轮（主动/进行中）；done = 盖好红章的快递箱（被动/已完成）！',
        extraExample: '看同一个动词 break（打破）：\n· a cup [to break]（还没破、即将要打破的杯子）\n· a boy [breaking] the cup（主动正在摔杯子的男孩）\n· a [broken] cup（已经被摔碎的杯子）\n同时切到「2. 动手实验」亲手剥开含 Standing 的长句！',
        labId: 'sentence-onion',
        stepByStep: [
          '为什么会有非谓语？因为一句话只能有 1 个真动词！第 2 个动词想进来，必须换装成这 3 种零件之一：',
          '① 想说「还没干、为了去干」→ 加 to：I study hard [to read] English books.（为了去读，还没全读完）。',
          '② 想说「主动正在干」→ 加 -ing：the rain [falling] outside（雨正在主动落下来）。',
          '③ 想说「被动已经干完」→ 用过去分词 done：a letter [written] in ink（信是被写好的）。',
        ],
        audioContrasts: [
          { label: '主动 vs 被动：falling leaves（正飘落的叶）vs fallen leaves（已落地的叶）', speak: 'falling leaves, fallen leaves', tip: '一词之差，画面从动态瞬间变静态' },
        ],
        miniDrill: [
          {
            prompt: '三图标速判：你想描写「桌上放着一本用英文写成的书（书是被写好的）」，括号里填 writing 还是 written？',
            speak: 'a book written in English',
            options: [
              { text: 'written（done 盖章：书是被动、已经写完的！）', explain: '彻底通了！以后看到长句里的 -ing 和 -ed，眼睛直接翻译成「主动正干」和「被动干完」就行！', correct: true },
              { text: 'writing（书正在自己拿笔写字）', explain: '书不会自己拿笔写字，所以不能用主动的 doing。', correct: false },
            ],
          },
        ],
      },
    ],
  },

  'm10-letter-writing': {
    lessonId: 'm10-letter-writing',
    introPrompt: '第一次自己动笔写英文信容易不知道从何落笔，选你卡住的点：',
    branches: [
      {
        id: 'm10-b1',
        symptom: '不知道英文信第一句怎么开口才自然、不显得生硬？',
        plainAnalogy: '套用「1 句暖场问候 + 1 句直奔主题」的万能双响炮——既温暖又不浪费收信人时间，所有母语者私信、导师信、商务信都在用这一招！',
        stepByStep: [
          '暖场句（二选一）：写给朋友用 "I hope this letter finds you well."；刚聊过用 "It was wonderful hearing from you."',
          '直奔主题句（紧跟第二句！）："I am writing to share..."（分享近况）或 "I am writing to ask if you might..."（请教问题）。',
          '结尾句（用 would 拉开柔和距离）："I would love to hear your thoughts whenever you are free." + 落款 Warmly, / Sincerely,。',
        ],
        audioContrasts: [
          { label: '听自然开头：I hope this letter finds you well. I am writing to share a small update.', speak: 'I hope this letter finds you well. I am writing to share a small update.', tip: '简短、温暖、毫无翻译腔' },
        ],
        miniDrill: [
          {
            prompt: '实操选句：写信向一位不熟的学者请教书单，下面哪一句既直奔主题又礼貌得体？',
            speak: 'I am writing to ask if you might recommend a few books.',
            options: [
              { text: 'I am writing to ask if you might recommend a few books.', explain: '满分！直奔主题 + might 后退一步拉开礼貌距离，地道得像母语者写的！', correct: true },
              { text: 'How is the weather there? Have you eaten? Please tell me some books.', explain: '中文式寒暄加上直接命令式 Please tell me，在英文里既绕圈又偏生硬。', correct: false },
            ],
          },
        ],
      },
    ],
  },

  'm11-reading-english-books': {
    lessonId: 'm11-reading-english-books',
    introPrompt: '刚开始读原版书最容易卡在「遇生词就停」和「长句倒译」，选你最困扰的一点：',
    branches: [
      {
        id: 'm11-b1',
        symptom: '读英文书遇到生词还是忍不住停下来查，怎么才能顺流读下去？',
        plainAnalogy: '看电影时如果有一句台词没听清，你绝不会每 10 秒按一次暂停去翻剧本——你靠画面和下一句自然懂了 90%！读原版书也一样，允许 10% 的模糊，才能跑出阅读心流。',
        stepByStep: [
          '三秒判断法：碰到生词，先看它是不是句子的核心动词或主语。如果只是个形容词/副词修饰语，直接跳过！',
          '如果是关键词，用一阶学的「方向前缀 + 词根」先猜个八分像（如 un- 否定、ex- 向外、de- 向下）。',
          '只在同一个生词在 3 页内重复出现第 3 次时，才查一次——这叫「自然词频过滤」，只查真正值得记的词！',
        ],
        miniDrill: [
          {
            prompt: '实战猜词：句子 "The old lantern cast a faint, amber glow across the floorboards." 假如你不认识 amber，按顺流阅读该怎么做？',
            speak: 'The old lantern cast a faint amber glow across the floorboards.',
            options: [
              { text: '看懂主干「旧灯笼在地板上洒下微弱的光」即可！知道 amber 只是形容光的暖色调（琥珀色），绝不打断阅读去查', explain: '对了！能忍住不查修饰词，你的原版书阅读速度立刻翻 3 倍！', correct: true },
              { text: '立刻停下来背完 amber 的全部 5 条词典释义和例句', explain: '每页查 15 次词典，3 页之后大脑就会精疲力竭放弃阅读。', correct: false },
            ],
          },
        ],
      },
    ],
  },

  'm12-subjunctive-inversion': {
    lessonId: 'm12-subjunctive-inversion',
    introPrompt: '虚拟语气和倒装是专八最常失分的地方，选你没拐过弯的点，我们一步拆开：',
    branches: [
      {
        id: 'm12-b1',
        symptom: '「现在虚拟用过去式、过去虚拟用过去完成式」还是容易绕混？',
        plainAnalogy: '想象你在玩「时间倒退一步」的游戏：把真实时间标在格子上（格 0 = 现在，格 -1 = 过去，格 -2 = 过去的过去）。只要说的是「假的/假设的」，就把动词往左挪 1 格！',
        extraExample: '看这两句对照，绝不再混：\n① 现实是「我现在没时间（don’t have）」→ 假设「如果我现在有时间」：往左退 1 格 → If I had time now, I would go.\n② 现实是「我昨天没时间（didn’t have）」→ 假设「如果我昨天有时间」：再退 1 格 → If I had had time yesterday, I would have gone.',
        labId: 'tense-distance',
        stepByStep: [
          '真事发生在「现在（格 0）」→ 假设它是假的 → 往左退 1 格到「格 -1（过去式）」：If I were you / If I knew。',
          '真事发生在「过去（格 -1）」→ 假设当年不是那样 → 再往左退 1 格到「格 -2（had done）」：If I had known yesterday。',
          '至于书面倒装 "Had I known..."，不过是把 If 删掉，把 Had 拎到最前面代替 If 发信号！',
        ],
        audioContrasts: [
          { label: '现在假设（退1格）：If I were there now...', speak: 'If I were there now, I would help.', tip: '说现在，动词退到 were' },
          { label: '过去假设（退2格）：Had I known earlier...', speak: 'Had I known earlier, I would have stayed.', tip: '说过去，退到 had done 并省 if 倒装' },
        ],
        miniDrill: [
          {
            prompt: '退格实测：你想感叹「要是去年我就开始用这套方法就好了（说的是去年＝过去格 -1）」，应该再往左退 1 格用什么？',
            speak: 'If I had started last year.',
            options: [
              { text: 'If I had started last year（退到格 -2：had done！）', explain: '一通百通！记住「假话往左退一格」，专八全部虚拟题瞬间变小学算术！', correct: true },
              { text: 'If I start last year', explain: '原形 start 没退格，无法表达与去年事实相反的遗憾。', correct: false },
            ],
          },
        ],
      },
    ],
  },

  'm13-translation-thinking': {
    lessonId: 'm13-translation-thinking',
    introPrompt: '从「中式直译」切换到「母语思维」需要一个清晰的抓手，选你卡住的点：',
    branches: [
      {
        id: 'm13-b1',
        symptom: '什么是「无灵主语」？我脑子里总是先想到用「我/我们/人们」开头！',
        plainAnalogy: '中文像第一人称视角游戏，什么事都从「我」出发（「我看到照片就想家」「我太累了所以没去」）；英文书面语像电影第三人称摄影机，直接让「引发变化的事件/感受/东西」当主角（「那张照片唤起了乡愁」「疲惫阻止了我」）。',
        stepByStep: [
          '转换口诀：把中文里「因为 X，所以我 Y」里的那个原因 X，直接拎出来做英文主语！',
          '例 1：「因为昨晚没睡好，我今天头疼」→ 原因「缺觉（Lack of sleep）」作主语：Lack of sleep gave me a headache。',
          '例 2：「一走进书房，我就平静下来」→ 场景「书房的安静（The quiet of the study）」作主语：The quiet of the study calmed me at once。',
        ],
        audioContrasts: [
          { label: '地道无灵主语：The quiet of the room calmed me at once.', speak: 'The quiet of the room calmed me at once.', tip: '让「安静」直接去抚平人，画面高级十倍' },
        ],
        miniDrill: [
          {
            prompt: '思果转换练习：把「我一听见雨声就觉得很放松」改写成英文无灵主语高级句，谁来做主语最地道？',
            speak: 'The soft sound of rain put me at ease.',
            options: [
              { text: '让「雨声」做主语：The soft sound of rain put me at ease.', explain: '太地道了！这一招在写信、专八作文和文学写作里都是立竿见影的质感分水岭！', correct: true },
              { text: 'When I heard the rain sound, I felt very relaxed.', explain: '语法对，但平淡且带着明显中文「我…我…」主语习惯。', correct: false },
            ],
          },
        ],
      },
    ],
  },

  'm14-building-vs-ink': {
    lessonId: 'm14-building-vs-ink',
    introPrompt: '中英文学美学差异非常深邃，选你最想进一步剥开看清的一点：',
    branches: [
      {
        id: 'm14-b1',
        symptom: '「形合」和「意合」还是有点抽象，能不能用同一句诗直接对比给我看？',
        plainAnalogy: '看马致远《天净沙》：「枯藤老树昏鸦，小桥流水人家」——6 个名词直接摆在你眼前，0 个动词、0 个介词、0 个连词，你脑子里却自动拼出了一幅绝美秋景水墨画！这就是中文的「意合」。',
        stepByStep: [
          '但如果把这六个词直接照搬成英文："Withered vines old trees dusk crows"——母语者会觉得这只是一张没写完的购物清单！',
          '英文要产生同样的诗意，必须靠「形合关系词 + 动作与声音节奏」把画面焊接起来：比如 "Beneath withered vines, dusk crows settle upon an ancient tree..."',
          '所以欣赏中文诗，品的是「留白与意象碰撞」；欣赏英文文学，品的是「精密句法张力、声音的抑扬顿挫与动词的精准刀锋」！',
        ],
        audioContrasts: [
          { label: '英文形合画面：Dusk crows settle upon a quiet branch.', speak: 'Dusk crows settle upon a quiet branch.', tip: '靠动词 settle 与介词 upon 构筑立体空间' },
        ],
        miniDrill: [
          {
            prompt: '美学辨析：为什么余光中说「把唐诗『床前明月光』逐字补齐主语和 there is 翻成英文，诗意就死了一半」？',
            options: [
              { text: '因为中文诗的美靠「省略主语后的空灵留白」，强行填满英文形合代词与 there is 会破坏留白', explain: '彻底领悟！真正的高手懂两套系统的不同美法，绝不用水墨尺子去骂教堂，也不用教堂尺子去毁水墨！', correct: true },
              { text: '因为英文里没有月亮和床的单词', explain: '词汇都有，核心分歧在于形合与意合两种语言哲学。', correct: false },
            ],
          },
        ],
      },
    ],
  },

  'm15-poetry-music-craft': {
    lessonId: 'm15-poetry-music-craft',
    introPrompt: '英文诗的节奏和押韵其实完全建立在你第一阶学的「音节与重音」之上，选你卡住的点：',
    branches: [
      {
        id: 'm15-b1',
        symptom: '还是听不出「抑扬格心跳（轻—重节拍）」怎么数、怎么读？',
        plainAnalogy: '把手放在胸口感受静息心跳：「轻—重、轻—重」。英语里大量双音节词天然就是前轻后重的节拍，直接点下面英文词听原声：alive、tonight、before、again！',
        stepByStep: [
          '依次点听这些双音节词，留意第二拍明显更响更长：today (/təˈdeɪ/)、alone (/əˈloʊn/)、begin (/bɪˈɡɪn/)。',
          '把 4 组「轻—重」连成一句，就成了天然的英文格律诗：The night begins to fall again（点下方音频直接听起伏）！',
          '不需要刻意拿腔拿调，顺着每个词原本的重音位置轻重交替读出来，音乐感自然就出来了。',
        ],
        audioContrasts: [
          { label: '点听 4 组轻重心跳：The night begins to fall again.', speak: 'The night begins to fall again.', tip: '重音落在 night · -gins · fall · -gain' },
        ],
        miniDrill: [
          {
            prompt: '节拍听辨：分别点听 tonight 和 quiet，哪一个词是「前轻后重」的抑扬格节拍？',
            speak: 'tonight, quiet',
            options: [
              { text: 'tonight (/təˈnaɪt/：前轻后重)', explain: '耳朵非常准！quiet (/ˈkwaɪ.ət/) 重音在第一音节（前重后轻），而 tonight 重音在第二音节（前轻后重）！', correct: true },
              { text: 'quiet (/ˈkwaɪ.ət/：前重后轻)', explain: '点一下 quiet 听原声：第一音节 /ˈkwaɪ/ 更响，第二音节 /ət/ 轻收，属于前重后轻。', correct: false },
            ],
          },
        ],
      },
    ],
  },
}

// ============================================================
// Helper: Plain-language step-by-step walkthrough for ANY word
// Used when user clicks "这个词还是没懂，一步步白话讲透" in Vocab / Decoder!
// ============================================================

export function buildPlainWordWalkthrough(
  word: string,
  syllables: string[],
  boxes: { grapheme: string; ipa: string; hint: string; kind: string }[],
  zh: string,
  rootHint?: string
): string[] {
  const steps: string[] = []
  steps.push(
    `第 1 步（先看轮廓）：「${word}」共有 ${syllables.length} 个音节（${syllables.join(' · ')}），对应嘴巴一共发 ${boxes.filter((b) => b.kind !== 'silent').length} 个真实声音。`
  )
  const boxExplain = boxes
    .map((b) =>
      b.kind === 'silent'
        ? `[${b.grapheme}] 不发音（${b.hint}）`
        : `[${b.grapheme}] 读 ${b.ipa}（${b.hint}）`
    )
    .join('；')
  steps.push(`第 2 步（逐格听音拼读）：从左到右按声音盒滑读 → ${boxExplain}。`)
  if (rootHint) {
    steps.push(`第 3 步（记住意思靠词源，绝不死背）：${rootHint} → 顺理成章推导出「${zh || '核心含义'}」。`)
  } else {
    steps.push(`第 3 步（把声音和画面绑定）：先大声慢读两遍 ${word}，在脑海里浮现「${zh || '这个词对应的具体画面'}」，再遮住中文 2 秒内回想一次。`)
  }
  return steps
}
