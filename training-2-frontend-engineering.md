# 技术培训 · 前端工程化与框架（50 句）

> 场景：用英语讲解前端工程化——TypeScript、构建工具、路由与状态管理、测试与质量、部署优化。
> 用法：每天 10 句，先听后读再背，最后替换成自己项目的真实内容造句。

## 一、TypeScript 与类型系统（1–10）

1. TypeScript adds static types on top of JavaScript.
   TypeScript 在 JavaScript 之上添加了静态类型。
2. Types catch many mistakes at compile time instead of at runtime.
   类型能在编译期而非运行期捕获许多错误。
3. An interface describes the shape of an object.
   接口描述对象的形状。
4. Union types allow a value to be one of several types.
   联合类型允许一个值是几种类型之一。
5. Generics let us write reusable code that works with many types.
   泛型让我们编写适用于多种类型的可复用代码。
6. The compiler complains when a required property is missing.
   缺少必需属性时编译器会报错。
7. We prefer unknown over any because it forces us to check the type.
   我们优先用 unknown 而不是 any，因为它强制我们检查类型。
8. Type inference means we often do not need to write types explicitly.
   类型推断意味着我们常常不必显式写类型。
9. Enums and literal types make the allowed values clear.
   枚举和字面量类型让允许的取值一目了然。
10. Strict compiler options keep the codebase safer as it grows.
    严格的编译选项让代码库在增长中更安全。

## 二、构建工具与模块（11–20）

11. A bundler combines many source files into a few optimized files.
    打包器把许多源文件合并成少量优化后的文件。
12. Vite starts a dev server instantly and updates the page on save.
    Vite 能瞬间启动开发服务器，保存即更新页面。
13. Hot module replacement updates code without losing the page state.
    热模块替换更新代码时不丢失页面状态。
14. ES modules use import and export to share code between files.
    ES 模块用 import 和 export 在文件间共享代码。
15. Tree shaking removes code that is never used from the final bundle.
    Tree shaking 从最终产物中移除从未使用的代码。
16. Code splitting loads each route only when the user visits it.
    代码分割让每个路由只在用户访问时加载。
17. Environment variables keep secrets and config out of the source code.
    环境变量让密钥和配置不进入源代码。
18. Source maps let us debug the original code in the browser.
    Source map 让我们在浏览器中调试原始代码。
19. The package manager installs and locks our dependency versions.
    包管理器安装并锁定依赖版本。
20. A lock file guarantees everyone installs the exact same versions.
    锁文件保证每个人安装完全相同的版本。

## 三、路由与状态管理（21–30）

21. The router maps URLs to the components that should render.
    路由器把 URL 映射到应渲染的组件。
22. Client-side navigation switches pages without a full reload.
    客户端导航切换页面时无需整页刷新。
23. Route guards check permissions before entering a protected page.
    路由守卫在进入受保护页面前检查权限。
24. Dynamic segments let one route serve many different items.
    动态段让一个路由服务许多不同的条目。
25. Global state stores data that many components need to share.
    全局状态存储许多组件需要共享的数据。
26. A store like Redux or Pinia keeps state changes predictable.
    Redux 或 Pinia 这样的状态库让状态变化可预测。
27. We derive computed values from state instead of storing duplicates.
    我们从状态派生计算值，而不是存储重复数据。
28. Server state and client state should be managed separately.
    服务端状态和客户端状态应分开管理。
29. Query libraries cache server data and refresh it in the background.
    请求库缓存服务端数据并在后台刷新。
30. Avoid putting everything in global state; keep local state local.
    别把所有东西都放进全局状态，局部状态保持局部。

## 四、测试与代码质量（31–40）

31. Unit tests verify that a single function behaves correctly.
    单元测试验证单个函数行为正确。
32. Component tests render the UI and simulate user interactions.
    组件测试渲染界面并模拟用户交互。
33. End-to-end tests run the whole app in a real browser.
    端到端测试在真实浏览器中运行整个应用。
34. We mock network calls so tests run fast and reliably.
    我们模拟网络请求，让测试快速且稳定。
35. Coverage reports show which lines are not tested yet.
    覆盖率报告显示哪些行还未被测试。
36. The linter enforces a consistent style across the team.
    代码检查工具在团队内强制一致的风格。
37. The formatter fixes spacing and quotes automatically on save.
    格式化工具在保存时自动修正空格和引号。
38. Code review catches design issues that tests cannot.
    代码评审能发现测试发现不了的设计问题。
39. Continuous integration runs tests on every pull request.
    持续集成在每个合并请求上运行测试。
40. A failing pipeline blocks the merge until the issue is fixed.
    流水线失败会阻止合并，直到问题修复。

## 五、部署与性能优化（41–50）

41. The build output is a set of static files ready to host.
    构建产物是一组可直接托管的静态文件。
42. A CDN serves assets from servers close to each user.
    CDN 从离用户最近的服务器分发资源。
43. We set long cache headers for files with hashed names.
    我们为带哈希名的文件设置长缓存头。
44. Compression like gzip or brotli shrinks the transfer size.
    gzip 或 brotli 压缩减小传输体积。
45. Core web vitals measure loading, interactivity, and visual stability.
    核心网页指标衡量加载、交互性和视觉稳定性。
46. Server-side rendering sends ready HTML for a faster first paint.
    服务端渲染直接发送现成 HTML，首屏更快。
47. We preload critical resources and defer the rest.
    我们预加载关键资源，其余延迟加载。
48. Error tracking reports crashes from real users in production.
    错误追踪上报生产环境真实用户的崩溃。
49. Feature flags let us release gradually and roll back quickly.
    功能开关让我们渐进发布并快速回滚。
50. After each release we watch the metrics for any regression.
    每次发布后我们观察指标是否出现退化。

---

🎓 本期覆盖前端工程化句型。建议对照自己项目的构建配置和发布流程做替换练习，并继续学习下一期「后端基础」。