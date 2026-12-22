# 校味 · 管理后台 UI 精细化改造说明

> 本次为 UI/UX 精修：保留现有配色气质与全部业务功能，提升后台的专业度、精致度与跨页面一致性。
> 未修改后端接口、数据库、业务逻辑、路由与权限，未引入新依赖。

## 1. 修改文件清单（共 7 个）

| 文件 | 改动类型 |
|------|---------|
| `xiaowei-frontend/src/styles/variables.css` | 追加 `--admin-*` 管理端设计 Token |
| `xiaowei-frontend/src/styles/global.css` | 追加 `admin-*` 基础组件规范类与轻量过渡动画 |
| `xiaowei-frontend/src/components/AdminLayout.vue` | 侧边栏、顶部用户信息区、主内容区布局精修 |
| `xiaowei-frontend/src/views/admin/OverviewView.vue` | A1 数据概览看板（视觉基准页） |
| `xiaowei-frontend/src/views/admin/StallsManageView.vue` | A2 档口维护复用规范 |
| `xiaowei-frontend/src/views/admin/DishesManageView.vue` | A3 菜品维护复用规范 |
| `xiaowei-frontend/src/views/admin/AdminsManageView.vue` | A4 指定管理员复用规范 |

## 2. 设计规范调整说明

### 统一设计 Token（`variables.css` 追加 `--admin-*` 段）
学生端原有变量一字未改，管理端新增语义化变量，杜绝各页重复定义冲突：
- **表面与分割**：`--admin-bg` #FAF9F7、`--admin-surface` #FFFFFF、`--admin-surface-subtle` #F7F6F3、`--admin-border`、`--admin-divider`
- **文字层级**：`--admin-ink` / `--admin-ink-2` / `--admin-ink-3` 三档对比度
- **主题绿**：`--admin-accent` #7DA492（低饱和）、`--admin-accent-deep`、`--admin-accent-soft`、`--admin-accent-tint`；警示色 `--admin-warn` #C68C86（低饱和砖粉）
- **圆角**：面板 16px、控件 10px、胶囊 999px、柱状图/提示/指示条各有变量
- **阴影**：极淡两级 `--admin-shadow` / `--admin-shadow-hover` + 弹窗 `--admin-shadow-modal`
- **字号**：32 / 22 / 15 / 13 / 11 px 五级；**字重**：仅 300 / 400 / 500
- **间距**：页面左右 40px、上 28px、区块 24px、标题区 20px
- **组件高度**：侧边栏 228px、顶部区 60px、控件 36px、表格行 54px、图标 18px

### 基础组件规范（`global.css` 追加 `admin-*` 类）
统一 `.admin-page-head`（标题/副标题/操作区）、`.admin-panel`（面板，悬停仅轻微阴影变化、不上浮）、`.admin-btn`（主/次/危险三态）、`.admin-op`（文字操作按钮带 hover 浅底）、`.admin-input`/`.admin-select`、`.admin-table`（细分割线 + 行 hover + 浅灰表头）、`.admin-pill`（状态胶囊）、`.admin-state`（空/加载/错误态）、`.admin-modal`（弹窗）与轻量过渡动画。

## 3. 主要 UI 改进说明

1. **侧边栏**：选中态由 3px 藕粉粗条改为低饱和浅绿背景 + 2px 主题绿细指示条；图标统一 18px、stroke-width 1.6 线性风格；补齐 hover/active 反馈，底部「返回学生端」加线性图标。
2. **顶部与标题区**：面包屑分出「首页 / 当前页」层级；角色标识改为浅绿胶囊 + 圆点；四页统一 `.admin-page-head`（标题 + 低对比副标题 + 右侧主操作），垂直间距一致。
3. **统计卡片**：统一高度与内边距，数字 32px/300 突出、标签与中性说明分级；去掉原本用绿色书写、易被误读为「趋势」的静态说明，不编造趋势与环比。
4. **数据图表**（真实数据驱动）：柱状图去掉渐变，改为主题绿描边 + 浅绿填充，动态计算柱高、Y 轴刻度与网格线，柱顶显示真实数值，悬停浮现日期与条数详情；评分分布显示真实条数，高分用主题绿、低分用米沙。
5. **排行榜 Top3**：由「灰色圆角矩形块」改为细分割线 + 留白区分，序号用主题绿两位数字，评分适度突出。
6. **表格与操作**：四页统一表格样式、行高、细分割线与行 hover；状态「在售/已下架」用低饱和胶囊；文字操作按钮补 hover 浅底反馈；筛选区显示结果数量。
7. **表单与弹窗**：统一控件尺寸、聚焦藕粉外环；弹窗加淡入缩放过渡、统一关闭按钮与按钮组；新增加载中、空数据、错误状态的规范展示。
8. **响应式**：桌面 1440 / 平板 900 / 手机 375 三档实测，统计卡 4→2 列、图表 2→1 列、侧边栏转顶部横向导航，均无横向溢出。

## 4. 功能是否受到影响

**未受影响。**
- 未改动 `src/api/`、`src/api/mock.js`、`src/router/`、`src/store/` 及所有 `<script>` 中的业务逻辑、接口调用、权限判断、字段与路由。
- 仅增强错误处理展示（加载失败改为规范错误态，原本 `finally` 静默吞错改为 `catch` 提示），不涉及业务流程。
- 三角色权限、点评/档口/菜品维护、指定管理员、统计聚合口径全部保持原样。

## 5. 不同分辨率适配情况

| 分辨率 | 表现 | 横向溢出 |
|--------|------|---------|
| 桌面 1440×900 | 侧边栏 228px + 4 列统计卡 + 双列图表 + 完整表格 | 无 |
| 平板 900×900 | 统计卡 2 列、图表 1 列、表格可横向滚动 | 无 |
| 手机 375×812 | 侧边栏转顶部横向导航、统计卡 2 列、控件自适应 | 无（scrollWidth = 375） |

构建验证：`npm run build` 通过，无报错与警告。
