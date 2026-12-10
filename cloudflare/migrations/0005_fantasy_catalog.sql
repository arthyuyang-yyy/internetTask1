ALTER TABLE "Book" ADD COLUMN "isActive" BOOLEAN NOT NULL DEFAULT true;
UPDATE "Book" SET "isActive" = false WHERE "isActive" = true;

INSERT INTO "Book" ("title","author","category","color","mark","summary","description","cover","totalStock","availableStock") SELECT '斗破苍穹','天蚕土豆','玄幻','sand','BATTLE THROUGH THE HEAVENS','少年萧炎在斗气大陆重新踏上修炼之路，追寻家族变故背后的真相。','以斗气修炼为主线，讲述萧炎从低谷中成长、结识伙伴并逐步面对强敌的故事。',NULL,4,4 WHERE NOT EXISTS (SELECT 1 FROM "Book" WHERE "title"='斗破苍穹' AND "isActive"=1);
INSERT INTO "BookCopy" ("code","location","status","isActive","bookId") SELECT 'XH-01-01','A架·玄幻区','AVAILABLE',1,id FROM "Book" WHERE "title"='斗破苍穹' AND "isActive"=1 ORDER BY "id" DESC LIMIT 1;
INSERT INTO "BookCopy" ("code","location","status","isActive","bookId") SELECT 'XH-01-02','A架·玄幻区','AVAILABLE',1,id FROM "Book" WHERE "title"='斗破苍穹' AND "isActive"=1 ORDER BY "id" DESC LIMIT 1;
INSERT INTO "BookCopy" ("code","location","status","isActive","bookId") SELECT 'XH-01-03','A架·玄幻区','AVAILABLE',1,id FROM "Book" WHERE "title"='斗破苍穹' AND "isActive"=1 ORDER BY "id" DESC LIMIT 1;
INSERT INTO "BookCopy" ("code","location","status","isActive","bookId") SELECT 'XH-01-04','A架·玄幻区','AVAILABLE',1,id FROM "Book" WHERE "title"='斗破苍穹' AND "isActive"=1 ORDER BY "id" DESC LIMIT 1;

INSERT INTO "Book" ("title","author","category","color","mark","summary","description","cover","totalStock","availableStock") SELECT '斗罗大陆','唐家三少','玄幻','blue','SOUL LAND','唐三来到以武魂为力量根基的世界，开启新的修炼与冒险。','作品围绕武魂、魂环和团队成长展开，描绘少年们在学院与大陆历练中建立羁绊、迎接挑战。',NULL,4,4 WHERE NOT EXISTS (SELECT 1 FROM "Book" WHERE "title"='斗罗大陆' AND "isActive"=1);
INSERT INTO "BookCopy" ("code","location","status","isActive","bookId") SELECT 'XH-02-01','A架·玄幻区','AVAILABLE',1,id FROM "Book" WHERE "title"='斗罗大陆' AND "isActive"=1 ORDER BY "id" DESC LIMIT 1;
INSERT INTO "BookCopy" ("code","location","status","isActive","bookId") SELECT 'XH-02-02','A架·玄幻区','AVAILABLE',1,id FROM "Book" WHERE "title"='斗罗大陆' AND "isActive"=1 ORDER BY "id" DESC LIMIT 1;
INSERT INTO "BookCopy" ("code","location","status","isActive","bookId") SELECT 'XH-02-03','A架·玄幻区','AVAILABLE',1,id FROM "Book" WHERE "title"='斗罗大陆' AND "isActive"=1 ORDER BY "id" DESC LIMIT 1;
INSERT INTO "BookCopy" ("code","location","status","isActive","bookId") SELECT 'XH-02-04','A架·玄幻区','AVAILABLE',1,id FROM "Book" WHERE "title"='斗罗大陆' AND "isActive"=1 ORDER BY "id" DESC LIMIT 1;

INSERT INTO "Book" ("title","author","category","color","mark","summary","description","cover","totalStock","availableStock") SELECT '完美世界','辰东','玄幻','green','PERFECT WORLD','石昊从大荒走出，在恢宏的修炼世界中追寻自身来路与大道。','故事以大荒部族为起点，逐步展开上古遗迹、诸天争锋与个人成长，具有鲜明的东方神话气质。',NULL,4,4 WHERE NOT EXISTS (SELECT 1 FROM "Book" WHERE "title"='完美世界' AND "isActive"=1);
INSERT INTO "BookCopy" ("code","location","status","isActive","bookId") SELECT 'XH-03-01','A架·玄幻区','AVAILABLE',1,id FROM "Book" WHERE "title"='完美世界' AND "isActive"=1 ORDER BY "id" DESC LIMIT 1;
INSERT INTO "BookCopy" ("code","location","status","isActive","bookId") SELECT 'XH-03-02','A架·玄幻区','AVAILABLE',1,id FROM "Book" WHERE "title"='完美世界' AND "isActive"=1 ORDER BY "id" DESC LIMIT 1;
INSERT INTO "BookCopy" ("code","location","status","isActive","bookId") SELECT 'XH-03-03','A架·玄幻区','AVAILABLE',1,id FROM "Book" WHERE "title"='完美世界' AND "isActive"=1 ORDER BY "id" DESC LIMIT 1;
INSERT INTO "BookCopy" ("code","location","status","isActive","bookId") SELECT 'XH-03-04','A架·玄幻区','AVAILABLE',1,id FROM "Book" WHERE "title"='完美世界' AND "isActive"=1 ORDER BY "id" DESC LIMIT 1;

INSERT INTO "Book" ("title","author","category","color","mark","summary","description","cover","totalStock","availableStock") SELECT '遮天','辰东','玄幻','coral','SHROUDING THE HEAVENS','一次同学聚会后的奇异旅程，将叶凡带入广阔而神秘的修行世界。','从九龙拉棺的旅程出发，作品铺陈古老星域、修行传承与群像命运，构建层层展开的宇宙舞台。',NULL,4,4 WHERE NOT EXISTS (SELECT 1 FROM "Book" WHERE "title"='遮天' AND "isActive"=1);
INSERT INTO "BookCopy" ("code","location","status","isActive","bookId") SELECT 'XH-04-01','A架·玄幻区','AVAILABLE',1,id FROM "Book" WHERE "title"='遮天' AND "isActive"=1 ORDER BY "id" DESC LIMIT 1;
INSERT INTO "BookCopy" ("code","location","status","isActive","bookId") SELECT 'XH-04-02','A架·玄幻区','AVAILABLE',1,id FROM "Book" WHERE "title"='遮天' AND "isActive"=1 ORDER BY "id" DESC LIMIT 1;
INSERT INTO "BookCopy" ("code","location","status","isActive","bookId") SELECT 'XH-04-03','A架·玄幻区','AVAILABLE',1,id FROM "Book" WHERE "title"='遮天' AND "isActive"=1 ORDER BY "id" DESC LIMIT 1;
INSERT INTO "BookCopy" ("code","location","status","isActive","bookId") SELECT 'XH-04-04','A架·玄幻区','AVAILABLE',1,id FROM "Book" WHERE "title"='遮天' AND "isActive"=1 ORDER BY "id" DESC LIMIT 1;

INSERT INTO "Book" ("title","author","category","color","mark","summary","description","cover","totalStock","availableStock") SELECT '仙逆','耳根','仙侠玄幻','sand','RENEGADE IMMORTAL','平凡少年王林踏入修仙之路，在艰难求索中坚持自己的道。','作品以王林的修行经历为主线，描写他在宗门、秘境与漫长岁月中的抉择、磨炼和成长。',NULL,4,4 WHERE NOT EXISTS (SELECT 1 FROM "Book" WHERE "title"='仙逆' AND "isActive"=1);
INSERT INTO "BookCopy" ("code","location","status","isActive","bookId") SELECT 'XH-05-01','A架·玄幻区','AVAILABLE',1,id FROM "Book" WHERE "title"='仙逆' AND "isActive"=1 ORDER BY "id" DESC LIMIT 1;
INSERT INTO "BookCopy" ("code","location","status","isActive","bookId") SELECT 'XH-05-02','A架·玄幻区','AVAILABLE',1,id FROM "Book" WHERE "title"='仙逆' AND "isActive"=1 ORDER BY "id" DESC LIMIT 1;
INSERT INTO "BookCopy" ("code","location","status","isActive","bookId") SELECT 'XH-05-03','A架·玄幻区','AVAILABLE',1,id FROM "Book" WHERE "title"='仙逆' AND "isActive"=1 ORDER BY "id" DESC LIMIT 1;
INSERT INTO "BookCopy" ("code","location","status","isActive","bookId") SELECT 'XH-05-04','A架·玄幻区','AVAILABLE',1,id FROM "Book" WHERE "title"='仙逆' AND "isActive"=1 ORDER BY "id" DESC LIMIT 1;

INSERT INTO "Book" ("title","author","category","color","mark","summary","description","cover","totalStock","availableStock") SELECT '凡人修仙传','忘语','仙侠玄幻','blue','A RECORD OF A MORTAL’S JOURNEY','资质平常的韩立凭谨慎与努力，在修仙世界中一步步前行。','故事从山村少年进入修仙门派开始，强调资源、机缘与个人选择，展现一个普通修士漫长而细致的求道历程。',NULL,4,4 WHERE NOT EXISTS (SELECT 1 FROM "Book" WHERE "title"='凡人修仙传' AND "isActive"=1);
INSERT INTO "BookCopy" ("code","location","status","isActive","bookId") SELECT 'XH-06-01','B架·玄幻区','AVAILABLE',1,id FROM "Book" WHERE "title"='凡人修仙传' AND "isActive"=1 ORDER BY "id" DESC LIMIT 1;
INSERT INTO "BookCopy" ("code","location","status","isActive","bookId") SELECT 'XH-06-02','B架·玄幻区','AVAILABLE',1,id FROM "Book" WHERE "title"='凡人修仙传' AND "isActive"=1 ORDER BY "id" DESC LIMIT 1;
INSERT INTO "BookCopy" ("code","location","status","isActive","bookId") SELECT 'XH-06-03','B架·玄幻区','AVAILABLE',1,id FROM "Book" WHERE "title"='凡人修仙传' AND "isActive"=1 ORDER BY "id" DESC LIMIT 1;
INSERT INTO "BookCopy" ("code","location","status","isActive","bookId") SELECT 'XH-06-04','B架·玄幻区','AVAILABLE',1,id FROM "Book" WHERE "title"='凡人修仙传' AND "isActive"=1 ORDER BY "id" DESC LIMIT 1;

INSERT INTO "Book" ("title","author","category","color","mark","summary","description","cover","totalStock","availableStock") SELECT '诛仙','萧鼎','仙侠玄幻','green','ZHU XIAN','张小凡身处正邪与情义交错的世界，经历成长、选择与离别。','作品融合门派修行、奇幻法宝与人物情感，围绕张小凡的经历展开，塑造了广为人知的仙侠故事。',NULL,4,4 WHERE NOT EXISTS (SELECT 1 FROM "Book" WHERE "title"='诛仙' AND "isActive"=1);
INSERT INTO "BookCopy" ("code","location","status","isActive","bookId") SELECT 'XH-07-01','B架·玄幻区','AVAILABLE',1,id FROM "Book" WHERE "title"='诛仙' AND "isActive"=1 ORDER BY "id" DESC LIMIT 1;
INSERT INTO "BookCopy" ("code","location","status","isActive","bookId") SELECT 'XH-07-02','B架·玄幻区','AVAILABLE',1,id FROM "Book" WHERE "title"='诛仙' AND "isActive"=1 ORDER BY "id" DESC LIMIT 1;
INSERT INTO "BookCopy" ("code","location","status","isActive","bookId") SELECT 'XH-07-03','B架·玄幻区','AVAILABLE',1,id FROM "Book" WHERE "title"='诛仙' AND "isActive"=1 ORDER BY "id" DESC LIMIT 1;
INSERT INTO "BookCopy" ("code","location","status","isActive","bookId") SELECT 'XH-07-04','B架·玄幻区','AVAILABLE',1,id FROM "Book" WHERE "title"='诛仙' AND "isActive"=1 ORDER BY "id" DESC LIMIT 1;

INSERT INTO "Book" ("title","author","category","color","mark","summary","description","cover","totalStock","availableStock") SELECT '神墓','辰东','玄幻','coral','TOMB OF THE GODS','沉睡万载后醒来的辰南，在追寻身世的旅途中揭开神魔世界的秘密。','作品以复活与寻人为开端，串联神魔传说、远古历史和跨越时代的冒险，世界观宏大。',NULL,4,4 WHERE NOT EXISTS (SELECT 1 FROM "Book" WHERE "title"='神墓' AND "isActive"=1);
INSERT INTO "BookCopy" ("code","location","status","isActive","bookId") SELECT 'XH-08-01','B架·玄幻区','AVAILABLE',1,id FROM "Book" WHERE "title"='神墓' AND "isActive"=1 ORDER BY "id" DESC LIMIT 1;
INSERT INTO "BookCopy" ("code","location","status","isActive","bookId") SELECT 'XH-08-02','B架·玄幻区','AVAILABLE',1,id FROM "Book" WHERE "title"='神墓' AND "isActive"=1 ORDER BY "id" DESC LIMIT 1;
INSERT INTO "BookCopy" ("code","location","status","isActive","bookId") SELECT 'XH-08-03','B架·玄幻区','AVAILABLE',1,id FROM "Book" WHERE "title"='神墓' AND "isActive"=1 ORDER BY "id" DESC LIMIT 1;
INSERT INTO "BookCopy" ("code","location","status","isActive","bookId") SELECT 'XH-08-04','B架·玄幻区','AVAILABLE',1,id FROM "Book" WHERE "title"='神墓' AND "isActive"=1 ORDER BY "id" DESC LIMIT 1;

INSERT INTO "Book" ("title","author","category","color","mark","summary","description","cover","totalStock","availableStock") SELECT '大主宰','天蚕土豆','玄幻','sand','THE GREAT RULER','牧尘从北灵境出发，在灵力修炼与大陆历练中不断成长。','作品延续热血成长路线，以灵院修炼、伙伴协作和强者争锋构成主线，描绘少年逐步走向更大舞台。',NULL,4,4 WHERE NOT EXISTS (SELECT 1 FROM "Book" WHERE "title"='大主宰' AND "isActive"=1);
INSERT INTO "BookCopy" ("code","location","status","isActive","bookId") SELECT 'XH-09-01','B架·玄幻区','AVAILABLE',1,id FROM "Book" WHERE "title"='大主宰' AND "isActive"=1 ORDER BY "id" DESC LIMIT 1;
INSERT INTO "BookCopy" ("code","location","status","isActive","bookId") SELECT 'XH-09-02','B架·玄幻区','AVAILABLE',1,id FROM "Book" WHERE "title"='大主宰' AND "isActive"=1 ORDER BY "id" DESC LIMIT 1;
INSERT INTO "BookCopy" ("code","location","status","isActive","bookId") SELECT 'XH-09-03','B架·玄幻区','AVAILABLE',1,id FROM "Book" WHERE "title"='大主宰' AND "isActive"=1 ORDER BY "id" DESC LIMIT 1;
INSERT INTO "BookCopy" ("code","location","status","isActive","bookId") SELECT 'XH-09-04','B架·玄幻区','AVAILABLE',1,id FROM "Book" WHERE "title"='大主宰' AND "isActive"=1 ORDER BY "id" DESC LIMIT 1;

INSERT INTO "Book" ("title","author","category","color","mark","summary","description","cover","totalStock","availableStock") SELECT '武动乾坤','天蚕土豆','玄幻','blue','WU DONG QIAN KUN','林动从家族少年起步，借助机缘与坚持踏上武道修炼之路。','作品围绕武道、符师与远古传承展开，讲述林动在家族、宗派和大陆历练中不断突破的故事。',NULL,4,4 WHERE NOT EXISTS (SELECT 1 FROM "Book" WHERE "title"='武动乾坤' AND "isActive"=1);
INSERT INTO "BookCopy" ("code","location","status","isActive","bookId") SELECT 'XH-10-01','B架·玄幻区','AVAILABLE',1,id FROM "Book" WHERE "title"='武动乾坤' AND "isActive"=1 ORDER BY "id" DESC LIMIT 1;
INSERT INTO "BookCopy" ("code","location","status","isActive","bookId") SELECT 'XH-10-02','B架·玄幻区','AVAILABLE',1,id FROM "Book" WHERE "title"='武动乾坤' AND "isActive"=1 ORDER BY "id" DESC LIMIT 1;
INSERT INTO "BookCopy" ("code","location","status","isActive","bookId") SELECT 'XH-10-03','B架·玄幻区','AVAILABLE',1,id FROM "Book" WHERE "title"='武动乾坤' AND "isActive"=1 ORDER BY "id" DESC LIMIT 1;
INSERT INTO "BookCopy" ("code","location","status","isActive","bookId") SELECT 'XH-10-04','B架·玄幻区','AVAILABLE',1,id FROM "Book" WHERE "title"='武动乾坤' AND "isActive"=1 ORDER BY "id" DESC LIMIT 1;

INSERT INTO "Book" ("title","author","category","color","mark","summary","description","cover","totalStock","availableStock") SELECT '圣墟','辰东','玄幻','green','THE SACRED RUINS','天地异变之后，楚风在新旧文明交错的世界中探索进化与秘境。','故事以世界复苏为背景，将城市生活、异变生灵和古老传承连接起来，逐步展开新的修炼秩序。',NULL,4,4 WHERE NOT EXISTS (SELECT 1 FROM "Book" WHERE "title"='圣墟' AND "isActive"=1);
INSERT INTO "BookCopy" ("code","location","status","isActive","bookId") SELECT 'XH-11-01','C架·玄幻区','AVAILABLE',1,id FROM "Book" WHERE "title"='圣墟' AND "isActive"=1 ORDER BY "id" DESC LIMIT 1;
INSERT INTO "BookCopy" ("code","location","status","isActive","bookId") SELECT 'XH-11-02','C架·玄幻区','AVAILABLE',1,id FROM "Book" WHERE "title"='圣墟' AND "isActive"=1 ORDER BY "id" DESC LIMIT 1;
INSERT INTO "BookCopy" ("code","location","status","isActive","bookId") SELECT 'XH-11-03','C架·玄幻区','AVAILABLE',1,id FROM "Book" WHERE "title"='圣墟' AND "isActive"=1 ORDER BY "id" DESC LIMIT 1;
INSERT INTO "BookCopy" ("code","location","status","isActive","bookId") SELECT 'XH-11-04','C架·玄幻区','AVAILABLE',1,id FROM "Book" WHERE "title"='圣墟' AND "isActive"=1 ORDER BY "id" DESC LIMIT 1;

INSERT INTO "Book" ("title","author","category","color","mark","summary","description","cover","totalStock","availableStock") SELECT '一念永恒','耳根','仙侠玄幻','coral','A WILL ETERNAL','白小纯因求长生进入修仙门派，在一连串奇遇中踏上修行路。','作品以轻松幽默的笔调描写白小纯的门派生活、伙伴关系和修行成长，在诙谐之外铺开仙侠世界。',NULL,4,4 WHERE NOT EXISTS (SELECT 1 FROM "Book" WHERE "title"='一念永恒' AND "isActive"=1);
INSERT INTO "BookCopy" ("code","location","status","isActive","bookId") SELECT 'XH-12-01','C架·玄幻区','AVAILABLE',1,id FROM "Book" WHERE "title"='一念永恒' AND "isActive"=1 ORDER BY "id" DESC LIMIT 1;
INSERT INTO "BookCopy" ("code","location","status","isActive","bookId") SELECT 'XH-12-02','C架·玄幻区','AVAILABLE',1,id FROM "Book" WHERE "title"='一念永恒' AND "isActive"=1 ORDER BY "id" DESC LIMIT 1;
INSERT INTO "BookCopy" ("code","location","status","isActive","bookId") SELECT 'XH-12-03','C架·玄幻区','AVAILABLE',1,id FROM "Book" WHERE "title"='一念永恒' AND "isActive"=1 ORDER BY "id" DESC LIMIT 1;
INSERT INTO "BookCopy" ("code","location","status","isActive","bookId") SELECT 'XH-12-04','C架·玄幻区','AVAILABLE',1,id FROM "Book" WHERE "title"='一念永恒' AND "isActive"=1 ORDER BY "id" DESC LIMIT 1;

INSERT INTO "Book" ("title","author","category","color","mark","summary","description","cover","totalStock","availableStock") SELECT '牧神记','宅猪','玄幻','sand','TALES OF HERDING GODS','大墟少年秦牧走出村落，探索神通、文明与自身命运。','作品从大墟与残老村的独特设定展开，将神话意象、修炼体系和文明兴衰融入秦牧的成长旅程。',NULL,4,4 WHERE NOT EXISTS (SELECT 1 FROM "Book" WHERE "title"='牧神记' AND "isActive"=1);
INSERT INTO "BookCopy" ("code","location","status","isActive","bookId") SELECT 'XH-13-01','C架·玄幻区','AVAILABLE',1,id FROM "Book" WHERE "title"='牧神记' AND "isActive"=1 ORDER BY "id" DESC LIMIT 1;
INSERT INTO "BookCopy" ("code","location","status","isActive","bookId") SELECT 'XH-13-02','C架·玄幻区','AVAILABLE',1,id FROM "Book" WHERE "title"='牧神记' AND "isActive"=1 ORDER BY "id" DESC LIMIT 1;
INSERT INTO "BookCopy" ("code","location","status","isActive","bookId") SELECT 'XH-13-03','C架·玄幻区','AVAILABLE',1,id FROM "Book" WHERE "title"='牧神记' AND "isActive"=1 ORDER BY "id" DESC LIMIT 1;
INSERT INTO "BookCopy" ("code","location","status","isActive","bookId") SELECT 'XH-13-04','C架·玄幻区','AVAILABLE',1,id FROM "Book" WHERE "title"='牧神记' AND "isActive"=1 ORDER BY "id" DESC LIMIT 1;

INSERT INTO "Book" ("title","author","category","color","mark","summary","description","cover","totalStock","availableStock") SELECT '吞噬星空','我吃西红柿','科幻玄幻','blue','SWALLOWED STAR','灾变后的地球上，罗峰在武者道路与星际探索中不断成长。','作品融合末世生存、武者修炼与宇宙文明，讲述主角从地球走向星空、面对更广阔世界的历程。',NULL,4,4 WHERE NOT EXISTS (SELECT 1 FROM "Book" WHERE "title"='吞噬星空' AND "isActive"=1);
INSERT INTO "BookCopy" ("code","location","status","isActive","bookId") SELECT 'XH-14-01','C架·玄幻区','AVAILABLE',1,id FROM "Book" WHERE "title"='吞噬星空' AND "isActive"=1 ORDER BY "id" DESC LIMIT 1;
INSERT INTO "BookCopy" ("code","location","status","isActive","bookId") SELECT 'XH-14-02','C架·玄幻区','AVAILABLE',1,id FROM "Book" WHERE "title"='吞噬星空' AND "isActive"=1 ORDER BY "id" DESC LIMIT 1;
INSERT INTO "BookCopy" ("code","location","status","isActive","bookId") SELECT 'XH-14-03','C架·玄幻区','AVAILABLE',1,id FROM "Book" WHERE "title"='吞噬星空' AND "isActive"=1 ORDER BY "id" DESC LIMIT 1;
INSERT INTO "BookCopy" ("code","location","status","isActive","bookId") SELECT 'XH-14-04','C架·玄幻区','AVAILABLE',1,id FROM "Book" WHERE "title"='吞噬星空' AND "isActive"=1 ORDER BY "id" DESC LIMIT 1;

INSERT INTO "Book" ("title","author","category","color","mark","summary","description","cover","totalStock","availableStock") SELECT '全职法师','乱','奇幻玄幻','green','QUANZHI FASHI','莫凡进入魔法世界，以多系魔法能力迎接校园与城市中的挑战。','故事采用现代城市与魔法体系结合的设定，围绕学校历练、妖魔危机和团队成长展开。',NULL,4,4 WHERE NOT EXISTS (SELECT 1 FROM "Book" WHERE "title"='全职法师' AND "isActive"=1);
INSERT INTO "BookCopy" ("code","location","status","isActive","bookId") SELECT 'XH-15-01','C架·玄幻区','AVAILABLE',1,id FROM "Book" WHERE "title"='全职法师' AND "isActive"=1 ORDER BY "id" DESC LIMIT 1;
INSERT INTO "BookCopy" ("code","location","status","isActive","bookId") SELECT 'XH-15-02','C架·玄幻区','AVAILABLE',1,id FROM "Book" WHERE "title"='全职法师' AND "isActive"=1 ORDER BY "id" DESC LIMIT 1;
INSERT INTO "BookCopy" ("code","location","status","isActive","bookId") SELECT 'XH-15-03','C架·玄幻区','AVAILABLE',1,id FROM "Book" WHERE "title"='全职法师' AND "isActive"=1 ORDER BY "id" DESC LIMIT 1;
INSERT INTO "BookCopy" ("code","location","status","isActive","bookId") SELECT 'XH-15-04','C架·玄幻区','AVAILABLE',1,id FROM "Book" WHERE "title"='全职法师' AND "isActive"=1 ORDER BY "id" DESC LIMIT 1;

INSERT INTO "Book" ("title","author","category","color","mark","summary","description","cover","totalStock","availableStock") SELECT '诡秘之主','爱潜水的乌贼','奇幻玄幻','coral','LORD OF THE MYSTERIES','克莱恩来到蒸汽与神秘力量并存的世界，循着线索探索非凡途径。','作品融合维多利亚风格、秘密组织与超凡序列，以层层递进的调查和世界谜团构成独特奇幻冒险。',NULL,4,4 WHERE NOT EXISTS (SELECT 1 FROM "Book" WHERE "title"='诡秘之主' AND "isActive"=1);
INSERT INTO "BookCopy" ("code","location","status","isActive","bookId") SELECT 'XH-16-01','D架·玄幻区','AVAILABLE',1,id FROM "Book" WHERE "title"='诡秘之主' AND "isActive"=1 ORDER BY "id" DESC LIMIT 1;
INSERT INTO "BookCopy" ("code","location","status","isActive","bookId") SELECT 'XH-16-02','D架·玄幻区','AVAILABLE',1,id FROM "Book" WHERE "title"='诡秘之主' AND "isActive"=1 ORDER BY "id" DESC LIMIT 1;
INSERT INTO "BookCopy" ("code","location","status","isActive","bookId") SELECT 'XH-16-03','D架·玄幻区','AVAILABLE',1,id FROM "Book" WHERE "title"='诡秘之主' AND "isActive"=1 ORDER BY "id" DESC LIMIT 1;
INSERT INTO "BookCopy" ("code","location","status","isActive","bookId") SELECT 'XH-16-04','D架·玄幻区','AVAILABLE',1,id FROM "Book" WHERE "title"='诡秘之主' AND "isActive"=1 ORDER BY "id" DESC LIMIT 1;

INSERT INTO "Book" ("title","author","category","color","mark","summary","description","cover","totalStock","availableStock") SELECT '大奉打更人','卖报小郎君','玄幻','sand','NIGHTWATCHER','许七安穿越到大奉王朝，凭借现代思维卷入奇案与超凡世界。','作品把探案、朝堂、武道和奇幻设定结合起来，以案件推动主线，也穿插轻松鲜活的人物互动。',NULL,4,4 WHERE NOT EXISTS (SELECT 1 FROM "Book" WHERE "title"='大奉打更人' AND "isActive"=1);
INSERT INTO "BookCopy" ("code","location","status","isActive","bookId") SELECT 'XH-17-01','D架·玄幻区','AVAILABLE',1,id FROM "Book" WHERE "title"='大奉打更人' AND "isActive"=1 ORDER BY "id" DESC LIMIT 1;
INSERT INTO "BookCopy" ("code","location","status","isActive","bookId") SELECT 'XH-17-02','D架·玄幻区','AVAILABLE',1,id FROM "Book" WHERE "title"='大奉打更人' AND "isActive"=1 ORDER BY "id" DESC LIMIT 1;
INSERT INTO "BookCopy" ("code","location","status","isActive","bookId") SELECT 'XH-17-03','D架·玄幻区','AVAILABLE',1,id FROM "Book" WHERE "title"='大奉打更人' AND "isActive"=1 ORDER BY "id" DESC LIMIT 1;
INSERT INTO "BookCopy" ("code","location","status","isActive","bookId") SELECT 'XH-17-04','D架·玄幻区','AVAILABLE',1,id FROM "Book" WHERE "title"='大奉打更人' AND "isActive"=1 ORDER BY "id" DESC LIMIT 1;

INSERT INTO "Book" ("title","author","category","color","mark","summary","description","cover","totalStock","availableStock") SELECT '将夜','猫腻','玄幻','blue','EVER NIGHT','边城少年宁缺在动荡世道中成长，寻找身世并走向修行世界。','作品融合王朝风云、书院求学与修行冒险，以宁缺和伙伴们的经历探讨选择、信念与命运。',NULL,4,4 WHERE NOT EXISTS (SELECT 1 FROM "Book" WHERE "title"='将夜' AND "isActive"=1);
INSERT INTO "BookCopy" ("code","location","status","isActive","bookId") SELECT 'XH-18-01','D架·玄幻区','AVAILABLE',1,id FROM "Book" WHERE "title"='将夜' AND "isActive"=1 ORDER BY "id" DESC LIMIT 1;
INSERT INTO "BookCopy" ("code","location","status","isActive","bookId") SELECT 'XH-18-02','D架·玄幻区','AVAILABLE',1,id FROM "Book" WHERE "title"='将夜' AND "isActive"=1 ORDER BY "id" DESC LIMIT 1;
INSERT INTO "BookCopy" ("code","location","status","isActive","bookId") SELECT 'XH-18-03','D架·玄幻区','AVAILABLE',1,id FROM "Book" WHERE "title"='将夜' AND "isActive"=1 ORDER BY "id" DESC LIMIT 1;
INSERT INTO "BookCopy" ("code","location","status","isActive","bookId") SELECT 'XH-18-04','D架·玄幻区','AVAILABLE',1,id FROM "Book" WHERE "title"='将夜' AND "isActive"=1 ORDER BY "id" DESC LIMIT 1;

INSERT INTO "Book" ("title","author","category","color","mark","summary","description","cover","totalStock","availableStock") SELECT '元尊','天蚕土豆','玄幻','green','YUAN ZUN','周元为夺回失去的机缘踏上修炼之途，在困境中重塑自身力量。','作品围绕源气修炼与王朝背景展开，描写周元在学院、宗门和大陆历练中的成长与竞争。',NULL,4,4 WHERE NOT EXISTS (SELECT 1 FROM "Book" WHERE "title"='元尊' AND "isActive"=1);
INSERT INTO "BookCopy" ("code","location","status","isActive","bookId") SELECT 'XH-19-01','D架·玄幻区','AVAILABLE',1,id FROM "Book" WHERE "title"='元尊' AND "isActive"=1 ORDER BY "id" DESC LIMIT 1;
INSERT INTO "BookCopy" ("code","location","status","isActive","bookId") SELECT 'XH-19-02','D架·玄幻区','AVAILABLE',1,id FROM "Book" WHERE "title"='元尊' AND "isActive"=1 ORDER BY "id" DESC LIMIT 1;
INSERT INTO "BookCopy" ("code","location","status","isActive","bookId") SELECT 'XH-19-03','D架·玄幻区','AVAILABLE',1,id FROM "Book" WHERE "title"='元尊' AND "isActive"=1 ORDER BY "id" DESC LIMIT 1;
INSERT INTO "BookCopy" ("code","location","status","isActive","bookId") SELECT 'XH-19-04','D架·玄幻区','AVAILABLE',1,id FROM "Book" WHERE "title"='元尊' AND "isActive"=1 ORDER BY "id" DESC LIMIT 1;

INSERT INTO "Book" ("title","author","category","color","mark","summary","description","cover","totalStock","availableStock") SELECT '我欲封天','耳根','仙侠玄幻','coral','I SHALL SEAL THE HEAVENS','孟浩在修真世界中历经宗门与天地磨炼，追寻属于自己的大道。','作品以孟浩的修行经历串联宗门、秘境和天地变迁，兼有热血冒险与鲜明幽默感。',NULL,4,4 WHERE NOT EXISTS (SELECT 1 FROM "Book" WHERE "title"='我欲封天' AND "isActive"=1);
INSERT INTO "BookCopy" ("code","location","status","isActive","bookId") SELECT 'XH-20-01','D架·玄幻区','AVAILABLE',1,id FROM "Book" WHERE "title"='我欲封天' AND "isActive"=1 ORDER BY "id" DESC LIMIT 1;
INSERT INTO "BookCopy" ("code","location","status","isActive","bookId") SELECT 'XH-20-02','D架·玄幻区','AVAILABLE',1,id FROM "Book" WHERE "title"='我欲封天' AND "isActive"=1 ORDER BY "id" DESC LIMIT 1;
INSERT INTO "BookCopy" ("code","location","status","isActive","bookId") SELECT 'XH-20-03','D架·玄幻区','AVAILABLE',1,id FROM "Book" WHERE "title"='我欲封天' AND "isActive"=1 ORDER BY "id" DESC LIMIT 1;
INSERT INTO "BookCopy" ("code","location","status","isActive","bookId") SELECT 'XH-20-04','D架·玄幻区','AVAILABLE',1,id FROM "Book" WHERE "title"='我欲封天' AND "isActive"=1 ORDER BY "id" DESC LIMIT 1;
