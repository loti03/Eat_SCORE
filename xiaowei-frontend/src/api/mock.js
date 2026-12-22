/**
 * 校味 · 前端本地 Mock 数据层
 * 作用：甲（后端）尚未就绪时，乙（前端）可独立开发、演示与自测；接口路径与字段严格遵循《接口契约对齐表.md》。
 * 后端就绪后，只需把 api/index.js 的 USE_MOCK 置为 false，业务代码无需改动。
 * 数据持久化到 localStorage，注册 / 点评 / 删除 / 上下架在刷新后仍然保留，便于演示。
 */

const DB_KEY = 'xiaowei_mock_db_v1'

/** 30 道菜（按 6 个档口各 5 道，顺序与图片文件名严格一致） */
const DISH_SEED = [
  // 1 川湘热菜档
  [1, '麻辣香锅', 18.00, '01麻辣香锅.png', '川湘热菜档招牌，荤素自由搭配，中辣鲜香、分量十足。可选微辣 / 中辣 / 特辣，配菜每日新鲜供应。'],
  [1, '水煮肉片', 22.00, '02水煮肉片.png', '精选里脊肉，麻辣鲜香、肉片滑嫩，铺底豆芽与青菜，热油泼香。'],
  [1, '辣子鸡', 24.00, '03辣子鸡.png', '鸡块炸至外酥里嫩，与干辣椒同炒，麻辣干香，越嚼越有味。'],
  [1, '干煸四季豆', 12.00, '04干煸四季豆.png', '四季豆煸至虎皮，配肉末与芽菜，干香下饭。'],
  [1, '剁椒鱼头', 28.00, '05剁椒鱼头.png', '胖头鱼头配自制剁椒清蒸，鲜辣入味，汤汁拌面一绝。'],
  // 2 米饭主食档
  [2, '红烧肉盖饭', 16.00, '06红烧肉盖饭.png', '五花肉慢炖至软糯，酱香浓郁，配时蔬与米饭，经典不腻。'],
  [2, '扬州炒饭', 14.00, '07扬州炒饭.png', '粒粒分明，配鸡蛋、火腿、虾仁与青豆，锅气十足。'],
  [2, '石锅拌饭', 17.00, '08石锅拌饭.png', '石锅焖出锅巴，配时蔬、煎蛋与韩式辣酱，拌匀香气扑鼻。'],
  [2, '煲仔饭', 19.00, '09煲仔饭.png', '砂锅慢煲，腊味油润，底部金黄锅巴酥脆，淋专用酱汁。'],
  [2, '咖喱牛肉饭', 20.00, '10咖喱牛肉饭.png', '牛腩炖至软烂，咖喱香浓微甜，浇在热米饭上十分满足。'],
  // 3 面食档
  [3, '兰州牛肉面', 13.00, '11兰州牛肉面.png', '一清二白三红四绿五黄，汤头清澈醇厚，面条筋道，配牛肉片与香菜。'],
  [3, '炸酱面', 12.00, '12炸酱面.png', '手擀面配肉末炸酱与黄瓜丝，酱香浓郁，拌开即食。'],
  [3, '刀削面', 14.00, '13刀削面.png', '现削面叶外滑内筋，配番茄鸡蛋卤或肉臊，汤鲜面香。'],
  [3, '干炒牛河', 16.00, '14干炒牛河.png', '河粉爽滑不碎，牛肉嫩滑，豆芽脆爽，镬气十足。'],
  [3, '螺蛳粉', 15.00, '15螺蛳粉.png', '酸笋、腐竹、花生、酸豆角齐全，汤底酸辣鲜香，辨识度满分。'],
  // 4 风味小吃档
  [4, '小笼包', 10.00, '16小笼包.png', '皮薄馅足，汤汁鲜美，轻轻咬开先喝汤，配姜丝醋更地道。'],
  [4, '煎饼果子', 8.00, '17煎饼果子.png', '现摊绿豆面皮，夹薄脆与鸡蛋，刷甜面酱，葱香四溢。'],
  [4, '肉夹馍', 11.00, '18肉夹馍.png', '白吉馍外酥内软，夹腊汁肉，肥瘦相间，一口满足。'],
  [4, '章鱼小丸子', 12.00, '19章鱼小丸子.png', '外皮微脆内里软糯，含真实章鱼粒，淋木鱼花与照烧酱。'],
  [4, '炸鸡排', 13.00, '20炸鸡排.png', '整块鸡胸现炸，外酥里嫩，撒椒盐或辣椒粉，趁热最香。'],
  // 5 汤品粥点档
  [5, '番茄蛋汤', 6.00, '21番茄蛋汤.png', '番茄熬出沙，蛋花细嫩，酸甜开胃，清淡解腻。'],
  [5, '冬瓜排骨汤', 12.00, '22冬瓜排骨汤.png', '排骨慢炖，冬瓜清甜软糯，汤色清亮，暖胃舒服。'],
  [5, '皮蛋瘦肉粥', 9.00, '23皮蛋瘦肉粥.png', '米粒熬至绵密，皮蛋溏心、肉丝细嫩，撒葱花与胡椒。'],
  [5, '韭菜水饺', 11.00, '24韭菜水饺.png', '现包水饺，韭菜鸡蛋馅鲜香，皮薄有嚼劲，配醋碟。'],
  [5, '银耳莲子羹', 8.00, '25银耳莲子羹.png', '银耳炖出胶质，莲子绵软，清甜润燥，冷热皆宜。'],
  // 6 甜品饮品档
  [6, '珍珠奶茶', 9.00, '26珍珠奶茶.png', '红茶奶香顺滑，珍珠Q弹有嚼劲，甜度可选，人气常青款。'],
  [6, '杨枝甘露', 14.00, '27杨枝甘露.png', '芒果与西柚果肉饱满，椰奶清甜，冰镇后口感更佳。'],
  [6, '红豆双皮奶', 11.00, '28红豆双皮奶.png', '奶皮厚实嫩滑，红豆绵密，甜而不腻，入口即化。'],
  [6, '草莓圣代', 13.00, '29草莓圣代.png', '香草冰淇淋叠加新鲜草莓酱，酸甜清爽，颜值在线。'],
  [6, '抹茶蛋糕', 15.00, '30抹茶蛋糕.png', '宇治抹茶风味，蛋糕体松软，奶油轻盈微苦回甘。']
]

/** 6 个档口（封面图对应 6 张分类合成图） */
const STALL_SEED = [
  { id: 1, name: '川湘热菜档', location: '一楼', description: '一楼东侧 · 麻辣香锅 / 水煮肉片 / 辣子鸡，鲜辣过瘾，人气常驻榜首。', coverImage: 'images/川湘热菜.png', adminId: 2, createTime: '2026-09-01 10:00:00' },
  { id: 2, name: '米饭主食档', location: '一楼', description: '一楼西侧 · 红烧肉盖饭 / 扬州炒饭 / 石锅拌饭，分量足出餐快。', coverImage: 'images/米饭主食.png', adminId: 3, createTime: '2026-09-01 10:00:00' },
  { id: 3, name: '面食档', location: '二楼', description: '二楼东侧 · 兰州牛肉面 / 螺蛳粉 / 刀削面，现煮现捞，汤鲜面劲。', coverImage: 'images/面食.png', adminId: 4, createTime: '2026-09-01 10:00:00' },
  { id: 4, name: '风味小吃档', location: '二楼', description: '二楼西侧 · 小笼包 / 煎饼果子 / 肉夹馍，课间加餐好去处。', coverImage: 'images/风味小吃.png', adminId: 5, createTime: '2026-09-01 10:00:00' },
  { id: 5, name: '汤品粥点档', location: '三楼', description: '三楼东侧 · 番茄蛋汤 / 皮蛋瘦肉粥 / 银耳莲子羹，清淡暖胃。', coverImage: 'images/汤品粥点.png', adminId: 6, createTime: '2026-09-01 10:00:00' },
  { id: 6, name: '甜品饮品档', location: '三楼', description: '三楼西侧 · 珍珠奶茶 / 杨枝甘露 / 抹茶蛋糕，饭后一点甜。', coverImage: 'images/甜品饮品.png', adminId: 7, createTime: '2026-09-01 10:00:00' }
]

/** 预置账号：1 个超级管理员 + 6 个档口管理员 + 若干普通学生，密码统一 123456 */
const USER_SEED = [
  { id: 1, username: 'admin001', password: '123456', nickname: '平台管理员', role: 'SUPER_ADMIN', phone: '13800000001', createTime: '2026-09-01 09:00:00' },
  { id: 2, username: 'stall01', password: '123456', nickname: '川湘张师傅', role: 'STALL_ADMIN', phone: '13800000002', createTime: '2026-09-01 09:10:00' },
  { id: 3, username: 'stall02', password: '123456', nickname: '米饭店李姐', role: 'STALL_ADMIN', phone: '13800000003', createTime: '2026-09-01 09:10:00' },
  { id: 4, username: 'stall03', password: '123456', nickname: '面食王师傅', role: 'STALL_ADMIN', phone: '13800000004', createTime: '2026-09-01 09:10:00' },
  { id: 5, username: 'stall04', password: '123456', nickname: '小吃陈阿姨', role: 'STALL_ADMIN', phone: '13800000005', createTime: '2026-09-01 09:10:00' },
  { id: 6, username: 'stall05', password: '123456', nickname: '粥点赵师傅', role: 'STALL_ADMIN', phone: '13800000006', createTime: '2026-09-01 09:10:00' },
  { id: 7, username: 'stall06', password: '123456', nickname: '甜品林店长', role: 'STALL_ADMIN', phone: '13800000007', createTime: '2026-09-01 09:10:00' },
  { id: 8, username: 'stu001', password: '123456', nickname: '小鹿同学', role: 'STUDENT', phone: '13900000001', createTime: '2026-09-05 09:00:00' },
  { id: 9, username: 'stu002', password: '123456', nickname: '阿泽', role: 'STUDENT', phone: '13900000002', createTime: '2026-09-05 09:00:00' },
  { id: 10, username: 'stu003', password: '123456', nickname: '橘子汽水', role: 'STUDENT', phone: '13900000003', createTime: '2026-09-06 09:00:00' },
  { id: 11, username: 'stu004', password: '123456', nickname: '不吃香菜', role: 'STUDENT', phone: '13900000004', createTime: '2026-09-06 09:00:00' },
  { id: 12, username: 'stu005', password: '123456', nickname: '早八人', role: 'STUDENT', phone: '13900000005', createTime: '2026-09-07 09:00:00' }
]

/** 生成点评种子：分布在一日不同时段（供 C01 避高峰推算），评分 1~5 混合 */
function buildReviewSeed() {
  const templates = [
    [1, 8, '小鹿同学', 5, '中辣刚刚好，配菜新鲜，分量也足，每次来食堂都点这份！强烈推荐。', '谢谢支持，下次可以试试微麻口味，同样很受欢迎～'],
    [1, 12, '阿泽', 4, '味道好、出餐快，就是稍微有点油，总体还是推荐的。', ''],
    [1, 12, '橘子汽水', 5, '12 点来居然不用排太久，香锅现炒很入味，室友都说好吃。', ''],
    [1, 12, '不吃香菜', 3, '人太多了排了会儿队，口味还行，就是等得有点久。', '抱歉让您久等，我们已加开一个灶台～'],
    [1, 18, '早八人', 5, '晚饭点来人少，点微辣配米饭刚刚好，性价比高。', ''],
    [6, 12, '小鹿同学', 5, '红烧肉炖得软糯，酱香足，配青菜解腻，午餐首选。', ''],
    [6, 12, '阿泽', 4, '分量实在，出餐很快，就是热门时段要稍微排一下。', ''],
    [7, 12, '橘子汽水', 5, '炒饭粒粒分明，锅气很足，蛋香明显。', ''],
    [8, 18, '不吃香菜', 4, '石锅拌饭的锅巴很香，辣酱味道正宗。', ''],
    [11, 7, '早八人', 5, '早上一碗牛肉面暖胃，汤头清亮不腻，面很筋道。', ''],
    [11, 12, '小鹿同学', 4, '中午人不少但翻台快，汤好喝，牛肉给得也实在。', ''],
    [12, 11, '阿泽', 3, '炸酱稍咸，面条口感不错，配黄瓜丝挺爽口。', '感谢反馈，我们已调整酱料咸度～'],
    [15, 12, '橘子汽水', 5, '螺蛳粉味道很正，酸笋够味，腐竹吸满汤汁。', ''],
    [15, 19, '不吃香菜', 2, '今天汤底偏咸，酸笋也略少，希望改进。', '已记录，明天起统一按标准配比出品，抱歉！'],
    [16, 10, '早八人', 5, '小笼包汤汁很鲜，皮薄不破，配醋一绝。', ''],
    [17, 7, '小鹿同学', 4, '煎饼现摊趁热吃最香，薄脆很酥。', ''],
    [18, 12, '阿泽', 5, '肉夹馍馍酥肉香，肥瘦刚好，一口下去很满足。', ''],
    [21, 18, '橘子汽水', 4, '番茄蛋汤清淡开胃，蛋花很嫩，配饭刚好。', ''],
    [23, 8, '不吃香菜', 5, '皮蛋瘦肉粥熬得绵密，暖胃，早八救星。', ''],
    [26, 15, '早八人', 5, '珍珠奶茶珍珠Q弹，茶味不淡，下午来一杯刚好。', ''],
    [26, 19, '小鹿同学', 4, '甜度选了三分糖，刚好，性价比不错。', ''],
    [27, 14, '阿泽', 5, '杨枝甘露果肉给得很足，芒果香甜，肉眼可见的真材实料。', ''],
    [30, 16, '橘子汽水', 5, '抹茶蛋糕微苦回甘，奶油轻盈，不甜腻，颜值也高。', ''],
    [2, 13, '不吃香菜', 4, '水煮肉片肉片滑嫩，麻辣到位，下饭神器。', ''],
    [3, 18, '早八人', 3, '辣子鸡炸得有点干，香味是够的，希望别炸太老。', '收到，已调整复炸时间，感谢建议～'],
    [9, 12, '小鹿同学', 5, '煲仔饭锅巴焦香，腊味油润，淋酱汁太香了。', ''],
    [10, 19, '阿泽', 4, '咖喱牛肉软烂入味，分量足，晚饭吃很踏实。', ''],
    [22, 18, '橘子汽水', 5, '冬瓜排骨汤清甜，排骨炖得脱骨，舒服。', ''],
    [28, 15, '不吃香菜', 5, '红豆双皮奶嫩滑，红豆绵密，甜度克制，喜欢。', ''],
    [29, 16, '早八人', 4, '草莓圣代颜值高，草莓酱酸甜，就是化得有点快。', ''],
    [14, 12, '小鹿同学', 4, '干炒牛河镬气足，河粉不碎，牛肉嫩。', ''],
    // 川湘热菜档为全校人气 TOP1（与效果图一致），补充真实分布的好评
    [1, 12, '橘子汽水', 5, '每次聚餐都来这份香锅，配菜新鲜、现炒入味，全校第一没毛病。', ''],
    [1, 12, '早八人', 5, '12 点错峰来只等了三分钟，中辣鲜香，太值了。', ''],
    [1, 17, '小鹿同学', 5, '晚饭点人少，香锅配米饭，吃得特别满足。', ''],
    [1, 18, '阿泽', 5, '分量比想象中大，两个人分一份都够，强烈推荐。', ''],
    [2, 12, '橘子汽水', 5, '水煮肉片肉片厚实滑嫩，麻辣汤底拌饭能吃两碗。', ''],
    [2, 18, '不吃香菜', 5, '豆芽青菜铺底很爽口，辣度刚好，出餐也快。', ''],
    [3, 12, '阿泽', 5, '辣子鸡外酥里嫩，辣椒堆里找鸡块成了固定乐趣。', ''],
    [3, 19, '早八人', 5, '越嚼越香，配冰饮绝了，川湘档招牌之一。', ''],
    [4, 12, '小鹿同学', 5, '干煸四季豆干香下饭，配肉末特别香。', ''],
    [5, 18, '橘子汽水', 5, '剁椒鱼头鲜辣过瘾，汤汁拌面是隐藏吃法。', ''],
    [1, 13, '不吃香菜', 4, '口味稳定，就是中午高峰排队略长，建议 13 点后来。', ''],
    [1, 19, '早八人', 5, '晚市现炒锅气足，比中午更从容，推荐。', '']
  ].filter(t => typeof t[3] === 'number' && t[3] >= 1 && t[3] <= 5)

  const today = new Date()
  const pad = n => String(n).padStart(2, '0')
  let idx = 0
  return templates.map(t => {
    const [dishId, hour, nick, rating, content, reply] = t
    const user = USER_SEED.find(u => u.nickname === nick) || USER_SEED[7]
    // 日期分布在最近 7 天，小时按模板指定，分钟错开
    const dayOffset = idx % 7
    const d = new Date(today.getTime() - dayOffset * 86400000)
    const dateStr = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
    const minute = pad((idx * 7) % 60)
    const second = pad((idx * 13) % 60)
    idx++
    return {
      id: idx,
      dishId,
      userId: user.id,
      nickname: user.nickname,
      rating,
      content,
      reply,
      createTime: `${dateStr} ${pad(hour)}:${minute}:${second}`
    }
  })
}

/** 初始化种子数据库 */
function createSeedDb() {
  const dishes = DISH_SEED.map((item, i) => ({
    id: i + 1,
    stallId: item[0],
    name: item[1],
    price: item[2],
    image: `images/dishes/${item[3]}`,
    description: item[4],
    status: 1,
    createTime: '2026-09-02 10:00:00'
  }))
  return {
    users: JSON.parse(JSON.stringify(USER_SEED)),
    stalls: JSON.parse(JSON.stringify(STALL_SEED)),
    dishes,
    reviews: buildReviewSeed(),
    seq: { user: 100, stall: 100, dish: 100, review: 100 }
  }
}

/** 读取 / 保存数据库（localStorage 持久化） */
function loadDb() {
  try {
    const raw = localStorage.getItem(DB_KEY)
    if (raw) return JSON.parse(raw)
  } catch (e) { /* 解析失败时回退到种子数据 */ }
  const db = createSeedDb()
  saveDb(db)
  return db
}
function saveDb(db) {
  try { localStorage.setItem(DB_KEY, JSON.stringify(db)) } catch (e) { /* 忽略存储配额异常 */ }
}

/** 计算单个菜品的平均分与点评数（真实环境由后端 SQL 聚合） */
function dishStats(db, dishId) {
  const list = db.reviews.filter(r => r.dishId === dishId)
  return {
    avgRating: list.length ? list.reduce((s, r) => s + r.rating, 0) / list.length : 0,
    reviewCount: list.length
  }
}

/** 计算单个档口的平均分、点评数与热度（真实环境由后端 SQL GROUP BY 聚合） */
function stallStats(db, stallId) {
  const dishIds = db.dishes.filter(d => d.stallId === stallId).map(d => d.id)
  const list = db.reviews.filter(r => dishIds.includes(r.dishId))
  const avgRating = list.length ? list.reduce((s, r) => s + r.rating, 0) / list.length : 0
  const reviewCount = list.length
  // 热度公式：评分占 60%、点评量占 40%，既奖励「好吃」也奖励「人气旺」
  const hotValue = avgRating * 20 * 0.6 + reviewCount * 2 * 0.4
  return { avgRating, reviewCount, hotValue }
}

/** 组装档口 VO（对齐契约表 4 StallVO） */
function toStallVO(db, stall) {
  return { ...stall, ...stallStats(db, stall.id) }
}
/** 组装菜品 VO（对齐契约表 4 DishVO） */
function toDishVO(db, dish) {
  return { ...dish, ...dishStats(db, dish.id) }
}
/** 组装点评 VO（对齐契约表 4 ReviewVO） */
function toReviewVO(db, review) {
  const dish = db.dishes.find(d => d.id === review.dishId)
  return {
    id: review.id,
    dishId: review.dishId,
    userId: review.userId,
    nickname: review.nickname,
    rating: review.rating,
    content: review.content,
    reply: review.reply,
    createTime: review.createTime,
    dishName: dish ? dish.name : '',
    dishImage: dish ? dish.image : ''
  }
}

/** 解析 token 得到当前用户（约定 token 形式为 mock-token-<userId>） */
function currentUser(db, token) {
  if (!token) return null
  const id = Number(String(token).replace('mock-token-', ''))
  return db.users.find(u => u.id === id) || null
}

/** 统一成功返回 */
const ok = data => ({ code: 200, message: 'ok', data })
/** 统一业务异常 */
const fail = (code, message) => ({ code, message, data: null })

/**
 * Mock 路由分发：与《接口契约对齐表.md》21 条接口一一对应
 * @param {string} method  HTTP 方法（大写）
 * @param {string} path    接口路径（不含 /api 前缀）
 * @param {object} opt     { params, data, token }
 */
export function handleMock(method, path, opt = {}) {
  const db = loadDb()
  const { params = {}, data = {}, token } = opt
  const user = currentUser(db, token)
  const save = () => saveDb(db)
  const now = () => {
    const d = new Date()
    const pad = n => String(n).padStart(2, '0')
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
  }

  // === 认证 ===
  if (method === 'POST' && path === '/auth/register') {
    if (db.users.some(u => u.username === data.username)) return fail(400, '账号已存在')
    const newUser = {
      id: ++db.seq.user,
      username: data.username,
      password: data.password, // 真实后端使用 BCrypt 加密
      nickname: data.nickname || data.username,
      role: 'STUDENT', // 注册一律普通学生，不开放管理员注册
      phone: data.phone || '',
      createTime: now()
    }
    db.users.push(newUser)
    save()
    return ok({ token: `mock-token-${newUser.id}`, user: publicUser(newUser) })
  }
  if (method === 'POST' && path === '/auth/login') {
    const u = db.users.find(x => x.username === data.username && x.password === data.password)
    if (!u) return fail(401, '账号或密码错误')
    return ok({ token: `mock-token-${u.id}`, user: publicUser(u) })
  }
  if (method === 'POST' && path === '/auth/logout') return ok(null)

  // === 用户列表（供超管指定档口管理员时选择，返回不含密码的公开字段）===
  if (method === 'GET' && path === '/users') {
    if (!user || user.role !== 'SUPER_ADMIN') return fail(403, '仅超级管理员可查看用户列表')
    return ok(db.users.map(publicUser))
  }

  // === 档口 ===
  if (method === 'GET' && path === '/stalls') {
    const kw = (params.keyword || '').trim()
    let list = db.stalls.filter(s => !kw || s.name.includes(kw) || (s.description || '').includes(kw))
    list = list.map(s => toStallVO(db, s)).sort((a, b) => b.hotValue - a.hotValue)
    return ok(list)
  }
  if (method === 'GET' && path === '/stalls/hot') {
    return ok(db.stalls.map(s => toStallVO(db, s)).sort((a, b) => b.hotValue - a.hotValue))
  }
  const stallIdMatch = path.match(/^\/stalls\/(\d+)$/)
  if (method === 'GET' && stallIdMatch) {
    const stall = db.stalls.find(s => s.id === Number(stallIdMatch[1]))
    if (!stall) return fail(404, '档口不存在')
    const dishes = db.dishes.filter(d => d.stallId === stall.id && d.status === 1).map(d => toDishVO(db, d))
    return ok({ ...toStallVO(db, stall), dishes })
  }
  if (method === 'POST' && path === '/stalls') {
    if (!user) return fail(401, '请先登录')
    const stall = {
      id: ++db.seq.stall,
      name: data.name,
      location: data.location || '',
      description: data.description || '',
      coverImage: data.coverImage || 'images/川湘热菜.png',
      adminId: user.id, // 发布者自动成为该档口管理员
      createTime: now()
    }
    db.stalls.push(stall)
    if (user.role !== 'SUPER_ADMIN') user.role = 'STALL_ADMIN'
    save()
    return ok(toStallVO(db, stall))
  }
  if (method === 'PUT' && stallIdMatch) {
    if (!user) return fail(401, '请先登录')
    const stall = db.stalls.find(s => s.id === Number(stallIdMatch[1]))
    if (!stall) return fail(404, '档口不存在')
    // 权限校验：仅档口管理员本人或超管可编辑
    if (user.role !== 'SUPER_ADMIN' && stall.adminId !== user.id) return fail(403, '无权维护他人档口')
    Object.assign(stall, { name: data.name, location: data.location, description: data.description, coverImage: data.coverImage })
    save()
    return ok(toStallVO(db, stall))
  }
  const stallAdminMatch = path.match(/^\/stalls\/(\d+)\/admin$/)
  if (method === 'PUT' && stallAdminMatch) {
    if (!user || user.role !== 'SUPER_ADMIN') return fail(403, '仅超级管理员可指定档口管理员')
    const stall = db.stalls.find(s => s.id === Number(stallAdminMatch[1]))
    if (!stall) return fail(404, '档口不存在')
    stall.adminId = Number(data.adminId)
    save()
    return ok(toStallVO(db, stall))
  }
  const stallDishesMatch = path.match(/^\/stalls\/(\d+)\/dishes$/)
  if (method === 'GET' && stallDishesMatch) {
    const kw = (params.keyword || '').trim()
    const sid = Number(stallDishesMatch[1])
    return ok(db.dishes.filter(d => d.stallId === sid && d.status === 1 && (!kw || d.name.includes(kw))).map(d => toDishVO(db, d)))
  }

  // === 菜品 ===
  if (method === 'GET' && path === '/dishes') {
    const kw = (params.keyword || '').trim()
    return ok(db.dishes.filter(d => d.status === 1 && (!kw || d.name.includes(kw))).map(d => toDishVO(db, d)))
  }
  const dishIdMatch = path.match(/^\/dishes\/(\d+)$/)
  if (method === 'GET' && dishIdMatch) {
    const dish = db.dishes.find(d => d.id === Number(dishIdMatch[1]))
    if (!dish) return fail(404, '菜品不存在')
    const reviews = db.reviews.filter(r => r.dishId === dish.id).sort((a, b) => b.createTime.localeCompare(a.createTime)).map(r => toReviewVO(db, r))
    return ok({ ...toDishVO(db, dish), reviews })
  }
  if (method === 'POST' && path === '/dishes') {
    if (!user) return fail(401, '请先登录')
    const stall = db.stalls.find(s => s.id === Number(data.stallId))
    if (!stall) return fail(404, '档口不存在')
    if (user.role !== 'SUPER_ADMIN' && stall.adminId !== user.id) return fail(403, '只能在自家档口新增菜品')
    const dish = {
      id: ++db.seq.dish,
      stallId: Number(data.stallId),
      name: data.name,
      price: Number(data.price),
      image: data.image || 'images/dishes/01麻辣香锅.png',
      description: data.description || '',
      status: 1,
      createTime: now()
    }
    db.dishes.push(dish)
    save()
    return ok(toDishVO(db, dish))
  }
  if (method === 'PUT' && dishIdMatch) {
    if (!user) return fail(401, '请先登录')
    const dish = db.dishes.find(d => d.id === Number(dishIdMatch[1]))
    if (!dish) return fail(404, '菜品不存在')
    const stall = db.stalls.find(s => s.id === dish.stallId)
    if (user.role !== 'SUPER_ADMIN' && stall.adminId !== user.id) return fail(403, '无权修改他人档口菜品')
    Object.assign(dish, {
      name: data.name ?? dish.name,
      price: data.price !== undefined ? Number(data.price) : dish.price,
      image: data.image ?? dish.image,
      description: data.description ?? dish.description,
      status: data.status !== undefined ? Number(data.status) : dish.status
    })
    save()
    return ok(toDishVO(db, dish))
  }
  const dishStatusMatch = path.match(/^\/dishes\/(\d+)\/status$/)
  if (method === 'PUT' && dishStatusMatch) {
    if (!user) return fail(401, '请先登录')
    const dish = db.dishes.find(d => d.id === Number(dishStatusMatch[1]))
    if (!dish) return fail(404, '菜品不存在')
    const stall = db.stalls.find(s => s.id === dish.stallId)
    if (user.role !== 'SUPER_ADMIN' && stall.adminId !== user.id) return fail(403, '无权操作他人档口菜品')
    dish.status = Number(data.status)
    save()
    return ok(toDishVO(db, dish))
  }

  // === 点评 ===
  const dishReviewsMatch = path.match(/^\/dishes\/(\d+)\/reviews$/)
  if (method === 'POST' && dishReviewsMatch) {
    if (!user) return fail(401, '请先登录')
    // 评分必须是 1~5 整数（后端反例校验）
    if (!Number.isInteger(data.rating) || data.rating < 1 || data.rating > 5) return fail(400, '评分必须是 1~5 星')
    const dish = db.dishes.find(d => d.id === Number(dishReviewsMatch[1]))
    if (!dish) return fail(404, '菜品不存在')
    const review = {
      id: ++db.seq.review,
      dishId: dish.id,
      userId: user.id,
      nickname: user.nickname,
      rating: data.rating,
      content: data.content || '',
      reply: '',
      createTime: now()
    }
    db.reviews.push(review)
    save()
    return ok(toReviewVO(db, review))
  }
  const reviewIdMatch = path.match(/^\/reviews\/(\d+)$/)
  if (method === 'DELETE' && reviewIdMatch) {
    if (!user) return fail(401, '请先登录')
    const idx = db.reviews.findIndex(r => r.id === Number(reviewIdMatch[1]))
    if (idx < 0) return fail(404, '点评不存在')
    // 权限底线：只有点评作者本人可以删除，档口管理员与超管都不能删他人点评
    if (db.reviews[idx].userId !== user.id) return fail(403, '只能删除自己的点评')
    db.reviews.splice(idx, 1)
    save()
    return ok(null)
  }
  const replyMatch = path.match(/^\/reviews\/(\d+)\/reply$/)
  if (method === 'POST' && replyMatch) {
    if (!user) return fail(401, '请先登录')
    const review = db.reviews.find(r => r.id === Number(replyMatch[1]))
    if (!review) return fail(404, '点评不存在')
    const dish = db.dishes.find(d => d.id === review.dishId)
    const stall = db.stalls.find(s => s.id === dish.stallId)
    // 仅该档口管理员或超管可回复，且回复不得改动点评原文
    if (user.role !== 'SUPER_ADMIN' && stall.adminId !== user.id) return fail(403, '仅该档口管理员可回复')
    review.reply = data.reply || ''
    save()
    return ok(toReviewVO(db, review))
  }
  if (method === 'GET' && path === '/my/reviews') {
    if (!user) return fail(401, '请先登录')
    return ok(db.reviews.filter(r => r.userId === user.id).map(r => toReviewVO(db, r)).sort((a, b) => b.createTime.localeCompare(a.createTime)))
  }

  // === 统计与可视化（真实环境由后端 SQL GROUP BY 聚合） ===
  if (method === 'GET' && path === '/admin/overview') {
    if (!user || (user.role !== 'STALL_ADMIN' && user.role !== 'SUPER_ADMIN')) return fail(403, '无管理权限')
    const topStalls = db.stalls.map(s => toStallVO(db, s)).sort((a, b) => b.avgRating - a.avgRating).slice(0, 3).map(s => ({
      id: s.id, name: s.name, avgRating: s.avgRating, hotValue: s.hotValue
    }))
    return ok({
      userCount: db.users.length,
      reviewCount: db.reviews.length,
      stallCount: db.stalls.length,
      dishCount: db.dishes.filter(d => d.status === 1).length,
      topStalls
    })
  }
  if (method === 'GET' && path === '/analytics/peak-hours') {
    // 按点评时间的小时分布统计（0~23 点，用于 C01 避高峰）
    const hours = Array.from({ length: 24 }, (_, h) => ({ hour: h, reviewCount: 0 }))
    db.reviews.forEach(r => {
      const h = Number(r.createTime.slice(11, 13))
      if (h >= 0 && h < 24) hours[h].reviewCount++
    })
    return ok(hours)
  }
  if (method === 'GET' && path === '/analytics/dashboard') {
    const ratingDistribution = [5, 4, 3, 2, 1].map(rating => ({
      rating,
      count: db.reviews.filter(r => r.rating === rating).length
    }))
    // 近 7 日点评趋势
    const today = new Date()
    const pad = n => String(n).padStart(2, '0')
    const reviewTrend = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(today.getTime() - (6 - i) * 86400000)
      const date = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
      return { date, count: db.reviews.filter(r => r.createTime.startsWith(date)).length }
    })
    const hotRanking = db.stalls.map(s => {
      const st = stallStats(db, s.id)
      return { stallId: s.id, name: s.name, hotValue: st.hotValue }
    }).sort((a, b) => b.hotValue - a.hotValue)
    return ok({ ratingDistribution, reviewTrend, hotRanking })
  }

  return fail(404, `未知接口：${method} /api${path}`)
}

/** 去掉密码字段后再返回给前端 */
function publicUser(u) {
  const { password, ...rest } = u
  return rest
}
