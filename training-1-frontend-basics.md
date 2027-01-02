# 技术培训 · 前端基础（50 句）

> 场景：用英语讲解前端核心知识——HTML/CSS/JS、组件与状态、响应式、请求与性能。
> 用法：每天 10 句，先听后读再背，最后替换成自己项目的真实内容造句。

## 一、HTML 与页面结构（1–10）

1. HTML defines the structure and content of a web page.
   HTML 定义网页的结构和内容。
2. Every element is wrapped in tags, like a heading or a paragraph.
   每个元素都用标签包裹，比如标题或段落。
3. Semantic tags like header and footer make the page easier to understand.
   像 header 和 footer 这样的语义化标签让页面更容易理解。
4. The DOM is a tree of objects that represents the whole page.
   DOM 是一棵对象树，表示整个页面。
5. Each input should have a label so screen readers can describe it.
   每个输入框都应有标签，方便屏幕阅读器描述。
6. We use forms to collect data from users and submit it to the server.
   我们用表单收集用户数据并提交给服务器。
7. The viewport meta tag makes the page adapt to mobile screens.
   viewport 元标签让页面适配手机屏幕。
8. Links are created with anchor tags and the href attribute.
   链接用 anchor 标签和 href 属性创建。
9. Images need alt text for accessibility and for when they fail to load.
   图片需要 alt 文本，用于无障碍访问和加载失败时显示。
10. A clean document structure makes styling and scripting much easier.
    清晰的文档结构让样式和脚本编写容易得多。

## 二、CSS 与布局（11–20）

11. CSS controls how the page looks: colors, spacing, and layout.
    CSS 控制页面的外观：颜色、间距和布局。
12. Selectors target the elements you want to style.
    选择器用来指定你想设置样式的元素。
13. The box model consists of content, padding, border, and margin.
    盒模型由内容、内边距、边框和外边距组成。
14. Flexbox lays out items in a row or a column with flexible spacing.
    Flexbox 以弹性的间距按行或列排布元素。
15. Grid is ideal for two-dimensional layouts with rows and columns.
    Grid 非常适合行列二维布局。
16. Media queries apply different styles based on the screen size.
    媒体查询根据屏幕尺寸应用不同样式。
17. We use relative units like rem so the layout scales nicely.
    我们使用 rem 这样的相对单位，让布局能良好缩放。
18. Specificity decides which rule wins when styles conflict.
    样式冲突时，优先级决定哪条规则生效。
19. Transitions and animations make interactions feel smooth.
    过渡和动画让交互感觉流畅。
20. CSS variables let us reuse colors and spacing across the whole site.
    CSS 变量让我们在整个站点复用颜色和间距。

## 三、JavaScript 核心（21–30）

21. JavaScript adds behavior and interactivity to the page.
    JavaScript 为页面添加行为和交互。
22. Variables declared with let can be reassigned, but const cannot.
    用 let 声明的变量可以重新赋值，const 不行。
23. Functions are reusable blocks of code that take inputs and return outputs.
    函数是可复用的代码块，接收输入并返回输出。
24. Arrays store ordered lists, and objects store key-value pairs.
    数组存储有序列表，对象存储键值对。
25. We attach event listeners to respond to clicks and key presses.
    我们绑定事件监听器来响应点击和按键。
26. Arrow functions provide a shorter syntax and keep the outer this.
    箭头函数语法更简短，并保留外层的 this。
27. Destructuring lets us pull values out of objects and arrays cleanly.
    解构让我们优雅地从对象和数组中取值。
28. The spread operator copies or merges arrays and objects easily.
    展开运算符能轻松复制或合并数组和对象。
29. Template literals make it easy to build strings with variables.
    模板字符串让拼接变量构建字符串变得简单。
30. Strict mode helps catch common mistakes early.
    严格模式有助于尽早发现常见错误。

## 四、组件、状态与渲染（31–40）

31. Modern frameworks build the UI from reusable components.
    现代框架用可复用的组件构建界面。
32. Each component manages its own state and renders based on it.
    每个组件管理自己的状态，并据此渲染。
33. Props pass data from a parent component down to its children.
    Props 把数据从父组件传给子组件。
34. When the state changes, the framework re-renders the affected parts.
    状态变化时，框架会重新渲染受影响的部分。
35. The virtual DOM compares changes and updates only what is needed.
    虚拟 DOM 比较差异，只更新需要的部分。
36. We lift state up when two components need to share the same data.
    两个组件需要共享数据时，我们把状态提升。
37. Side effects like data fetching belong in effect hooks, not in render.
    数据请求等副作用应放在 effect 钩子里，而不是渲染中。
38. Keys help the framework track items when rendering lists.
    渲染列表时，key 帮助框架追踪每个条目。
39. Conditional rendering shows different UI based on the current state.
    条件渲染根据当前状态显示不同的界面。
40. Keeping components small and focused makes them easier to test.
    让组件小而专注，更容易测试。

## 五、请求、性能与调试（41–50）

41. The browser fetches data from the server through HTTP requests.
    浏览器通过 HTTP 请求从服务器获取数据。
42. We use async and await to handle asynchronous code cleanly.
    我们用 async 和 await 优雅地处理异步代码。
43. A promise represents a value that will be available later.
    Promise 代表一个稍后才可用的值。
44. Always handle errors so a failed request does not break the page.
    一定要处理错误，避免请求失败导致页面崩溃。
45. Lazy loading defers off-screen images until the user scrolls to them.
    懒加载把屏幕外的图片推迟到用户滚动到时再加载。
46. Bundling and minifying reduce the size of the files we ship.
    打包和压缩减小了我们发布的文件体积。
47. The browser cache stores assets so repeat visits load faster.
    浏览器缓存存储资源，让再次访问加载更快。
48. We measure performance with Lighthouse and the browser dev tools.
    我们用 Lighthouse 和浏览器开发者工具衡量性能。
49. The console and breakpoints help us inspect values step by step.
    控制台和断点帮助我们逐步检查变量值。
50. Debouncing limits how often a handler runs while the user types.
    防抖限制用户输入时处理函数的执行频率。

---

🎓 本期覆盖前端核心知识句型。建议结合自己项目的页面和组件做替换练习，并继续学习下一期「前端工程化与框架」。