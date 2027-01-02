# 技术培训 · 后端架构与部署运维（50 句）

> 场景：用英语讲解后端架构与运维——架构模式、容器与编排、CI/CD、安全加固、云与扩展。
> 用法：每天 10 句，先听后读再背，最后替换成自己项目的真实内容造句。

## 一、架构模式（1–10）

1. A monolith keeps all features in one deployable application.
   单体架构把所有功能放在一个可部署的应用里。
2. Microservices split the system into small independent services.
   微服务把系统拆成小型独立服务。
3. Each service owns its data and exposes a clear contract.
   每个服务拥有自己的数据并暴露清晰的契约。
4. An API gateway routes requests and handles cross-cutting concerns.
   API 网关路由请求并处理横切关注点。
5. Event-driven architecture reacts to events instead of direct calls.
   事件驱动架构响应事件而非直接调用。
6. Layered architecture separates presentation, business logic, and data access.
   分层架构分离表示层、业务逻辑和数据访问。
7. We choose simplicity first and split only when scaling demands it.
   我们先选简单方案，只有扩展需要时才拆分。
8. Loose coupling lets teams change one service without touching others.
   松耦合让团队改一个服务而不影响其他服务。
9. A service mesh manages traffic, retries, and observability between services.
   服务网格管理服务间的流量、重试和可观测性。
10. Clear boundaries matter more than the number of services.
    清晰的边界比服务的数量更重要。

## 二、容器与编排（11–20）

11. A container packages the app with everything it needs to run.
    容器把应用和运行所需的一切打包在一起。
12. A Dockerfile describes how to build the image step by step.
    Dockerfile 一步步描述如何构建镜像。
13. Multi-stage builds keep the final image small and clean.
    多阶段构建让最终镜像小而干净。
14. Images are immutable; configuration comes from the environment.
    镜像不可变，配置来自环境。
15. Kubernetes schedules containers across a cluster of machines.
    Kubernetes 在一组机器上调度容器。
16. A deployment declares how many replicas should run.
    Deployment 声明应运行多少个副本。
17. Services provide stable networking in front of changing pods.
    Service 在不断变化的 Pod 前提供稳定的网络入口。
18. Liveness probes restart containers that get stuck.
    存活探针重启卡住的容器。
19. Resource limits prevent one container from starving the others.
    资源限制防止一个容器挤占其他容器。
20. Rolling updates replace old versions gradually with zero downtime.
    滚动更新逐步替换旧版本，实现零停机。

## 三、CI/CD 与发布（21–30）

21. The pipeline builds, tests, and packages every change automatically.
    流水线自动构建、测试并打包每次变更。
22. A green build is required before code can be merged.
    代码合并前必须构建通过。
23. Artifacts are versioned so any release can be reproduced.
    产物带版本，任何发布都可复现。
24. Continuous delivery keeps the main branch always deployable.
    持续交付让主分支始终可部署。
25. We deploy to staging first and run smoke tests there.
    我们先部署到预发环境并跑冒烟测试。
26. Canary releases send a small slice of traffic to the new version.
    金丝雀发布把一小部分流量导向新版本。
27. Blue-green deployment switches traffic between two identical environments.
    蓝绿部署在两套相同环境间切换流量。
28. Database migrations run before the new code goes live.
    数据库迁移在新代码上线前执行。
29. If metrics degrade, we roll back to the previous version immediately.
    指标恶化时我们立即回滚到上一版本。
30. Release notes document what changed and any required actions.
    发布说明记录变更内容和所需操作。

## 四、安全加固（31–40）

31. All traffic is encrypted with TLS, including internal calls.
    所有流量都用 TLS 加密，包括内部调用。
32. We patch dependencies regularly to close known vulnerabilities.
    我们定期修补依赖以修复已知漏洞。
33. Input validation and parameterized queries prevent injection attacks.
    输入校验和参数化查询防止注入攻击。
34. CORS rules control which origins may call the API from a browser.
    CORS 规则控制哪些源可以从浏览器调用 API。
35. Security headers protect against clickjacking and sniffing.
    安全头防止点击劫持和内容嗅探。
36. We scan images and code for vulnerabilities in the pipeline.
    我们在流水线中扫描镜像和代码的漏洞。
37. Access to production is limited, logged, and reviewed.
    生产环境访问受限、有日志并被审查。
38. Backups are encrypted and stored in a separate account.
    备份加密后存储在独立账号中。
39. We run penetration tests before major launches.
    重大上线前我们做渗透测试。
40. An incident response plan defines who does what during a breach.
    应急响应预案定义安全事件中谁负责什么。

## 五、云与扩展（41–50）

41. Infrastructure as code makes environments reproducible and reviewable.
   基础设施即代码让环境可复现、可评审。
42. Managed services let us focus on business logic instead of servers.
   托管服务让我们专注业务逻辑而非服务器。
43. Auto scaling adds instances when load rises and removes them when it falls.
   自动扩缩在负载升高时加实例、降低时减实例。
44. A load balancer spreads traffic evenly across healthy instances.
   负载均衡器把流量均匀分到健康实例上。
45. We spread instances across availability zones for resilience.
   我们把实例分布在多个可用区以增强韧性。
46. Read replicas offload heavy queries from the primary database.
   只读副本分担主库的繁重查询。
47. Sharding splits large datasets across multiple databases.
   分片把大数据集拆分到多个数据库。
48. Object storage holds files like images and exports cheaply.
   对象存储低成本存放图片和导出文件等。
49. We track cloud costs and right-size resources monthly.
   我们跟踪云成本并每月调整资源规格。
50. Capacity planning prepares us for traffic spikes before they happen.
   容量规划让我们在流量高峰到来前做好准备。

---

🎓 恭喜完成技术培训全部 4 期！建议对照自己项目的架构与发布流程做替换练习，并滚动复习前端各期句型。