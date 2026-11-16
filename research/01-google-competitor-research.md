# Bigshark 前期调研 01：悉尼卫浴翻新网站(Google 前两页)

调研日期：2026 年 11 月 14 日。搜索在悉尼本机用 Chrome 访问 google.com.au 完成，结果按本机位置本地化。

## 结论

1. **Google 前两页的 14 家卫浴翻新公司，没有一家手机端速度合格。** Lighthouse 速度评分中位数 63，没有一家到 90；最大内容出现时间(LCP)中位数 8.8 秒，只有 2 家在 2.5 秒以内。
2. **视觉上高度雷同。** 多数首页是"深色照片铺满 + 白色居中大标题 + 一个按钮"。看起来最专业的三家(Hills、Empire、Monument)共同点是：首屏就给出价格或询盘表单，并列出三条承诺。
3. **"排屋 + 卫浴"这个组合没有人认真做。** 搜 Newtown 排在前面的是带展厅的厨卫公司，页面是换区名的模板；搜排屋排在前面的是做加建的公司和建筑师事务所。14 家悉尼头部网站里只有 2 家提到 terrace。
4. **简单的个人网站也能上第二页。** Peter's Bathroom Renovation and Tiling 首页只有 582 个词、4 张图、没有表单，排在第二页，Lighthouse SEO 100。
5. **访问量拿不到。** Similarweb 对 14 家都没有访问量数字，只有 4 家有澳洲排名。

## 数据范围

| 搜索词 | 页数 | 自然结果 | 进入本次测试的公司网站 |
|---|---|---|---|
| bathroom renovations sydney | 2 | 16 | 14(去掉 Houzz 和 Reddit) |
| bathroom renovations newtown | 第 1 页 | 9 | 9 |
| terrace house bathroom renovation sydney | 2 | 17 | 6(只取排屋相关的公司) |

每个网站做了三件事：Lighthouse 手机端测试 1 次、首页桌面端截图、抓取渲染后的首页内容。原始列表在 `research/serp/results.json`，汇总在 `research/audit/summary.json`，截图在 `research/audit/screens/`，对照图在 `research/audit/sheets/`。

## 一、悉尼主词：前两页 14 家

"专业感"一列是我按用户视角(布局、风格、色调、内容)看截图和文案后的主观判断，不是测量值。

| 位置 | 网站 | 速度 | SEO | LCP | 首页大小 | 首页词数 | 首屏风格 | 专业感 |
|---|---|---|---|---|---|---|---|---|
| 1-1 | passionbuilt.com.au | 87 | 100 | 2.6 秒 | 1.4 MB | 1,400 | 白底、紫色品牌、大幅卫浴照片 | 中 |
| 1-2 | vividbathrooms.com.au | 52 | 92 | 16.3 秒 | 10.5 MB | 1,829 | 照片上压一块青绿色标题框，Google 5.0 徽章 | 中 |
| 1-3 | sydneyhomebathroomrenovations.com.au | 47 | 92 | 14.0 秒 | 6.9 MB | 2,402 | 黑白房屋照片、手写体副标题 | 中偏弱 |
| 1-4 | crystalbathrooms.com.au | 51 | 85 | 3.4 秒 | 24.1 MB | 1,739 | 深色、品牌感强，但进站先弹促销窗 | 中偏强 |
| 1-5 | monumentbathrooms.com.au | 67 | 77 | 4.5 秒 | 2.4 MB | 2,751 | 灰色照片、大写标题、"$19,990 起"标签 | 强 |
| 1-6 | bathroomrenovationsydney.sydney | 65 | 100 | 11.9 秒 | 1.8 MB | 1,233 | 洋红色点缀、元素拥挤，显旧 | 弱 |
| 2-7 | nutrend.net.au | 61 | 92 | 13.6 秒 | 6.3 MB | 1,604 | 黑色导航、暖色照片 | 中 |
| 2-8 | hillsbathroomrenos.com.au | 88 | 100 | 2.2 秒 | 1.1 MB | 2,217 | 左标题右表单、"20 年"和"150+ 五星评价" | 强 |
| 2-9 | avantebathrooms.com.au | 72 | 91 | 8.7 秒 | 1.3 MB | 439 | 十多年前的版式 | 弱 |
| 2-10 | bathroomrenovationswesternsydney.com.au | 59 | 100 | 8.9 秒 | 1.9 MB | 1,488 | 深色照片、居中标题，内容少 | 中偏弱 |
| 2-12 | precisionbathroomrenovations.com.au | 59 | 85 | 30.9 秒 | 6.4 MB | 1,823 | 截图时首屏空白，没加载出来 | 弱 |
| 2-13 | totalbathroomrenos.com.au | 59 | 92 | 24.8 秒 | 9.8 MB | 1,932 | 蓝色、2024 和 2025 奖章 | 中 |
| 2-15 | eastsydneybathrooms.com.au | 70 | 100 | 8.0 秒 | 1.9 MB | 582 | 极简模板，个人经营 | 弱 |
| 2-16 | empirebathrooms.com.au | 77 | 92 | 2.1 秒 | 2.2 MB | 2,213 | 深色照片、一句情绪化标题、三条承诺 | 强 |

### SEO 上的共同做法

- **标题都带"Bathroom Renovations Sydney"**：14 家里 12 家的页面标题含 Sydney，H1 基本与标题一致。
- **首页写得长**：词数中位数约 1,800。
- **区域页是标配**：14 家里 11 家首页链到区域或地点页，Hills 最多，28 个。这是按链接地址里的地名粗略统计的，可能有误差。
- **结构化数据普遍有**：14 家里 12 家带，常见的是面包屑、评分、常见问题。

### 14 家首页出现的信任内容

| 内容 | 出现的家数 |
|---|---|
| 质保或保证 | 9 |
| 从业年数 | 9 |
| 提到公寓或 strata | 9 |
| 提到防水 | 9 |
| 标出价格 | 8 |
| 牌照号 | 7 |
| 提到 Google 评价 | 6 |
| 固定价格 | 6 |
| ABN | 6 |
| 前后对比 | 4 |
| 展厅 | 4 |
| 提到 terrace | 2 |
| 提到 heritage | 2 |
| 3D 设计 | 1 |

### 值得记住的同行文案(原文)

- 5 Star Bathrooms：首屏 "Complete bathroom renovations from $21,999."，副标题 "One licensed builder, one project manager, one number that doesn't move."
- Monument：副标题以 "Tired of blowout budgets, dodgy trades, and endless delays?" 开头，主打 "$500/day Delay Compensation Guarantee"。
- Empire：标题 "Your bathroom should feel like the best room in the house."
- Passion Built：首页列出 5 个牌照号(builder、plumber、electrician、waterproofer 等)和 "10 YEAR WARRANTY GUARANTEED"。
- Vivid：常见问题里直接给价格，"$32,000 to $50,000" 为一般整体翻新。

## 二、访问量

| 网站 | Similarweb 访问量 | Similarweb 澳洲排名 |
|---|---|---|
| nutrend.net.au | n/a | 第 176,793 |
| crystalbathrooms.com.au | n/a | 第 237,545 |
| passionbuilt.com.au | n/a | 第 269,670 |
| sydneyhomebathroomrenovations.com.au | n/a | 第 289,604 |
| 其余 10 家 | n/a | n/a |

- Similarweb 是估算，不是网站自己的统计。n/a 表示它没有数据，通常因为访问量太小。
- 排名数字越小表示访问量越大，只能用来比较这四家的相对大小。
- 地图结果里看到的 Google 评价数可以作为另一个参考：Fine Touch Group 216 条、Luke's Renovations 198 条、Mr and Mrs Elias 107 条、Clearview 78 条、Avante 58 条、JY Renovations 37 条、Peter's 30 条。
- 投放 Google 广告的有：Beloro、Evolve、Novale、Nu-Trend、RJG、Fascon、JY、SiteProjects、Startbuild、Crystal、Absolute Build。

## 三、Newtown 和排屋方向

### 搜 "bathroom renovations newtown" 第 1 页

| 位置 | 网站 | 速度 | SEO | LCP | 类型和首屏 |
|---|---|---|---|---|---|
| 1-1 | uniquebathandkitchens.com.au | 47 | 100 | 19.9 秒 | 厨卫公司，黑色、奢华路线 |
| 1-2 | inhausliving.com.au | 89 | 100 | 1.1 秒 | 高端翻新和新建，黑白、极简 |
| 1-3 | yourwaydesign.com.au | 77 | 85 | 2.1 秒 | 带展厅，墨绿加黄色 |
| 1-4 | empiretiles.com.au | 57 | 92 | 14.5 秒 | 瓷砖店兼翻新，粉色底、红色按钮 |
| 1-5 | novale.com.au | 54 | 92 | 15.9 秒 | 翻新公司，白色、衬线字体 |
| 1-6 | mb9.com.au | 69 | 92 | 6.0 秒 | 厨卫公司，深灰 |
| 1-7 | starceramics.com.au | 56 | 85 | 2.5 秒 | 瓷砖店兼翻新，截图时首屏空白 |
| 1-8 | 5starbathrooms.com.au | 58 | 100 | 14.2 秒 | 套餐定价，深蓝加黄色，首屏报价 |
| 1-9 | originbathrooms.com.au | 43 | 100 | 6.1 秒 | 厨卫公司，白色、蓝色按钮 |

- **9 家里 7 家提到展厅，只有 2 家提到 terrace。** 这些是有店面的团队，正是 Bigshark 要在高端里竞争的对象。
- **区域页是模板。** Inhaus Living 的 Newtown 页面标题是 "Newtown's Best Bathroom Renovations"，但关于 Newtown 的内容只有两句，约 30 个展示项目里没有一个在 Newtown。

### 搜 "terrace house bathroom renovation sydney"

| 位置 | 网站 | 速度 | SEO | 做什么 |
|---|---|---|---|---|
| 1-1 | sydneyrenovationshire.com.au | 49 | 85 | 高端翻新，暖色室内大图 |
| 1-2 | statenprojects.com.au | 70 | 100 | 卫浴和厨房翻新，排上来的是 Leichhardt 区域页 |
| 1-3 | specialterracehouse.com.au | 57 | 85 | 排屋加建专家，20 多年，版式旧、有错字 |
| 1-5 | tayronprojects.com.au | 67 | 100 | 翻新公司，进站弹出表单 |
| 1-6 | domushomes.com.au | 63 | 92 | 豪宅建筑商，排上来的是一篇博客 |
| 2-10 | terracetransformations.com.au | 46 | 92 | 建筑师事务所的排屋专项，米色、衬线字体 |

- **做排屋的不做卫浴，做卫浴的不讲排屋。** Special Terrace House 主营阁楼和加建；Terrace Transformations 是建筑师主导的整体改造，只说了 "narrow proportions, shared walls, limited access to light"。
- **没有一家把排屋卫浴的具体难点讲清楚**：窄门窄楼梯怎么进材料、老管线、地面不平、与邻居共墙、遗产保护限制。

## 四、低端参照

- **个人接活平台**：参照页面是今日悉尼的装修建筑分类 `https://www.sydneytoday.com/decoration_building`。该网站有 Cloudflare 的人机验证，自动访问被拦截(HTTP 403，页面显示 "Just a moment...")，所以上面的广告还没有统计。等拿到手动保存的页面后补充，保存位置是 `research/lowend/saved/`。
- **有网站的个人经营者**：Peter's Bathroom Renovation and Tiling 是第二页里唯一明显的个人经营网站。首页 582 个词、4 张图、没有表单、电话不能点击拨打，但有 30 条 Google 评价，评分 5.0。

### 没有网站的个人从业者怎么接活

已确认低端从业者基本没有网站，这一点不再求证。下面是他们的接活渠道，按证据强弱分开。

| 渠道 | 怎么运作 | 证据 |
|---|---|---|
| 口碑和回头客 | 老客户、邻居、朋友介绍 | NSW Fair Trading 2014 年的调查：44% 的受访者认为口碑是找工人最好的信息来源。数据较旧 |
| Google 商家资料 | 不需要网站，填电话即可出现在地图结果里，靠评价数量排前 | Google 官方规定：提供电话或网站二选一即可。本次搜索的地图结果里有 Peter's(30 条评价)、Luke's Renovations(198 条评价)这类以个人名字命名的商家 |
| hipages 等接单平台 | 按月付费加按线索付费，一条线索最多发给 3 家 | 月费 $139–$649；单条线索估计 $25–$80(What's The Damage，2026 年 11 月) |
| Airtasker | 客户发任务，工人报价，成交后平台抽佣 | 抽佣比例未能核实，官方帮助页拒绝访问 |
| 今日悉尼分类广告 | 华人社区的分类信息，发帖留电话和微信 | 页面被人机验证拦截，没有数据 |
| 微信群、小红书、Facebook 群组 | 发施工照片和视频，私信成交 | 没有找到可核实的数据 |

这些渠道的共同点：客户看到的只有一个名字、一个电话和几张照片，无法核实牌照、合同和过往案例，也没法被"排屋卫浴翻新 Newtown"这类具体搜索找到。Bigshark 的网站不是替代这些渠道，而是给它们一个落点：别人介绍、平台上看到、微信里转发之后，客户有一个地方可以看案例、看资质、填表单。

## 五、对 Bigshark 定位和风格的建议

以下是我根据上面的数据给出的建议，不是调研直接得出的事实。

### 定位

- **一句话**：做困难卫浴翻新的那个人。排屋、老房、窄空间，从设计到验收只对接他一个。
- **对低端**：有完整的网站、真实案例、牌照和合同信息，这些个人接活者都没有。
- **对高端**：没有展厅，但有他们没有的东西：排屋卫浴的真实案例，以及设计、审批、施工由同一个人负责。

### 风格(按用户视角的四个维度)

| 维度 | 同行普遍做法 | Bigshark 建议 |
|---|---|---|
| 布局 | 首屏一张铺满的照片加居中标题，往下是很长的堆叠内容 | 首屏左边一句话加报价起点，右边一张真实案例照片；页面短，一屏讲一件事 |
| 风格 | 模板感强，弹窗、徽章、促销条多 | 不放弹窗和促销条；用大幅真实工地照片和前后对比 |
| 色调 | 深色压图，强调色集中在青绿、蓝、橙 | 浅色底、深色字、只用一个强调色，避开青绿和橙 |
| 内容 | "luxury""dream"这类形容词，关键词堆砌 | 用具体数字和他本人的口吻：几周、多少钱、哪条街、遇到什么问题、怎么解决 |

### 内容结构

1. **卫浴翻新为主**：价格分档、施工流程、牌照和合同说明。
2. **困难案例为主推**：Newtown 排屋卫浴，写清难点和解决办法。
3. **整屋推倒重建为辅**：一个介绍页，放 Ryde 纪录成交案例，作用是证明能力。
4. **功能只有三样**：询盘表单、邮件发送、少量界面动效。不做 CRM 和后台。

### 可以直接赢的地方

- **速度**：29 家里没有一家手机端速度到 90。
- **Newtown 排屋内容**：现有页面是模板，真实案例就能区别开。
- **首屏说清价格和承诺**：看起来最专业的三家都这样做，但多数同行没有。

## 局限

- 每个网站只测了 1 次 Lighthouse，是在一台 Mac 上模拟手机的实验室数据，有波动。
- 只看了首页，没有逐个看内页。
- "专业感"和风格描述是我的主观判断。
- Google 结果会随时间、位置和登录状态变化，这是 2026 年 11 月 14 日悉尼一台电脑上未登录时的结果。
- Google 隐藏了结果的真实链接，Newtown 和排屋两组我测的是各网站的首页，不是实际排上来的那个内页。
