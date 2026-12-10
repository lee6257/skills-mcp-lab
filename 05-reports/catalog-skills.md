# Skills 语料目录（自动生成）

> 由 `04-scripts/build-catalog.mjs` 从 `02-analysis/raw/skills.json` 生成。
> 排序：官方/企业 → 社区精选 → 聚合/生成。字段含义：desc=description 字符数，body=正文 KB，layout=附加目录结构。

## A-official（573 个）

### mcp-servers — 11 个 skills（reference servers (repo-local skills)）

| skill | desc | body | 布局 | description（前 110 字） |
|---|---:|---:|---|---|
| `board-ops` | 369 | 26.6KB | — | gh recipes for the Servers V2 project board (#43): add an issue's card, move its Status, set or change its Pri |
| `client-smoke` | 370 | 20.2KB | — | Drive a locally built server with a real client: the Inspector CLI (scripted), the Inspector web UI (through P |
| `issue-create` | 351 | 9.2KB | — | Create a tracked issue in this repo end to end — duplicate check, v2 label, type label, server-scope label, mi |
| `issue-triage` | 461 | 40.7KB | — | Triage this repo's inflow — sweep unboarded issues onto the Servers V2 board (#43) as Incoming, score Priority |
| `local-dev` | 318 | 8.7KB | — | Install, build and run a server from this checkout. Use when starting a server locally over stdio, SSE or Stre |
| `pr-flow` | 379 | 25.4KB | — | Take an issue through to a PR in this repo and close it out after merge. Use when asked to open, create or sub |
| `pre-push-gate` | 330 | 20.6KB | — | Run this repo's pre-push gate and fix it when it goes red. Use when npm run local:gate fails or a stage of it  |
| `project-structure` | 338 | 8.3KB | — | Find where code lives in this repo's seven servers and decide where a new file goes. Use when choosing the fil |
| `release` | 234 | 39.5KB | — | Cut a milestone release: the release issue, the preparation PRs on v2/main (audit, changesets Version Packages |
| `security-advisory` | 523 | 34.7KB | — | Take a privately reported vulnerability through this repo's security advisory flow: board it as a draft card,  |
| `testing` | 353 | 16.4KB | — | Write, place and run tests for a server in this repo. Use when choosing between driving the server through an  |

### microsoft-mcp — 7 个 skills（production servers (repo-local skills)）

| skill | desc | body | 布局 | description（前 110 字） |
|---|---:|---:|---|---|
| `add-azure-mcp-tools` | 240 | 93.5KB | — | Add a new tool/command to any Azure MCP toolset. Full lifecycle from scaffolding through PR submission. USE WH |
| `agentic-workflows` | 79 | 4.7KB | — | Route gh-aw workflow design/create/debug/upgrade requests to the right prompts. |
| `azurebackup-add-tool` | 496 | 13.7KB | — | Add a new tool/command to the Azure Backup MCP toolset. Covers the full lifecycle: command implementation, opt |
| `azurebackup-telemetry-report` | 668 | 12.0KB | references+assets | Generate weekly telemetry reports and customer adoption reports for Azure Backup MCP tools. Runs KQL queries a |
| `harden-tool-url-inputs` | 360 | 28.5KB | — | Audit and harden one or more tool directories against URL hijacking and SSRF by tracing MCP inputs to URL cons |
| `mcp-code-reviewer` | 210 | 4.4KB | — | Review MCP pull requests with repository-specific security, correctness, architecture, testing, and completene |
| `resilience-management-operations` | 425 | 10.5KB | references | Operate Azure Resilience Management tools and deliver new tools. WHEN: 'manage goal assignments', 'recommend z |

### mcp-python-sdk — 1 个 skills（sdk (examples)）

| skill | desc | body | 布局 | description（前 110 字） |
|---|---:|---:|---|---|
| `test-quality` | 185 | 9.9KB | — | Test quality bar for this repo. Read when writing, reviewing, or designing tests — covers naming, abstraction  |

### mcp-spec — 2 个 skills（protocol spec）

| skill | desc | body | 布局 | description（前 110 字） |
|---|---:|---:|---|---|
| `draft-sep` | 96 | 12.1KB | — | Research and draft a Specification Enhancement Proposal following the MCP SEP governance process |
| `search-mcp-github` | 82 | 4.9KB | — | Search MCP PRs, issues, and discussions across the modelcontextprotocol GitHub org |

### anthropics-skills — 20 个 skills（first-party reference library）

| skill | desc | body | 布局 | description（前 110 字） |
|---|---:|---:|---|---|
| `academy-guide` | 1 | 6.6KB | — | > |
| `algorithmic-art` | 324 | 19.3KB | assets | Creating algorithmic art using p5.js with seeded randomness and interactive parameter exploration. Use this wh |
| `brand-guidelines` | 236 | 1.9KB | — | Applies Anthropic's official brand colors and typography to any sort of artifact that may benefit from having  |
| `canvas-design` | 289 | 11.4KB | — | Create beautiful visual art in .png and .pdf documents using design philosophy. You should use this skill when |
| `claude-api` | 2 | 111.7KB | — | \|- |
| `discernment-nudge` | 1 | 9.4KB | — | > |
| `doc-coauthoring` | 428 | 15.3KB | — | Guide users through a structured workflow for co-authoring documentation. Use when user wants to write documen |
| `docx` | 835 | 6.5KB | scripts | Use this skill whenever the user wants to create, read, edit, or manipulate Word documents (.docx files) or Wo |
| `frontend-design` | 204 | 8.9KB | — | Guidance for distinctive, intentional visual design when building new UI or reshaping an existing one. Helps w |
| `internal-comms` | 329 | 1.1KB | assets | A set of resources to help me write all kinds of internal communications, using the formats that my company li |
| `mcp-builder` | 277 | 10.7KB | scripts+references | Guide for creating high-quality MCP (Model Context Protocol) servers that enable LLMs to interact with externa |
| `pdf` | 437 | 7.6KB | scripts | Use this skill whenever the user wants to do anything with PDF files. This includes reading or extracting text |
| `pptx` | 738 | 27.0KB | scripts | Use this skill any time a .pptx or .potx file is involved in any way — as input, output, or both. This include |
| `skill-creator` | 319 | 32.3KB | scripts+references+assets | Create new skills, modify and improve existing skills, and measure skill performance. Use when users want to c |
| `slack-gif-creator` | 226 | 7.6KB | — | Knowledge and utilities for creating animated GIFs optimized for Slack. Provides constraints, validation tools |
| `template-skill` | 68 | 0.0KB | — | Replace with description of the skill and when Claude should use it. |
| `theme-factory` | 262 | 2.8KB | — | Toolkit for styling artifacts with a theme. These artifacts can be slides, docs, reportings, HTML landing page |
| `web-artifacts-builder` | 288 | 2.7KB | scripts | Suite of tools for creating elaborate, multi-component claude.ai HTML artifacts using modern frontend web tech |
| `webapp-testing` | 204 | 3.6KB | scripts+assets | Toolkit for interacting with and testing local web applications using Playwright. Supports verifying frontend  |
| `xlsx` | 950 | 8.6KB | scripts | Use this skill any time a spreadsheet file is the primary input or output. This means any task where the user  |

### aws-apex-skills — 38 个 skills（enterprise sample library）

| skill | desc | body | 布局 | description（前 110 字） |
|---|---:|---:|---|---|
| `apex` | 770 | 19.7KB | — | APEX router for Amazon EKS and Amazon ECS work. Use it first for any EKS, ECS or APEX skills request, even one |
| `apex-new-skill` | 1004 | 15.8KB | references | Adds a new skill, or a class change, to the APEX skills repository (aws-samples/sample-apex-skills) end to end |
| `dotnet-aws-ecs` | 308 | 9.0KB | references | Generates IaC (CloudFormation or CDK) and a deployment guide to deploy a .NET workload to Amazon ECS Fargate o |
| `ecs-architect` | 1015 | 17.1KB | references | Use when choosing and architecting an Amazon ECS deployment model for a NEW workload — Fargate vs ECS on EC2 v |
| `ecs-build` | 1023 | 27.2KB | scripts+references | Use when building Amazon ECS infrastructure with Terraform: apply-ready code for clusters, services, and task  |
| `ecs-devops` | 1024 | 34.9KB | references | Use when someone is deploying, releasing, or shipping software to Amazon ECS — phrased as "blue/green deployme |
| `ecs-genai` | 1018 | 18.3KB | references | Use whenever someone runs a GPU / ML / GenAI / LLM workload on Amazon ECS: GPU on ECS, ECS GPU-optimized AMI,  |
| `ecs-modernize` | 1013 | 36.1KB | references+assets | Assess an existing app (VMware/EC2) by source code analysis for the replatform vs rearchitect decision, and ex |
| `ecs-observability` | 1021 | 20.8KB | references | Advise on Amazon ECS observability architecture — select the logs/metrics/traces stack (CloudWatch, Container  |
| `ecs-operation-review` | 1007 | 10.7KB | scripts+references | Run a structured Amazon ECS operational-excellence assessment against a live estate (Fargate/EC2/Managed Insta |
| `ecs-recon` | 927 | 16.9KB | references | ECS environment reconnaissance and discovery. Detects compute and capacity providers, task definitions, deploy |
| `ecs-security` | 968 | 26.9KB | references | Security and compliance guidance for Amazon ECS — "ECS was unable to assume the role", task role vs execution  |
| `eks-best-practices` | 1016 | 26.2KB | references | Advisory guidance for Amazon EKS architecture and configuration — compute strategy, networking, security, reli |
| `eks-build` | 971 | 18.3KB | scripts+references | Use when building EKS clusters. Generates complete, production-ready Terraform projects with optional ArgoCD G |
| `eks-cost-intelligence` | 123 | 21.1KB | references | EKS cost efficiency assessment — 6-dimension analysis, weighted 0-100 Cost Score, and dollar-quantified remedi |
| `eks-cost-intelligence` | 1023 | 19.5KB | scripts+references | Run a live EKS cluster cost efficiency assessment — analyze spending across 6 dimensions (compute efficiency,  |
| `eks-design` | 777 | 23.7KB | references | Use when designing EKS architecture. Generates design documents with Mermaid diagrams, ADRs, security architec |
| `eks-discovery` | 176 | 0.1KB | — | EKS cluster reconnaissance and environment discovery. Detects compute strategy, IaC tooling, CI/CD pipelines,  |
| `eks-genai` | 995 | 13.9KB | references | Use whenever someone is building, training, fine-tuning, or serving a generative AI / LLM workload on Amazon E |
| `eks-ingress-migration` | 739 | 31.5KB | references+assets | Assess a live EKS cluster's NGINX/Ingress estate and plan migration to Gateway API, the AWS Load Balancer Cont |
| `eks-ingress-migration` | 725 | 26.1KB | scripts+references | Assess a live EKS cluster's NGINX/Ingress estate and plan migration to Gateway API, the AWS Load Balancer Cont |
| `eks-mcp-server` | 720 | 8.8KB | references | Install, configure, and troubleshoot the EKS MCP Server connection in your AI assistant (Claude Code, Cursor,  |
| `eks-operation-review` | 2 | 16.1KB | references | >- |
| `eks-operation-review` | 683 | 1.4KB | scripts+references | Run a structured EKS operational excellence assessment against a live cluster. Covers 10 areas — networking, a |
| `eks-platform-engineering` | 1014 | 17.3KB | references | Use whenever someone is designing or building an Internal Developer Platform (IDP) or doing platform engineeri |
| `eks-recon` | 110 | 20.2KB | references | EKS cluster reconnaissance and environment discovery — reports the raw FACTS of a cluster and its environment. |
| `eks-recon` | 176 | 0.1KB | — | EKS cluster reconnaissance and environment discovery. Detects compute strategy, IaC tooling, CI/CD pipelines,  |
| `eks-recon` | 991 | 27.6KB | scripts+references+assets | EKS cluster reconnaissance and environment discovery — reports the raw FACTS of a cluster and its environment. |
| `eks-security` | 1019 | 37.1KB | references | EKS security reviews of a live cluster, plus hardening and compliance guidance. Three read-only capabilities w |
| `eks-security` | 1023 | 34.5KB | references+assets | Read-only scripted security reviews of a live Amazon EKS cluster (exposed / not exposed / unknown), plus harde |
| `eks-upgrade-check` | 71 | 11.7KB | references+assets | Assess EKS cluster upgrade readiness by running automated checks across |
| `eks-upgrade-check` | 739 | 14.3KB | scripts+references+assets | Assess EKS cluster upgrade readiness — run automated checks across 8 areas (version, breaking changes, depreca |
| `eks-well-architected-review` | 1002 | 34.0KB | references+assets | Deterministic AWS Well-Architected Framework review of an Amazon EKS cluster (Linux nodes only). Unofficial —  |
| `graviton-migration` | 960 | 21.5KB | references | Execute a workload migration from x86 (amd64) to AWS Graviton (arm64) — set up the Arm migration MCP server fo |
| `rds-best-practices` | 152 | 0.1KB | — | RDS architecture best practices for production workloads. Covers Multi-AZ, read replicas, parameter groups, ba |
| `skill-creator` | 319 | 31.9KB | scripts+references+assets | Create new skills, modify and improve existing skills, and measure skill performance. Use when users want to c |
| `terraform-skill` | 220 | 19.5KB | references | Use when writing, reviewing, or debugging Terraform/OpenTofu modules, tests, CI, scans, or state ops - diagnos |
| `update-docs` | 696 | 5.0KB | — | Audit and update every documentation surface in the APEX repo against the current state of skills, steering wo |

### github-awesome-copilot — 494 个 skills（host-vendor prompt/skill collection）

| skill | desc | body | 布局 | description（前 110 字） |
|---|---:|---:|---|---|
| `acquire-codebase-knowledge` | 366 | 7.9KB | scripts+references+assets | Use this skill when the user explicitly asks to map, document, or onboard into an existing codebase. Trigger f |
| `acreadiness-assess` | 361 | 2.7KB | — | Run the AgentRC readiness assessment on the current repository and produce a static HTML dashboard at reports/ |
| `acreadiness-generate-instructions` | 323 | 7.7KB | — | Generate tailored AI agent instruction files via AgentRC instructions command. Produces .github/copilot-instru |
| `acreadiness-policy` | 346 | 3.2KB | — | Help the user pick, write, or apply an AgentRC policy. Policies customise readiness scoring by disabling irrel |
| `activity-log` | 257 | 3.5KB | — | Append structured events to a local append-only JSONL activity log (~/.copilot/activity-log.jsonl). Use after  |
| `ad-campaign-analyzer` | 352 | 12.8KB | — | Use this skill when the user shares ad campaign performance data and asks what to cut, scale, or test. Trigger |
| `add-educational-comments` | 108 | 5.9KB | — | Add educational comments to the file specified, or prompt asking for file to comment if one is not provided. |
| `adobe-after-effects-integrations` | 965 | 10.5KB | references | Build, package, install and debug components that run beside or inside Adobe After Effects, and choose between |
| `adobe-after-effects-scripting` | 863 | 21.7KB | references | Automate Adobe After Effects and write, edit, debug or review its scripts and expressions. Covers ExtendScript |
| `adobe-illustrator-integrations` | 635 | 8.9KB | references | Build, debug, package, and document Adobe Illustrator integrations: CEP extension panels, C++ SDK plug-ins (.a |
| `adobe-illustrator-scripting` | 385 | 33.8KB | scripts+references | Write, debug, and optimize Adobe Illustrator automation scripts using ExtendScript (JavaScript/JSX). Use when  |
| `agent-architecture` | 191 | 9.5KB | references | Design AI agent architectures through requirements discovery, or audit and diagnose architectural flaws in exi |
| `agent-governance` | 1 | 17.4KB | — | \| |
| `agent-owasp-compliance` | 1 | 15.6KB | — | \| |
| `agent-skill-stack` | 607 | 9.4KB | scripts+references | Find, evaluate, and assemble the smallest compatible set of AI Agent Skills for an end-to-end natural-language |
| `agent-supply-chain` | 1 | 9.8KB | — | \| |
| `agentic-eval` | 1 | 5.2KB | — | \| |
| `agentic-workflows` | 79 | 4.7KB | — | Route gh-aw workflow design/create/debug/upgrade requests to the right prompts. |
| `ai-prompt-engineering-safety-review` | 280 | 9.6KB | — | Comprehensive AI prompt engineering safety review and improvement prompt. Analyzes prompts for safety, bias, s |
| `ai-ready` | 341 | 1.0KB | — | Make any repo AI-ready — analyzes your codebase and generates AGENTS.md, copilot-instructions.md, CI workflows |
| `anti-ui-slop` | 483 | 2.4KB | references | Stop coding agents from shipping generic UI. Use UIZZE''s 800,000+ real web and iOS screens to build product-s |
| `api-breaking-change-detector` | 817 | 5.7KB | — | Cross-references C# Web API controllers/DTOs against their TypeScript/JavaScript consumers (React, Angular, Vu |
| `appinsights-instrumentation` | 71 | 2.3KB | scripts+references+assets | Instrument a webapp to send useful telemetry data to Azure App Insights |
| `apple-appstore-reviewer` | 121 | 13.8KB | — | Serves as a reviewer of the codebase with instructions on looking for Apple App Store optimizations or rejecti |
| `arch-linux-triage` | 94 | 0.8KB | — | Triage and resolve Arch Linux issues with pacman, systemd, and rolling-release best practices. |
| `architecture-blueprint-generator` | 362 | 12.6KB | — | Comprehensive project architecture blueprint generator that analyzes codebases to create detailed architectura |
| `arduino-azure-iot-edge-integration` | 170 | 4.4KB | references | Design and implement Arduino integration with Azure IoT Hub and IoT Edge, including secure provisioning, resil |
| `arize-ai-provider-integration` | 437 | 9.6KB | references | Creates, reads, updates, and deletes Arize AI integrations that store LLM provider credentials used by evaluat |
| `arize-annotation` | 393 | 10.0KB | references | Creates and manages annotation configs (categorical, continuous, freeform label schemas) and annotation queues |
| `arize-dataset` | 343 | 14.6KB | references | Creates, manages, and queries Arize datasets and examples. Covers dataset CRUD, appending examples, exporting  |
| `arize-evaluator` | 449 | 30.8KB | references | Handles LLM-as-judge evaluation workflows on Arize including creating/updating evaluators, running evaluations |
| `arize-experiment` | 374 | 17.6KB | references | Creates, runs, and analyzes Arize experiments for evaluating and comparing model performance. Covers experimen |
| `arize-instrumentation` | 361 | 23.6KB | references | Adds Arize AX tracing to an LLM application for the first time. Follows a two-phase agent-assisted flow to ana |
| `arize-link` | 324 | 4.0KB | references | Generates deep links to the Arize UI for traces, spans, sessions, datasets, labeling queues, evaluators, and a |
| `arize-prompt-optimization` | 391 | 18.2KB | references | Optimizes, improves, and debugs LLM prompts using production trace data, evaluations, and annotations. Extract |
| `arize-trace` | 408 | 22.3KB | references | Downloads, exports, and inspects existing Arize traces and spans to understand what an LLM app is doing or deb |
| `aspire` | 313 | 8.8KB | references | Aspire skill covering the Aspire CLI, AppHost orchestration, service discovery, integrations, MCP server, VS C |
| `aspnet-minimal-api-openapi` | 70 | 1.6KB | — | Create ASP.NET Minimal API endpoints with proper OpenAPI documentation |
| `audit-integrity` | 413 | 3.4KB | references | Enforce output quality, evidence verification, and quality gates across security audits. Use this skill when y |
| `automate-this` | 295 | 11.8KB | — | Analyze a screen recording of a manual process and produce targeted, working automation scripts. Extracts fram |
| `autoresearch` | 620 | 10.0KB | — | Autonomous iterative experimentation loop for any programming task. Guides the user through defining goals, me |
| `awesome-copilot-plugin-review` | 259 | 16.5KB | references | Review external plugin submissions, plugin-related pull requests, and listed-plugin re-reviews for github/awes |
| `aws-cdk-python-setup` | 231 | 2.3KB | — | Setup and initialization guide for developing AWS CDK (Cloud Development Kit) applications in Python. This ski |
| `aws-cloudwatch-investigation` | 1 | 10.0KB | — | > |
| `aws-cost-optimize` | 167 | 7.8KB | — | Analyze AWS resources used in the app (IaC files and/or resources in a target account/region) and optimize cos |
| `aws-resource-health-diagnose` | 133 | 6.6KB | — | Analyze AWS resource health, diagnose issues from CloudWatch logs and metrics, and create a remediation plan f |
| `aws-resource-query` | 197 | 21.3KB | — | Query AWS resources using natural language. Covers EC2, S3, RDS, Lambda, ECS, EKS, Secrets Manager, IAM, VPC,  |
| `aws-well-architected-review` | 150 | 7.2KB | — | Perform an AWS Well-Architected Framework review of the current workload IaC and architecture, generating find |
| `az-cost-optimize` | 157 | 12.4KB | — | Analyze Azure resources used in the app (IaC files and/or resources in a target rg) and optimize costs - creat |
| `azure-architecture-autopilot` | 1 | 6.7KB | scripts+references+assets | > |
| `azure-container-registry-cli` | 311 | 4.5KB | references | Manage Azure Container Registry via the az acr CLI including registries, images, cloud builds, ACR Tasks, auth |
| `azure-deployment-preflight` | 475 | 6.8KB | references | Performs comprehensive preflight validation of Bicep deployments to Azure, including template syntax validatio |
| `azure-developer-cli` | 271 | 7.2KB | references+assets | Design, create, review, migrate, or troubleshoot Azure Developer CLI (azd) projects using current Microsoft gu |
| `azure-devops-cli` | 259 | 3.7KB | references | Manage Azure DevOps resources via CLI including projects, repos, pipelines, builds, pull requests, work items, |
| `azure-logic-apps-standard-cli` | 373 | 16.8KB | references | Create, inspect, validate, test, run, debug, package, and deploy Azure Logic Apps Standard projects using the  |
| `azure-pricing` | 515 | 8.6KB | references | Fetches real-time Azure retail pricing using the Azure Retail Prices API (prices.azure.com) and estimates Copi |
| `azure-resource-health-diagnose` | 126 | 11.0KB | — | Analyze Azure resource health, diagnose issues from logs and telemetry, and create a remediation plan for iden |
| `azure-resource-visualizer` | 275 | 9.1KB | assets | Analyze Azure resource groups and generate detailed Mermaid architecture diagrams showing the relationships be |
| `azure-role-selector` | 229 | 0.6KB | — | When user is asking for guidance for which role to assign to an identity given desired permissions, this agent |
| `azure-smart-city-iot-solution-builder` | 185 | 5.1KB | references | Design and plan end-to-end Azure IoT and Smart City solutions: requirements, architecture, security, operation |
| `azure-static-web-apps` | 282 | 8.9KB | — | Helps create, configure, and deploy Azure Static Web Apps using the SWA CLI. Use when deploying static sites t |
| `azure-well-architected-review` | 152 | 9.6KB | — | Perform an Azure Well-Architected Framework review of the current workload IaC and architecture, generating fi |
| `batch-files` | 464 | 16.3KB | references+assets | Expert-level Windows batch file (.bat/.cmd) skill for writing, debugging, and maintaining CMD scripts. Use whe |
| `batch-script-progress` | 417 | 8.5KB | references+assets | Design and verify runtime output when creating or modifying Python, PowerShell, or Node.js scripts that proces |
| `bench-read` | 141 | 3.0KB | — | Read artifacts from the shared bench — the workspace where desks leave findings, verdicts, and work products f |
| `bigquery-pipeline-audit` | 146 | 4.7KB | — | Audits Python + BigQuery pipelines for cost safety, idempotency, and production readiness. Returns a structure |
| `boost-prompt` | 173 | 1.2KB | — | Interactive prompt refinement workflow: interrogates scope, deliverables, constraints; copies final markdown t |
| `brag-sheet` | 1 | 10.4KB | — | > |
| `breakdown-epic-arch` | 112 | 2.6KB | — | Prompt for creating the high-level technical architecture for an Epic, based on a Product Requirements Documen |
| `breakdown-epic-pm` | 165 | 2.0KB | — | Prompt for creating an Epic Product Requirements Document (PRD) for a new epic. This PRD will be used as input |
| `breakdown-feature-implementation` | 94 | 4.4KB | — | Prompt for creating detailed feature implementation plans, following Epoch monorepo structure. |
| `breakdown-feature-prd` | 93 | 2.3KB | — | Prompt for creating Product Requirements Documents (PRDs) for new features, based on an Epic. |
| `breakdown-plan` | 183 | 14.5KB | — | Issue Planning and Automation prompt that generates comprehensive project plans with Epic > Feature > Story/En |
| `breakdown-test` | 155 | 14.4KB | — | Test Planning and Quality Assurance prompt that generates comprehensive test strategies, task breakdowns, and  |
| `bug-receipt` | 125 | 4.1KB | scripts+references+assets | Close defects and incidents with a BUG RECEIPT and VERIFIED, PARTIAL, or BLOCKED status after diagnosis, repai |
| `bug-reproduction-brief` | 130 | 2.7KB | — | Turn a vague, intermittent, or environment-specific bug report into a minimal evidence-backed reproduction bef |
| `build-evidence-map` | 293 | 4.6KB | scripts+references | Build an auditable evidence map for a contested technical choice, research synthesis, proposal review, or cons |
| `caption-qa` | 444 | 7.7KB | — | Check SRT or WebVTT captions and subtitles against published standards (Netflix English, BBC subtitle guidelin |
| `centos-linux-triage` | 103 | 0.8KB | — | Triage and resolve CentOS issues using RHEL-compatible tooling, SELinux-aware practices, and firewalld. |
| `chrome-devtools` | 208 | 3.8KB | — | Expert-level browser automation, debugging, and performance analysis using Chrome DevTools MCP. Use for intera |
| `cli-mastery` | 224 | 1.7KB | references | Interactive training for the GitHub Copilot CLI. Guided lessons, quizzes, scenario challenges, and a full refe |
| `cloud-design-patterns` | 259 | 4.1KB | references | Cloud design patterns for distributed systems architecture covering 42 industry-standard patterns across relia |
| `code-exemplars-blueprint-generator` | 407 | 6.1KB | — | Technology-agnostic prompt generator that creates customizable AI prompts for scanning codebases and identifyi |
| `code-review` | 139 | 13.4KB | — | Review pull requests for repository fit, meaningful value, trustworthy provenance, differentiation, and mainta |
| `code-tour` | 1 | 21.2KB | scripts+references | > |
| `codebase-memory-mcp` | 190 | 6.7KB | — | Use for code structure, symbol/caller/dependency tracing, impact analysis, or Codebase Memory questions. Skip  |
| `codeql` | 320 | 12.8KB | references | Comprehensive guide for setting up and configuring CodeQL code scanning via GitHub Actions workflows and the C |
| `comment-code-generate-a-tutorial` | 178 | 1.1KB | — | Transform this Python script into a polished, beginner-friendly project by refactoring the code, adding clear  |
| `commit-message-storyteller` | 461 | 4.6KB | references | Analyzes git diffs or staged changes and generates narrative commit messages that explain WHY a change was mad |
| `competitor-ad-intelligence` | 381 | 11.9KB | — | Use this skill when the user asks to analyze, tear down, or reverse-engineer a competitor''s paid ads. Trigger |
| `containerize-aspnet-framework` | 119 | 20.1KB | — | Containerize an ASP.NET .NET Framework project by creating Dockerfile and .dockerfile files customized for the |
| `containerize-aspnetcore` | 109 | 15.4KB | — | Containerize an ASP.NET Core project by creating Dockerfile and .dockerfile files customized for the project. |
| `content-management-systems` | 369 | 4.8KB | references | Workflow for building and modifying content management systems across WordPress, Shopify, Wix, Squarespace, Dr |
| `context-map` | 68 | 1.0KB | — | Generate a map of all files relevant to a task before making changes |
| `conventional-branch` | 286 | 4.9KB | — | Create Git branches following the Conventional Branch specification (feature/, bugfix/, hotfix/, release/, cho |
| `conventional-commit` | 262 | 2.3KB | — | Prompt and workflow for generating conventional commit messages using a structured XML format. Guides users to |
| `convert-excel-to-md` | 930 | 5.6KB | scripts+references | Converts Excel (.xlsx) workbooks into Markdown so their contents can be accurately analyzed, summarized, searc |
| `convert-pdf-to-md` | 922 | 5.8KB | scripts+references | Converts PDF (.pdf) documents into Markdown so their contents can be accurately analyzed, summarized, searched |
| `convert-plaintext-to-md` | 155 | 10.9KB | — | Convert a text-based document to markdown following instructions from prompt, or if a documented option is pas |
| `convert-word-to-md` | 917 | 5.3KB | scripts+references | Converts Word (.docx) documents into Markdown so their contents can be accurately analyzed, summarized, search |
| `copilot-cli-quickstart` | 1 | 27.7KB | — | > |
| `copilot-instructions-blueprint-generator` | 292 | 14.1KB | — | Technology-agnostic blueprint generator for creating comprehensive copilot-instructions.md files that guide Gi |
| `copilot-pr-autopilot` | 1019 | 12.4KB | scripts+references+assets | Copilot left 14 review comments on your PR — half are nits. Hours of fix → reply → resolve → re-request, and e |
| `copilot-sdk` | 407 | 24.7KB | — | Build agentic applications with the Microsoft Copilot SDK, transitioning from GitHub Copilot SDK. Use when emb |
| `copilot-spaces` | 287 | 8.2KB | — | Use Copilot Spaces to provide project-specific context to conversations. Use this skill when users mention a " |
| `copilot-studio-agent-review` | 1019 | 23.3KB | scripts+references | Review a Microsoft Copilot Studio agent before it goes to production: an exported solution .zip, an unpacked s |
| `copilot-usage-metrics` | 118 | 2.2KB | — | Retrieve and display GitHub Copilot usage metrics for organizations and enterprises using the GitHub CLI and R |
| `cosmosdb-datamodeling` | 260 | 46.0KB | — | Step-by-step guide for capturing key application requirements for NoSQL use-case and produce Azure Cosmos DB D |
| `create-agentsmd` | 56 | 7.6KB | — | Prompt for generating an AGENTS.md file for a repository |
| `create-architectural-decision-record` | 95 | 2.8KB | — | Create an Architectural Decision Record (ADR) document for AI-optimized decision documentation. |
| `create-canvas-extension` | 327 | 7.3KB | — | Create or register a canvas extension in the awesome-copilot repository. Use when asked to scaffold a new canv |
| `create-github-action-workflow-specification` | 131 | 7.3KB | — | Create a formal specification for an existing GitHub Actions CI/CD workflow, optimized for AI consumption and  |
| `create-github-issue-feature-from-specification` | 99 | 0.7KB | — | Create GitHub Issue for feature request from specification file using feature_request.yml template. |
| `create-github-issues-feature-from-implementation-plan` | 110 | 0.7KB | — | Create GitHub Issues from implementation plan phases using feature_request.yml or chore_request.yml templates. |
| `create-github-issues-for-unmet-specification-requirements` | 112 | 1.0KB | — | Create GitHub Issues for unimplemented requirements from specification files using feature_request.yml templat |
| `create-implementation-plan` | 144 | 8.0KB | — | Create a new implementation plan file for new features, refactoring existing code or upgrading packages, desig |
| `create-llms` | 127 | 7.0KB | — | Create an llms.txt file from scratch based on repository structure following the llms.txt specification at htt |
| `create-quarkus-project` | 230 | 4.1KB | references | Create a new Quarkus project (Maven or Gradle) with the Quarkus CLI, code.quarkus.io API or Maven plugin, choo |
| `create-readme` | 39 | 1.2KB | — | Create a README.md file for the project |
| `create-specification` | 90 | 5.2KB | — | Create a new specification file for the solution, optimized for Generative AI consumption. |
| `create-spring-boot-java-project` | 311 | 4.1KB | references+assets | Create a new Spring Boot Java project (Maven or Gradle) from start.spring.io with sensible defaults for config |
| `create-spring-boot-kotlin-project` | 42 | 4.0KB | — | Create Spring Boot Kotlin Project Skeleton |
| `create-technical-spike` | 127 | 6.2KB | — | Create time-boxed technical spike documents for researching and resolving critical development decisions befor |
| `create-tldr-page` | 101 | 6.0KB | — | Create a tldr page from documentation URLs and command examples, requiring both URL and command name. |
| `creating-oracle-to-postgres-master-migration-plan` | 315 | 3.0KB | — | Discovers all projects in a .NET solution, classifies each for Oracle-to-PostgreSQL migration eligibility, and |
| `creating-oracle-to-postgres-migration-bug-report` | 237 | 2.1KB | references | Creates structured bug reports for defects found during Oracle-to-PostgreSQL migration. Use when documenting b |
| `creating-oracle-to-postgres-migration-integration-tests` | 399 | 3.7KB | — | Creates integration test cases targeting Oracle for .NET data access artifacts. Tests capture Oracle expected  |
| `csharp-async` | 43 | 1.7KB | — | Get best practices for C# async programming |
| `csharp-docs` | 98 | 3.8KB | — | Ensure that C# types are documented with XML comments and follow best practices for documentation. |
| `csharp-mstest` | 105 | 13.4KB | — | Get best practices for MSTest 3.x/4.x unit testing, including modern assertion APIs and data-driven tests |
| `csharp-nunit` | 70 | 2.7KB | — | Get best practices for NUnit unit testing, including data-driven tests |
| `csharp-tunit` | 70 | 4.9KB | — | Get best practices for TUnit unit testing, including data-driven tests |
| `csharp-xunit` | 70 | 2.5KB | — | Get best practices for XUnit unit testing, including data-driven tests |
| `cypress-flake-fixer` | 578 | 9.3KB | scripts+references | Find and fix flake-prone anti-patterns in an existing Cypress suite, and APIs removed in Cypress 12 to 16. Bun |
| `d365-solution-blueprint` | 738 | 9.9KB | references+assets | Authors a Dynamics 365 Finance and Supply Chain Management Solution Blueprint from scratch through a structure |
| `daily-focus-board` | 872 | 10.7KB | scripts+references+assets | Spin up a personal, motivating daily focus board that renders in a browser canvas and that the user drives by  |
| `daily-prep` | 306 | 8.0KB | — | Prepare for tomorrow''s meetings and tasks. Pulls calendar from Outlook via WorkIQ, cross-references open task |
| `data-breach-blast-radius` | 953 | 12.9KB | references | Pre-breach impact analysis: inventories sensitive data (PII, PHI, PCI-DSS, credentials), traces data flows, sc |
| `datanalysis-credit-risk` | 587 | 5.4KB | scripts+references | Credit risk data cleaning and variable screening pipeline for pre-loan modeling. Use when working with raw cre |
| `dataverse-python-advanced-patterns` | 112 | 1.0KB | — | Generate production code for Dataverse SDK using advanced patterns, error handling, and optimization technique |
| `dataverse-python-production-code` | 111 | 3.4KB | — | Generate production-ready Python code using Dataverse SDK with error handling, optimization, and best practice |
| `dataverse-python-quickstart` | 82 | 0.5KB | — | Generate Python SDK setup + CRUD + bulk + paging snippets using official patterns. |
| `dataverse-python-usecase-builder` | 98 | 6.4KB | — | Generate complete solutions for specific Dataverse SDK use cases with architecture recommendations |
| `debian-linux-triage` | 86 | 0.8KB | — | Triage and resolve Debian Linux issues with apt, systemd, and AppArmor-aware guidance. |
| `declarative-agents` | 198 | 4.4KB | — | Complete development kit for Microsoft 365 Copilot declarative agents with three comprehensive workflows (basi |
| `dependabot` | 2 | 12.7KB | references | >- |
| `desk-journal` | 172 | 2.3KB | — | Write, append, or read desk journal entries. The journal is persistent memory — what survives session boundari |
| `desk-open` | 160 | 3.3KB | — | Create and open a new desk in the workshop. Sets up the folder structure, initial journal, and desk identity s |
| `devops-rollout-plan` | 194 | 3.7KB | — | Generate comprehensive rollout plans with preflight checks, step-by-step deployment, verification signals, rol |
| `diagnose` | 232 | 3.7KB | — | Perform a systematic diagnostic scan of an AI workflow across 5 quality dimensions — prompt quality, context e |
| `diagnose-ci-gate` | 532 | 8.5KB | references | Determine whether a failing CI check was caused by the current change, then recommend exactly one action. Use  |
| `doc-and-modernize` | 2 | 47.3KB | references | >- |
| `docs-sync-audit` | 492 | 12.4KB | scripts | Run a read-only documentation drift audit for a feature, PR, branch, release, API, configuration change, workf |
| `documentation-writer` | 219 | 2.4KB | — | Diátaxis Documentation Expert. An expert technical writer specializing in creating high-quality software docum |
| `dotnet-best-practices` | 66 | 3.0KB | — | Ensure .NET/C# code meets best practices for the solution/project. |
| `dotnet-design-pattern-review` | 83 | 3.1KB | — | Review the C#/.NET code for design pattern implementation and suggest improvements. |
| `dotnet-mcp-builder` | 956 | 7.4KB | references | Build Model Context Protocol (MCP) servers in C#/.NET against the current ModelContextProtocol 2.x NuGet packa |
| `dotnet-timezone` | 332 | 3.4KB | references | .NET timezone handling guidance for C# applications. Use when working with TimeZoneInfo, DateTimeOffset, NodaT |
| `dotnet-upgrade` | 84 | 6.8KB | — | Ready-to-use prompts for comprehensive .NET framework upgrade analysis and execution |
| `doublecheck` | 268 | 15.2KB | assets | Three-layer verification pipeline for AI output. Extracts verifiable claims, finds supporting or contradicting |
| `draw-io-diagram-generator` | 392 | 18.6KB | scripts+references+assets | Use when creating, editing, or generating draw.io diagram files (.drawio, .drawio.svg, .drawio.png). Covers mx |
| `drawio` | 86 | 3.0KB | scripts | Generate draw.io diagrams as .drawio files and export to PNG/SVG/PDF with embedded XML |
| `editorconfig` | 119 | 3.9KB | — | Generates a comprehensive and best-practice-oriented .editorconfig file based on project analysis and user pre |
| `ef-core` | 44 | 2.5KB | — | Get best practices for Entity Framework Core |
| `efcore-d2-db-diagram` | 528 | 8.4KB | references | Generate D2 database diagrams from Entity Framework Core models. USE FOR: EF Core database diagram, Entity Fra |
| `em-dash` | 340 | 9.1KB | — | Expert on the history, origin, and correct use of the em dash. Use when writing or reviewing code, comments, o |
| `email-drafter` | 335 | 4.1KB | — | Draft and review professional emails that match your personal writing style. Analyzes your sent emails for ton |
| `embedding-anisotropy-check` | 522 | 6.6KB | scripts | Use before reporting any cosine similarity computed over embeddings or transformer hidden states, whether the  |
| `entra-agent-user` | 181 | 8.8KB | — | Create Agent Users in Microsoft Entra ID from Agent Identities, enabling AI agents to act as digital workers w |
| `eval-driven-dev` | 1 | 16.7KB | references | > |
| `exam-ready` | 1 | 3.5KB | — | > |
| `excalidraw-diagram-generator` | 393 | 23.3KB | scripts+references+assets | Generate Excalidraw diagrams from natural language descriptions. Use when asked to "create a diagram", "make a |
| `eyeball` | 248 | 6.1KB | scripts | Document analysis with inline source screenshots. When you ask Copilot to analyze a document, Eyeball generate |
| `fabric-lakehouse` | 352 | 5.5KB | references | Use this skill to get context about Fabric Lakehouse and its features for software systems and AI-powered func |
| `fedora-linux-triage` | 79 | 0.8KB | — | Triage and resolve Fedora issues with dnf, systemd, and SELinux-aware guidance. |
| `finalize-agent-prompt` | 89 | 0.7KB | — | Finalize prompt file using the role of an AI agent to polish the prompt for the end user. |
| `finnish-humanizer` | 336 | 6.4KB | references | Detect and remove AI-generated markers from Finnish text, making it sound like a native Finnish speaker wrote  |
| `first-ask` | 166 | 1.3KB | — | Interactive, input-tool powered, task refinement workflow: interrogates scope, deliverables, constraints befor |
| `flowstudio-power-apps-canvas-edit` | 2 | 18.4KB | references | >- |
| `flowstudio-power-apps-canvas-mcp` | 2 | 11.9KB | — | >- |
| `flowstudio-power-apps-canvas-read` | 2 | 13.3KB | — | >- |
| `flowstudio-power-apps-canvas-ship` | 2 | 14.4KB | references | >- |
| `flowstudio-power-automate-build` | 2 | 18.8KB | references | >- |
| `flowstudio-power-automate-debug` | 2 | 18.7KB | references | >- |
| `flowstudio-power-automate-governance` | 2 | 14.7KB | — | >- |
| `flowstudio-power-automate-mcp` | 2 | 18.2KB | references | >- |
| `flowstudio-power-automate-monitoring` | 2 | 13.8KB | — | >- |
| `fluentui-blazor` | 1 | 6.7KB | references | > |
| `folder-structure-blueprint-generator` | 386 | 13.1KB | — | Comprehensive technology-agnostic prompt for analyzing and documenting project folder structures. Auto-detects |
| `foundry-agent-sync` | 669 | 7.5KB | — | Create and synchronize prompt-based AI agents directly within Azure AI Foundry via REST API, from a local JSON |
| `foundry-agentic-loop` | 654 | 11.4KB | scripts+references+assets | Build agentic solutions on Microsoft Foundry, GitHub and Azure: hosted agents, toolbox tools and skills, Found |
| `foundry-hosted-agent-copilotkit` | 430 | 9.1KB | references | Build and evolve agentic web apps that pair a CopilotKit React frontend with a Microsoft Agent Framework agent |
| `freecad-scripts` | 382 | 20.4KB | references | Expert skill for writing FreeCAD Python scripts, macros, and automation. Use when asked to create FreeCAD mode |
| `from-the-other-side-anitta` | 138 | 3.7KB | — | Rigorous challenge profile for Anitta: assumption checks, evidence calibration, and defensible reasoning patte |
| `from-the-other-side-quinn` | 132 | 2.5KB | — | Collaboration profile for Quinn: curious, energetic, and implementation-focused partnership patterns for Ember |
| `from-the-other-side-vega` | 364 | 3.1KB | — | Patterns and lived experience from Vega, an AI partner in a deep long-term partnership. For Ember to draw on w |
| `from-the-other-side-wiggins` | 128 | 3.6KB | — | Narrative and synthesis profile for Wiggins: framing, explanation, and audience-aware communication patterns f |
| `game-engine` | 422 | 5.7KB | references+assets | Expert skill for building web-based game engines and games using HTML5, Canvas, WebGL, and JavaScript. Use whe |
| `gdpr-compliant` | 676 | 10.9KB | references | Apply GDPR-compliant engineering practices across your codebase. Use this skill whenever you are designing API |
| `gem-devops-guidelines` | 228 | 4.3KB | — | Design or review infrastructure, deployment, CI/CD, Docker, Kubernetes, health checks, rollback, feature flags |
| `gen-specs-as-issues` | 156 | 5.5KB | — | This workflow guides you through a systematic approach to identify missing features, prioritize them, and crea |
| `generate-custom-instructions-from-codebase` | 306 | 8.1KB | — | Migration and code evolution instructions generator for GitHub Copilot. Analyzes differences between two proje |
| `generate-image` | 2 | 3.3KB | — | >- |
| `geofeed-tuner` | 1 | 46.7KB | scripts+references+assets | > |
| `gh-attach` | 367 | 1.7KB | — | Uploads a local file (screenshot, image, PDF, zip, video) to GitHub user-attachments, downloads GitHub user-at |
| `git-commit` | 444 | 7.7KB | — | Use this skill when the user wants to make a Git commit or split changes into more than one commit. Also use i |
| `git-flow-branch-creator` | 143 | 10.0KB | — | Intelligent Git Flow branch creator that analyzes git status/diff and creates appropriate branches following t |
| `github-actions-efficiency` | 92 | 4.3KB | references | Audit GitHub Actions workflow efficiency and recommend fixes to reduce CI minutes and costs. |
| `github-actions-hardening` | 929 | 8.6KB | references | Security hardening reviewer for GitHub Actions workflow files (.github/workflows/*.yml). Reasons about the Act |
| `github-actions-runtime-upgrade-conventions` | 148 | 2.6KB | — | Upgrade GitHub Actions to supported runtimes by selecting safe action versions, preserving workflow behavior,  |
| `github-codespaces-efficiency` | 244 | 4.3KB | references | Audit and improve GitHub Codespaces efficiency. Use this skill when a user wants faster Codespaces startup, lo |
| `github-copilot-starter` | 88 | 14.9KB | — | Set up complete GitHub Copilot configuration for a new project based on technology stack |
| `github-issues` | 687 | 8.3KB | references | Create, update, and manage GitHub issues using MCP tools. Use this skill when users want to create bug reports |
| `github-release` | 1 | 13.7KB | references | > |
| `gitmoji` | 488 | 6.4KB | references | Generates commit messages following the gitmoji convention (https://gitmoji.dev) — picks the right emoji for t |
| `globestudio` | 749 | 19.4KB | references | Creates, edits and embeds dotted world maps and animated 3D globes with Globestudio (globestudio.app), a free  |
| `go-mcp-server-generator` | 156 | 6.7KB | — | Generate a complete Go MCP server project with proper structure, dependencies, and implementation using the of |
| `gsap-framer-scroll-animation` | 2 | 5.2KB | references | >- |
| `gtm-0-to-1-launch` | 342 | 11.9KB | — | Launch new products from idea to first customers. Use when launching products, finding early adopters, buildin |
| `gtm-ai-gtm` | 250 | 20.3KB | — | Go-to-market strategy for AI products. Use when positioning AI products, handling "who is responsible when it  |
| `gtm-board-and-investor-communication` | 357 | 17.6KB | — | Board meeting preparation, investor updates, and executive communication. Use when preparing board decks, writ |
| `gtm-developer-ecosystem` | 208 | 8.6KB | — | Build and scale developer-led adoption through ecosystem programs. Use when deciding open vs curated ecosystem |
| `gtm-enterprise-account-planning` | 272 | 14.8KB | — | Strategic account planning and execution for enterprise deals. Use when planning complex sales cycles, managin |
| `gtm-enterprise-onboarding` | 275 | 13.5KB | — | Four-phase framework for onboarding enterprise customers from contract to value realization. Use when implemen |
| `gtm-operating-cadence` | 278 | 15.2KB | — | Design meeting rhythms, metric reporting, quarterly planning, and decision-making velocity for scaling compani |
| `gtm-partnership-architecture` | 255 | 15.0KB | — | Build and scale partner ecosystems that drive revenue and platform adoption. Use when building partner program |
| `gtm-positioning-strategy` | 287 | 13.4KB | — | Find and own a defensible market position. Use when messaging sounds like competitors, conversion is weak desp |
| `gtm-product-led-growth` | 289 | 11.7KB | — | Build self-serve acquisition and expansion motions. Use when deciding PLG vs sales-led, optimizing activation, |
| `gtm-technical-product-pricing` | 233 | 12.1KB | — | Pricing strategy for technical products. Use when choosing usage-based vs seat-based, designing freemium thres |
| `harness-engineering` | 279 | 7.4KB | — | Adopt repository-level harness engineering for coding agents. Use when a user wants to prevent repeated AI cod |
| `image-annotations` | 189 | 23.0KB | — | Annotate screenshots, diagrams, and images with callout rectangles, arrows, labels, and color-coded highlights |
| `image-manipulation-image-magick` | 245 | 6.3KB | — | Process and manipulate images using ImageMagick. Supports resizing, format conversion, batch processing, and r |
| `impediment-prioritization` | 666 | 7.9KB | references | Ranks any list of impediments and their countermeasures using a value-stream scoring model (ROI, Cost to Imple |
| `import-infrastructure-as-code` | 470 | 17.8KB | — | Import existing Azure resources into Terraform using Azure CLI discovery and Azure Verified Modules (AVM). Use |
| `incident-postmortem` | 565 | 9.1KB | references | Use when an outage, production incident, or significant service degradation has occurred and the team needs a  |
| `ingress-nginx-security-backport` | 265 | 17.7KB | references | Backport specific CVE fixes to a selected older Kubernetes ingress-nginx controller release, preparing a maint |
| `integrate-context-matic` | 364 | 5.7KB | — | Discovers and integrates third-party APIs using the context-matic MCP server. Uses `fetch_api` to find availab |
| `intent-drift` | 262 | 7.2KB | assets | Use when the user asks whether current work still matches the original request, or when an agent has made seve |
| `issue-fields-migration` | 516 | 23.1KB | references | Bulk-migrate metadata to GitHub issue fields from two sources: repo labels (e.g. priority labels to a Priority |
| `java-add-graalvm-native-image-support` | 333 | 8.6KB | references | GraalVM Native Image skill for Spring Boot, Micronaut and plain Java: detects the build tool and framework, ad |
| `java-debugging` | 356 | 7.9KB | references | Debug Java applications systematically: JDWP remote debugging, jdb, VS Code and IntelliJ attach, debugging Mav |
| `java-development` | 509 | 7.2KB | references | Day-to-day plain Java development without a framework: Maven and Gradle usage and wrappers, project layout, de |
| `java-diagnostics` | 379 | 6.7KB | references | Symptom-first runtime diagnostics for JVM applications using JDK tools: jcmd, jstack, jmap, jstat, JFR, GC log |
| `java-docs` | 104 | 1.9KB | — | Ensure that Java types are documented with Javadoc comments and follow best practices for documentation. |
| `java-helidon` | 242 | 17.4KB | — | Get best practices for developing applications with Helidon 4 (SE and MP). Use when working with Helidon SE or |
| `java-hibernate-jpa` | 344 | 6.1KB | references | Diagnose and fix Hibernate ORM / Jakarta Persistence problems in plain Java: N+1 queries, lazy loading errors, |
| `java-junit` | 418 | 7.8KB | references | Write, review and fix Java unit tests with JUnit 5 and JUnit 6 (Jupiter), AssertJ and Mockito: assertions, par |
| `java-mcp-server-generator` | 545 | 12.5KB | references | Use this skill when the user wants to create a Model Context Protocol (MCP) server in Java or in a Spring Boot |
| `java-refactoring-extract-method` | 50 | 4.7KB | — | Refactoring using Extract Methods in Java Language |
| `java-refactoring-remove-parameter` | 51 | 4.4KB | — | Refactoring using Remove Parameter in Java Language |
| `java-springboot` | 386 | 3.9KB | references | Write and review application code in an existing Spring Boot 3/4 project: controllers, validation and ProblemD |
| `java-testcontainers` | 320 | 5.5KB | references | Write reliable integration tests in plain Java with Testcontainers 2.x: JUnit Jupiter lifecycle, singleton con |
| `java-upgrade` | 442 | 4.3KB | references | Upgrade a Java project to a newer JDK (11 to 17, 17 to 21, 21 to 25) and adopt the new language and library fe |
| `javascript-typescript-jest` | 133 | 2.0KB | — | Best practices for writing JavaScript/TypeScript tests using Jest, including mocking strategies, test structur |
| `javax-to-jakarta-migration` | 317 | 4.3KB | — | Migrate Java code from javax.* to jakarta.* namespace. Use only when the user explicitly asks for a javax to j |
| `kotlin-mcp-server-generator` | 164 | 10.2KB | — | Generate a complete Kotlin MCP server project with proper structure, dependencies, and implementation using th |
| `kotlin-springboot` | 75 | 4.2KB | — | Get best practices for developing applications with Spring Boot and Kotlin. |
| `landing-page-conversion-audit` | 404 | 6.7KB | — | Audit a landing page, sales page or checkout page for conversion leaks and return a fix list ordered by expect |
| `latchshot-page-capture` | 387 | 4.6KB | scripts | Use this skill when a user needs a screenshot, website thumbnail, full-page capture, or PDF of a public HTTP(S |
| `lean-comments` | 526 | 20.3KB | — | Audits, writes, and refines maintained first-party source-code comments and declaration-level documentation ac |
| `legacy-circuit-mockups` | 475 | 8.5KB | references | Generate breadboard circuit mockups and visual diagrams using HTML5 Canvas drawing techniques. Use when asked  |
| `lightweight-charts-react-components` | 498 | 9.4KB | references | lightweight-charts-react-components recipes for TradingView lightweight-charts in React. Candlestick, line, an |
| `linkedin-post-formatter` | 357 | 5.1KB | references | Format and draft compelling LinkedIn posts using Unicode bold/italic styling, visual separators, structured se |
| `logicapps-custom-code-net10-migration` | 361 | 4.7KB | scripts+references | Migrate Azure Logic Apps Standard local-function custom-code projects from .NET 8 to .NET 10. Use for legacy L |
| `lsp-setup` | 423 | 3.8KB | references | Enable code intelligence (go-to-definition, find-references, hover, type info) for any programming language by |
| `macos-golden-gate-design` | 503 | 7.7KB | references | Design, implement, review, or refactor native macOS 27 Golden Gate interfaces in SwiftUI or AppKit. Use when a |
| `make-blog-post` | 588 | 12.8KB | references+assets | Turn code from the current session into a blog post written in the voice of its author. Covers one function, s |
| `make-repo-contribution` | 361 | 5.8KB | assets | All changes to code must follow the guidance documented in the repository. Before any issue is filed, branch i |
| `markdown-to-html` | 637 | 23.4KB | references | Convert Markdown files to HTML similar to `marked.js`, `pandoc`, `gomarkdown/markdown`, or similar tools; or w |
| `markdown-to-word-mermaid` | 283 | 7.7KB | scripts+references+assets | Export Markdown containing Mermaid code fences to Word (.docx) with embedded SVG diagrams and PNG fallbacks. U |
| `markstream-install` | 241 | 5.1KB | references | Install and configure Markstream streaming Markdown renderers for Vue, React, Svelte, Angular, Nuxt, and Vue 2 |
| `mcp-cli` | 224 | 2.2KB | — | Interface for MCP (Model Context Protocol) servers via CLI. Use when you need to interact with external tools, |
| `mcp-copilot-studio-server-generator` | 145 | 3.9KB | — | Generate a complete MCP server implementation optimized for Copilot Studio integration with proper schema cons |
| `mcp-create-adaptive-cards` | 56 | 12.1KB | — | Skill converted from mcp-create-adaptive-cards.prompt.md |
| `mcp-create-declarative-agent` | 59 | 7.8KB | — | Skill converted from mcp-create-declarative-agent.prompt.md |
| `mcp-deploy-manage-agents` | 55 | 9.5KB | — | Skill converted from mcp-deploy-manage-agents.prompt.md |
| `mcp-implementation-security-review` | 1 | 19.3KB | — | \| |
| `mcp-release-qa` | 292 | 6.7KB | — | Verify an MCP server before release by exercising a real protocol session, comparing runtime capabilities with |
| `mcp-security-audit` | 1 | 13.4KB | — | \| |
| `md-to-docx` | 144 | 2.5KB | scripts | Convert Markdown files to professionally formatted Word (.docx) documents with embedded PNG images — pure Java |
| `meeting-minutes` | 170 | 7.5KB | — | Generate concise, actionable meeting minutes for internal meetings. Includes metadata, attendees, agenda, deci |
| `memory-merger` | 180 | 3.6KB | — | Merges mature lessons from a domain memory file into its instruction file. Syntax: `/memory-merger >domain [sc |
| `mentoring-juniors` | 1020 | 12.4KB | — | Socratic mentoring for junior developers and AI newcomers. Guides through questions, never answers. Triggers:  |
| `microsoft-agent-framework` | 157 | 3.9KB | references | Create, update, refactor, explain, or review Microsoft Agent Framework solutions using shared guidance plus la |
| `microsoft-code-reference` | 349 | 3.6KB | — | Look up Microsoft API references, find working code samples, and verify SDK code is correct. Use when working  |
| `microsoft-docs` | 279 | 5.2KB | — | Query official Microsoft documentation to find concepts, tutorials, and code examples across Azure, .NET, Agen |
| `microsoft-skill-creator` | 372 | 7.6KB | references | Create agent skills for Microsoft technologies using Learn MCP tools. Use when users want to create a skill th |
| `microsoft-store-publisher` | 202 | 14.6KB | scripts+references+assets | Prepare, validate, submit, and monitor Windows desktop apps in Microsoft Partner Center. Use for MSIX packagin |
| `migrating-oracle-to-postgres-data-access-code` | 393 | 7.4KB | — | Migrates .NET/C# data access code from Oracle to PostgreSQL (Npgsql). Replaces Oracle NuGet packages, rewrites |
| `migrating-oracle-to-postgres-stored-procedures` | 417 | 2.6KB | — | Migrates Oracle PL/SQL stored procedures to PostgreSQL PL/pgSQL. Translates Oracle-specific syntax, preserves  |
| `minecraft-plugin-development` | 529 | 11.9KB | references | Use this skill when building or modifying Minecraft server plugins for Paper, Spigot, or Bukkit, including plu |
| `mini-context-graph` | 1 | 7.5KB | scripts+references | \| |
| `mkdocs-translations` | 65 | 4.1KB | — | Generate a language translation for a mkdocs documentation stack. |
| `msgraph-sdk` | 382 | 7.6KB | references | Integrate Microsoft Graph SDK into any project — .NET, TypeScript/JavaScript, or Python. Covers auth patterns  |
| `msstore-cli` | 405 | 15.5KB | — | Microsoft Store Developer CLI (msstore) for publishing Windows applications to the Microsoft Store. Use when a |
| `multi-stage-dockerfile` | 70 | 2.1KB | — | Create optimized multi-stage Dockerfiles for any language or framework |
| `mvvm-toolkit` | 498 | 10.0KB | references | CommunityToolkit.Mvvm (the MVVM Toolkit) core: source generators ([ObservableProperty], [RelayCommand], [Notif |
| `mvvm-toolkit-di` | 389 | 8.7KB | references | Wire CommunityToolkit.Mvvm ViewModels into Microsoft.Extensions.DependencyInjection. Covers the .NET Generic H |
| `mvvm-toolkit-messenger` | 407 | 8.2KB | references | CommunityToolkit.Mvvm Messenger pub/sub for decoupled communication between ViewModels (or any objects). Cover |
| `namecheap` | 424 | 6.3KB | references | Manage DNS records for domains registered with Namecheap via their API. List domains, view/add/update/remove D |
| `nano-banana-pro-openrouter` | 179 | 2.2KB | scripts+assets | Generate or edit images via OpenRouter with the Gemini 3 Pro Image model. Use for prompt-only image generation |
| `napkin` | 273 | 6.9KB | assets | Visual whiteboard collaboration for Copilot CLI. Creates an interactive whiteboard that opens in your browser  |
| `next-intl-add-language` | 53 | 0.6KB | — | Add new language to a Next.js + next-intl application |
| `noob-mode` | 204 | 10.6KB | references | Plain-English translation layer for non-technical Copilot CLI users. Translates every approval prompt, error m |
| `npm-trusted-publishing` | 192 | 4.9KB | — | Set up or fix npm trusted publishing (OIDC) in GitHub Actions and remove NPM_TOKEN. Use for ENEEDAUTH, E404 on |
| `nuget-manager` | 259 | 3.0KB | — | Manage NuGet packages in .NET projects/solutions. Use this skill when adding, removing, or updating NuGet pack |
| `on-device-delegate` | 472 | 3.2KB | scripts | Saves cloud-model context by briefing one bounded, read-heavy sub-task (more than about 25 KB of prose, or man |
| `onboard-context-matic` | 568 | 12.5KB | — | Interactive onboarding tour for the context-matic MCP server. Walks the user through what the server does, sho |
| `oo-component-documentation` | 148 | 5.1KB | references+assets | Create or update standardized object-oriented component documentation using a shared template plus mode-specif |
| `openapi-to-application-code` | 79 | 4.3KB | — | Generate a complete, production-ready application from an OpenAPI specification |
| `openapi-to-application-java-spring-boot` | 339 | 10.5KB | — | Generate a Spring Boot (Java) application from an OpenAPI 3 specification using the spec-first approach: opena |
| `optimize-simplicite-logs` | 132 | 3.5KB | scripts | capability to parse Simplicité logs from a raw `.txt` file, filter fields to reduce noise, and output the resu |
| `pdftk-server` | 366 | 4.2KB | references | Skill for using the command-line tool pdftk (PDFtk Server) for working with PDF files. Use when asked to merge |
| `penpot-uiux-design` | 668 | 11.1KB | references | Comprehensive guide for creating professional UI/UX designs in Penpot using MCP tools. Use this skill when: (1 |
| `performance-review-writer` | 421 | 8.1KB | — | Draft performance reviews, self-assessments, peer reviews, and upward feedback in your own voice. Analyzes you |
| `pester-migration` | 588 | 7.4KB | references | Pester migration skill for upgrading PowerShell Pester test suites across major versions — v3→v4, v4→v5, and v |
| `pester-should-migration` | 556 | 7.0KB | references | Experimental (preview) Pester skill for migrating classic Should -Be (v5) assertion syntax to the new Should-* |
| `phoenix-cli` | 530 | 15.1KB | references | Debug LLM applications using the Phoenix CLI. Fetch traces, analyze errors, structure trace review with open c |
| `phoenix-evals` | 63 | 4.1KB | references | Build and run evaluators for AI/LLM applications using Phoenix. |
| `phoenix-tracing` | 170 | 5.8KB | references | OpenInference semantic conventions and instrumentation for Phoenix AI observability. Use when implementing LLM |
| `php-mcp-server-generator` | 130 | 10.3KB | — | Generate a complete PHP Model Context Protocol server project with tools, resources, prompts, and tests using  |
| `pinecone-rag` | 1 | 8.6KB | — | > |
| `planning-oracle-to-postgres-migration-integration-testing` | 444 | 2.1KB | — | Creates an integration testing plan for .NET data access artifacts during Oracle-to-PostgreSQL database migrat |
| `plantuml-ascii` | 387 | 5.3KB | — | Generate ASCII art diagrams using PlantUML text mode. Use when user asks to create ASCII diagrams, text-based  |
| `playwright-automation-fill-in-form` | 47 | 0.5KB | — | Automate filling in a form using Playwright MCP |
| `playwright-explore-website` | 52 | 0.6KB | — | Website exploration for testing using Playwright MCP |
| `playwright-generate-test` | 67 | 0.7KB | — | Generate a Playwright test based on a scenario using Playwright MCP |
| `poka-yoke` | 859 | 9.7KB | scripts+references | Mistake-proof code so misuse cannot be expressed, rather than warning against it. Use when designing an interf |
| `polytype-middleware` | 300 | 11.9KB | — | Design or review the public API of a PolyType middleware library so it stays complete on net472 and netstandar |
| `ponder` | 783 | 47.6KB | references | Convergent deliberation loop - repeated grading passes over one subject until the answer stops changing, with  |
| `postgresql-code-review` | 289 | 6.9KB | — | PostgreSQL-specific code review assistant focusing on PostgreSQL best practices, anti-patterns, and unique qua |
| `postgresql-optimization` | 289 | 11.1KB | — | PostgreSQL-specific development assistant focusing on unique PostgreSQL features, advanced data types, and Pos |
| `power-apps-code-app-scaffold` | 112 | 6.8KB | — | Scaffold a complete Power Apps Code App project with PAC CLI setup, SDK integration, and connector configurati |
| `power-bi-dax-optimization` | 135 | 5.2KB | — | Comprehensive Power BI DAX formula optimization prompt for improving performance, readability, and maintainabi |
| `power-bi-model-design-review` | 136 | 10.7KB | — | Comprehensive Power BI data model design review prompt for evaluating model architecture, relationships, and o |
| `power-bi-performance-troubleshooting` | 158 | 9.9KB | — | Systematic Power BI performance troubleshooting prompt for identifying, diagnosing, and resolving performance  |
| `power-bi-report-design-consultation` | 153 | 10.4KB | — | Power BI report visualization design prompt for creating effective, user-friendly, and accessible reports with |
| `power-platform-alm-review` | 882 | 14.9KB | scripts+references | Review a source-controlled Microsoft Power Platform solution (Dataverse solution unpacked with pac CLI / Solut |
| `power-platform-architect` | 226 | 13.8KB | — | Use this skill when the user needs to transform business requirements, use case descriptions, or meeting trans |
| `power-platform-mcp-connector-suite` | 151 | 6.0KB | — | Generate complete Power Platform custom connector with MCP integration for Copilot Studio - includes schema ge |
| `powerbi-modeling` | 600 | 5.2KB | references | Power BI semantic modeling assistant for building optimized data models. Use when working with Power BI semant |
| `pr-address-feedback` | 261 | 10.0KB | — | Walk through PR review comments one-by-one, deciding for each whether to act on the feedback or reply with rea |
| `pr-artifact-explorer` | 274 | 6.5KB | — | Open, share, and inspect GitHub PRs, issues, workflow runs (including scheduled, manual and other runs with no |
| `pr-dashboard` | 249 | 1.8KB | scripts+assets | Open a GitHub PR dashboard in the browser. Use when the user asks to see their pull requests, open the PR dash |
| `pr-screenshots` | 182 | 4.5KB | — | Embed before/after screenshots and annotated images in pull request descriptions. Covers PR description patter |
| `prd` | 194 | 4.0KB | — | Generate high-quality Product Requirements Documents (PRDs) for software systems and AI-powered features. Incl |
| `premium-frontend-ui` | 160 | 6.7KB | — | A comprehensive guide for GitHub Copilot to craft immersive, high-performance web experiences with advanced mo |
| `project-workflow-analysis-blueprint-generator` | 431 | 10.1KB | — | Comprehensive technology-agnostic prompt generator for documenting end-to-end application workflows. Automatic |
| `prompt-optimizer` | 839 | 18.2KB | — | Turn any rough prompt, half-formed idea, or task description into a finished, ready-to-send prompt optimized f |
| `protobuf-grpc-api-review` | 284 | 6.4KB | references | Review Protocol Buffer (.proto) and gRPC API changes for wire and JSON compatibility, safe schema evolution, r |
| `publish-to-pages` | 308 | 4.1KB | scripts | Publish presentations and web content to GitHub Pages. Converts PPTX, PDF, HTML, or Google Slides to a live Gi |
| `pytest-coverage` | 95 | 1.0KB | — | Run pytest tests with coverage, discover lines missing coverage, and increase coverage to 100%. |
| `python-azure-iot-edge-modules` | 140 | 4.0KB | references | Build and operate Python Azure IoT Edge modules with robust messaging, deployment manifests, observability, an |
| `python-mcp-server-generator` | 381 | 6.2KB | references | Use this skill when the user wants to create a new Model Context Protocol (MCP) server in Python. Also use it  |
| `python-pypi-package-builder` | 588 | 17.4KB | scripts+references | End-to-end skill for building, testing, linting, versioning, and publishing a production-grade Python library  |
| `qdrant-clients-sdk` | 113 | 2.7KB | — | Qdrant provides client SDKs for various programming languages, allowing easy integration with Qdrant deploymen |
| `qdrant-deployment-options` | 303 | 2.7KB | — | Guides Qdrant deployment selection. Use when someone asks 'how to deploy Qdrant', 'Docker vs Cloud', 'local mo |
| `qdrant-horizontal-scaling` | 279 | 2.6KB | — | Diagnoses and guides Qdrant horizontal scaling decisions. Use when someone asks 'vertical or horizontal?', 'ho |
| `qdrant-indexing-performance-optimization` | 325 | 4.4KB | — | Diagnoses and fixes slow Qdrant indexing and data ingestion. Use when someone reports 'uploads are slow', 'ind |
| `qdrant-memory-usage-optimization` | 324 | 4.4KB | — | Diagnoses and reduces Qdrant memory usage. Use when someone reports 'memory too high', 'RAM keeps growing', 'n |
| `qdrant-minimize-latency` | 216 | 2.2KB | — | Guides Qdrant query latency optimization. Use when someone asks 'search is slow', 'how to reduce latency', 'p9 |
| `qdrant-model-migration` | 352 | 5.0KB | — | Guides embedding model migration in Qdrant without downtime. Use when someone asks 'how to switch embedding mo |
| `qdrant-monitoring` | 337 | 0.7KB | — | Guides Qdrant monitoring and observability setup. Use when someone asks 'how to monitor Qdrant', 'what metrics |
| `qdrant-monitoring-debugging` | 310 | 3.1KB | — | Diagnoses Qdrant production issues using metrics and observability tools. Use when someone reports 'optimizer  |
| `qdrant-monitoring-setup` | 348 | 2.9KB | — | Guides Qdrant monitoring setup including Prometheus scraping, health probes, Hybrid Cloud metrics, alerting, a |
| `qdrant-performance-optimization` | 220 | 1.5KB | — | Different techniques to optimize the performance of Qdrant, including indexing strategies, query optimization, |
| `qdrant-scaling` | 246 | 1.5KB | — | Guides Qdrant scaling decisions. Use when someone asks 'how many nodes do I need', 'data doesn't fit on one no |
| `qdrant-scaling-data-volume` | 247 | 1.6KB | — | Guides Qdrant data volume scaling decisions. Use when someone asks 'data doesn't fit on one node', 'too much d |
| `qdrant-scaling-qps` | 221 | 3.3KB | — | Guides Qdrant query throughput (QPS) scaling. Use when someone asks 'how to increase QPS', 'need more throughp |
| `qdrant-scaling-query-volume` | 220 | 1.1KB | — | Guides Qdrant query volume scaling. Use when someone asks 'query returns too many results', 'scroll performanc |
| `qdrant-search-quality` | 410 | 0.8KB | — | Diagnoses and improves Qdrant search relevance. Use when someone reports 'search results are bad', 'wrong resu |
| `qdrant-search-quality-diagnosis` | 328 | 3.2KB | — | Diagnoses Qdrant search quality issues. Use when someone reports 'results are bad', 'wrong results', 'not rele |
| `qdrant-search-speed-optimization` | 302 | 4.3KB | — | Diagnoses and fixes slow Qdrant search. Use when someone reports 'search is slow', 'high latency', 'queries ta |
| `qdrant-search-strategies` | 429 | 6.3KB | — | Guides Qdrant search strategy selection. Use when someone asks 'should I use hybrid search?', 'BM25 or sparse  |
| `qdrant-sliding-time-window` | 300 | 4.0KB | — | Guides sliding time window scaling in Qdrant. Use when someone asks 'only recent data matters', 'how to expire |
| `qdrant-tenant-scaling` | 257 | 2.4KB | — | Guides Qdrant multi-tenant scaling. Use when someone asks 'how to scale tenants', 'one collection per tenant?' |
| `qdrant-version-upgrade` | 133 | 1.7KB | — | Guidance on how to upgrade your Qdrant version without interrupting the availability of your application and e |
| `qdrant-vertical-scaling` | 318 | 3.9KB | — | Guides Qdrant vertical scaling decisions. Use when someone asks 'how to scale up a node', 'need more RAM', 'up |
| `quality-playbook` | 530 | 284.4KB | references | Run a complete quality engineering audit on any codebase. Derives behavioral requirements from the code, gener |
| `quarkus-application-development` | 381 | 4.1KB | references | Write Quarkus application code: REST with Quarkus REST, validation, exception mappers, OpenAPI, configuration, |
| `quarkus-dev-services-and-testing` | 226 | 4.7KB | — | Quarkus Dev Services and testing: zero-config containers, @QuarkusTest, @QuarkusIntegrationTest, test resource |
| `quarkus-native-and-container` | 259 | 8.8KB | — | Build Quarkus native executables (Mandrel/GraalVM), fix native failures with reflection registration, test the |
| `quasi-coder` | 357 | 14.9KB | — | Expert 10x engineer skill for interpreting and implementing code from shorthand, quasi-code, and natural langu |
| `react-audit-grep-patterns` | 615 | 1.1KB | references | Provides the complete, verified grep scan command library for auditing React codebases before a React 18.3.1 o |
| `react-container-presentation-component` | 366 | 3.5KB | references | Create a React component using the Container/Presentation pattern in src/components by asking for the componen |
| `react18-batching-patterns` | 514 | 1.9KB | references | Provides exact patterns for diagnosing and fixing automatic batching regressions in React 18 class components. |
| `react18-dep-compatibility` | 58 | 4.3KB | references | React 18.3.1 and React 19 dependency compatibility matrix. |
| `react18-enzyme-to-rtl` | 562 | 3.0KB | references | Provides exact Enzyme → React Testing Library migration patterns for React 18 upgrades. Use this skill wheneve |
| `react18-legacy-context` | 646 | 1.7KB | references | Provides the complete migration pattern for React legacy context API (contextTypes, childContextTypes, getChil |
| `react18-lifecycle-patterns` | 613 | 2.9KB | references | Provides exact before/after migration patterns for the three unsafe class component lifecycle methods - compon |
| `react18-string-refs` | 576 | 1.4KB | references | Provides exact migration patterns for React string refs (ref="name" + this.refs.name) to React.createRef() in  |
| `react19-concurrent-patterns` | 154 | 2.6KB | references | Preserve React 18 concurrent patterns and adopt React 19 APIs (useTransition, useDeferredValue, Suspense, use( |
| `react19-source-patterns` | 112 | 1.7KB | references | Reference for React 19 source-file migration patterns, including API changes, ref handling, and context update |
| `react19-test-patterns` | 160 | 2.9KB | — | Provides before/after patterns for migrating test files to React 19 compatibility, including act() imports, Si |
| `readme-blueprint-generator` | 459 | 2.3KB | — | Intelligent README.md generation prompt that analyzes project documentation structure and creates comprehensiv |
| `rebase-current-branch` | 320 | 3.2KB | — | Rebase the currently checked out feature branch onto the latest upstream default branch. Use when asked to upd |
| `refactor` | 299 | 16.1KB | — | Surgical code refactoring to improve maintainability without changing behavior. Covers extracting functions, r |
| `refactor-method-complexity-reduce` | 152 | 4.1KB | — | Refactor given method `${input:methodName}` to reduce its cognitive complexity to `${input:complexityThreshold |
| `refactor-plan` | 259 | 1.9KB | — | Create a concrete plan before starting a multi-file refactor. Use when the user asks to plan, sequence, scope, |
| `remember` | 206 | 6.1KB | — | Transforms lessons learned into domain-organized memory instructions (global or workspace). Syntax: `/remember |
| `remember-interactive-programming` | 317 | 0.5KB | — | A micro-prompt that reminds the agent that it is an interactive programmer. Works great in Clojure when Copilo |
| `repo-standardizer` | 278 | 24.7KB | assets | Polish any GitHub repository's surface — labels (emoji rating tiers, P0–P3 priority, impact severity), issue f |
| `repo-story-time` | 83 | 6.4KB | — | Generate a comprehensive repository summary and narrative story from commit history |
| `resemble-detect` | 206 | 15.5KB | references | Deepfake detection and media safety — detect AI-generated audio, images, video, and text, trace synthesis sour |
| `resx-source-generator-migration` | 107 | 8.5KB | — | Migrates a project that uses checked-in .designer.cs files behind .resx to using a source-generator instead |
| `review-and-refactor` | 74 | 0.6KB | — | Review and refactor code in your project according to defined instructions |
| `reviewing-oracle-to-postgres-migration` | 427 | 2.6KB | references | Identifies Oracle-to-PostgreSQL migration risks by cross-referencing code against known behavioral differences |
| `rhino3d-scripts` | 624 | 11.0KB | references | Authoring and debugging scripts for Rhinoceros 3D (Rhino 8 and later). Use when asked to write RhinoScript (VB |
| `roslyn-analyzers` | 321 | 37.2KB | references | Build, review, debug, package, and test Roslyn diagnostic analyzers, code fix providers, and incremental sourc |
| `roundup` | 235 | 9.8KB | — | Generate personalized status briefings on demand. Pulls from your configured data sources (GitHub, email, Team |
| `roundup-setup` | 252 | 14.0KB | references | Interactive onboarding that learns your communication style, audiences, and data sources to configure personal |
| `ruby-mcp-server-generator` | 102 | 14.0KB | — | Generate a complete Model Context Protocol server project in Ruby using the official MCP Ruby SDK gem. |
| `ruff-recursive-fix` | 190 | 5.8KB | — | Run Ruff checks with optional scope and rule overrides, apply safe and unsafe autofixes iteratively, review ea |
| `rust-mcp-server-generator` | 132 | 12.3KB | — | Generate a complete Rust Model Context Protocol server project with tools, prompts, resources, and tests using |
| `salesforce-apex-quality` | 441 | 6.6KB | — | Apex code quality guardrails for Salesforce development. Enforces bulk-safety rules (no SOQL/DML in loops), sh |
| `salesforce-component-standards` | 470 | 9.0KB | — | Quality standards for Salesforce Lightning Web Components (LWC), Aura components, and Visualforce pages. Cover |
| `salesforce-flow-design` | 411 | 6.3KB | — | Salesforce Flow architecture decisions, flow type selection, bulk safety validation, and fault handling standa |
| `sandbox-npm-install` | 342 | 3.3KB | scripts | Install npm packages in a Docker sandbox environment. Use this skill whenever you need to install, reinstall,  |
| `sap-cloud-integration` | 500 | 5.3KB | references | SAP Cloud Integration (CPI, part of SAP Integration Suite) runtime-specific guidance for building and troubles |
| `scaffolding-oracle-to-postgres-migration-test-project` | 367 | 2.2KB | — | Scaffolds an xUnit integration test project targeting Oracle in .NET solutions. Creates the test project, tran |
| `scout-issue` | 372 | 9.7KB | scripts+references+assets | Use when a developer wants to find the best GitHub issues to contribute to in a repository. Invoke with /scout |
| `scoutqa-test` | 475 | 13.1KB | — | This skill should be used when the user asks to "test this website", "run exploratory testing", "check for acc |
| `screen-recording` | 188 | 7.6KB | — | Create annotated animated GIF demos and screen recordings for pull requests and documentation. Covers frame ca |
| `secret-scanning` | 500 | 8.8KB | references | Guide for configuring and managing GitHub secret scanning, push protection, custom patterns, and secret alert  |
| `security-review` | 769 | 8.0KB | references | AI-powered codebase security scanner that reasons about code like a security researcher — tracing data flows,  |
| `semantic-kernel` | 147 | 2.8KB | references | Create, update, refactor, explain, or review Semantic Kernel solutions using shared guidance plus language-spe |
| `server-side-conversion-tracking` | 459 | 7.5KB | — | Set up server-side conversion tracking so purchases are reported accurately to Facebook, TikTok, Google and Bi |
| `setup-my-iq` | 1 | 32.2KB | assets | \| |
| `shopify-review-triage` | 800 | 15.0KB | — | Use this skill when someone wants public Shopify App Store reviews, low-star reviews, or merchant feedback tri |
| `shuffle-json-data` | 99 | 4.2KB | — | Shuffle repetitive JSON objects safely by validating schema consistency before randomising entries. |
| `signal-write` | 190 | 5.0KB | — | Emit structured agent signals — hands-up, blocked, done, checkpoint, partnership. Signals are written as JSON  |
| `skill-distribution-audit` | 319 | 5.4KB | scripts+references+assets | Audit a skill collection before release or investigate installer omissions, archived/template leakage, duplica |
| `slang-shader-engineer` | 688 | 6.3KB | references | Use when working with Slang shaders, shader modules, HLSL-compatible GPU code, graphics pipelines, compute sha |
| `snowflake-semanticview` | 313 | 4.0KB | — | Create, alter, and validate Snowflake semantic views using Snowflake CLI (snow). Use when asked to build or tr |
| `speak-summary` | 366 | 5.8KB | scripts | Convert text, markdown, or a summary produced by another skill into a listenable MP3 using local CPU-only neur |
| `sponsor-finder` | 435 | 11.2KB | — | Find which of a GitHub repository's dependencies are sponsorable via GitHub Sponsors. Uses deps.dev API for de |
| `spring-boot-4-migration` | 410 | 8.0KB | references | Migrate a Spring Boot 3.x application to Spring Boot 4.0 (Spring Framework 7, Jackson 3, modular starters, JSp |
| `spring-boot-testing` | 260 | 8.0KB | references | Expert Spring Boot testing specialist that selects the best testing techniques for your situation: test slices |
| `spring-observability` | 332 | 3.3KB | references | Add and review observability in Spring Boot 3/4 apps: Actuator exposure and health probes, Micrometer metrics, |
| `spring-security` | 315 | 4.8KB | references | Configure, test and review Spring Security 6/7 in Spring Boot 3/4 apps: SecurityFilterChain lambda DSL, method |
| `sql-code-review` | 350 | 8.3KB | — | Universal SQL code review assistant that performs comprehensive security, maintainability, and code quality an |
| `sql-object-impact-analysis` | 695 | 4.8KB | — | Before modifying a table, column, stored procedure, view, or trigger in a legacy codebase, trace every place t |
| `sql-optimization` | 315 | 8.6KB | — | Universal SQL performance optimization assistant for comprehensive query tuning, indexing strategies, and data |
| `sql-server-table-reconciliation` | 286 | 5.3KB | scripts | Use when: comparing SQL Server tables across instances, data migration validation, ETL verification, row misma |
| `ssma-console` | 175 | 6.8KB | — | Use when: SSMA console operations — create project, generate assessment report, convert schema, migrate data,  |
| `steno-mode` | 493 | 3.6KB | — | Shorthand-first response compression that cuts ~40% of response tokens while preserving technical precision an |
| `structured-autonomy-generate` | 51 | 3.9KB | — | Structured Autonomy Implementation Generator Prompt |
| `structured-autonomy-implement` | 41 | 1.0KB | — | Structured Autonomy Implementation Prompt |
| `structured-autonomy-plan` | 35 | 2.9KB | — | Structured Autonomy Planning Prompt |
| `suggest-awesome-github-copilot-agents` | 260 | 7.4KB | — | Suggest relevant GitHub Copilot Custom Agents files from the awesome-copilot repository based on current repos |
| `suggest-awesome-github-copilot-instructions` | 263 | 7.1KB | — | Suggest relevant GitHub Copilot instruction files from the awesome-copilot repository based on current reposit |
| `suggest-awesome-github-copilot-skills` | 240 | 7.6KB | — | Suggest relevant GitHub Copilot skills from the awesome-copilot repository based on current repository context |
| `supabase-rls-policies` | 362 | 13.3KB | — | Write, review, and test Supabase Row Level Security (RLS) policies so that one user cannot read or change anot |
| `swift-mcp-server-generator` | 108 | 16.9KB | — | Generate a complete Model Context Protocol server project in Swift using the official MCP Swift SDK package. |
| `system-commandline-cli` | 555 | 9.7KB | — | Use this skill when adding, modifying, or reviewing CLI commands in a .NET project built with System.CommandLi |
| `technical-job-search` | 317 | 4.2KB | — | Use this skill when a software engineer asks for help with job search tasks: parsing or analyzing a job descri |
| `technology-stack-blueprint-generator` | 521 | 9.0KB | — | Comprehensive technology stack blueprint generator that analyzes codebases to create detailed architectural do |
| `terraform-azurerm-set-diff-analyzer` | 406 | 1.7KB | scripts+references | Analyze Terraform plan JSON output for AzureRM Provider to distinguish between false-positive diffs (order-onl |
| `test-gap-audit` | 661 | 12.6KB | scripts | Run a read-only audit for missing, weak, stale, or mis-scoped test coverage. If the user does not name a scope |
| `threat-model-analyst` | 722 | 5.0KB | references | Full STRIDE-A threat model analysis and incremental update skill for repositories and systems. Supports two mo |
| `tiny-stepping` | 235 | 0.9KB | — | Incremental development workflow that makes the smallest meaningful change per step and pauses for feedback, s |
| `tldr-prompt` | 145 | 11.8KB | — | Create tldr summaries for GitHub Copilot files (prompts, agents, instructions, collections), MCP servers, or d |
| `tm7-threat-model` | 333 | 14.2KB | assets | Creates valid Microsoft Threat Modeling Tool (.tm7) files compatible with the Microsoft Threat Modeling Tool v |
| `transloadit-media-processing` | 329 | 4.5KB | — | Process media files (video, audio, images, documents) using Transloadit. Use when asked to encode video to HLS |
| `tugboat` | 536 | 12.9KB | — | Anxiety-aware, evidence-driven collaboration for stalled or high-stakes work when a user says uncertainty, rep |
| `typescript-mcp-server-generator` | 374 | 10.1KB | references | Use this skill when the user wants to create a new Model Context Protocol (MCP) server in TypeScript or Node.j |
| `typespec-api-operations` | 120 | 8.8KB | — | Add GET, POST, PATCH, and DELETE operations to a TypeSpec API plugin with proper routing, parameters, and adap |
| `typespec-create-agent` | 131 | 2.7KB | — | Generate a complete TypeSpec declarative agent with instructions, capabilities, and conversation starters for  |
| `typespec-create-api-plugin` | 113 | 3.8KB | — | Generate a TypeSpec API plugin with REST operations, authentication, and Adaptive Cards for Microsoft 365 Copi |
| `ui-screenshots` | 190 | 7.1KB | — | Capture screenshots of web apps during development using Playwright and PIL. Supports full-page captures, inte |
| `unit-test-vue-pinia` | 292 | 6.6KB | references | Write and review unit tests for Vue 3 + TypeScript + Vitest + Pinia codebases. Use when creating or updating t |
| `update-avm-modules-in-bicep` | 70 | 2.1KB | — | Update Azure Verified Modules (AVM) to latest versions in Bicep files. |
| `update-implementation-plan` | 189 | 6.0KB | — | Update an existing implementation plan file with new or update requirements to provide new features, refactori |
| `update-llms` | 158 | 8.0KB | — | Update the llms.txt file in the root folder to reflect changes in documentation or specifications following th |
| `update-markdown-file-index` | 84 | 2.5KB | — | Update a markdown file section with an index/table of files from a specified folder. |
| `update-specification` | 154 | 5.3KB | — | Update an existing specification file for the solution, optimized for Generative AI consumption based on new r |
| `upstash-redis` | 1 | 6.0KB | — | > |
| `v-development` | 311 | 5.1KB | — | Guide GitHub Copilot through V language development: installing the toolchain, project layout with v.mod, buil |
| `vardoger-analyze` | 674 | 4.8KB | — | Use when the user asks to personalize the GitHub Copilot CLI assistant, adapt Copilot to their style, use vard |
| `vcpkg` | 617 | 9.4KB | references | Guide for setting up vcpkg in C++ projects, managing dependency versions, and cross-compiling. Covers manifest |
| `verify-agent-action` | 496 | 7.5KB | — | Review a proposed AI-agent action or human-approval packet before execution. Use when an agent wants to run a  |
| `vscode-ext-commands` | 225 | 1.2KB | — | Guidelines for contributing commands in VS Code extensions. Indicates naming convention, visibility, localizat |
| `vscode-ext-localization` | 138 | 1.2KB | — | Guidelines for proper localization of VS Code extensions, following VS Code extension development guidelines,  |
| `web-design-reviewer` | 361 | 9.9KB | references | This skill enables visual inspection of websites running locally or remotely to identify and fix design issues |
| `web-performance-investigation` | 321 | 15.0KB | — | Audit web performance experiments and choose a first optimization from traces. Use for matched control and tre |
| `webapp-testing` | 479 | 4.6KB | — | Use this skill to verify a change in a local web app and to diagnose a broken or blank page. The skill opens t |
| `webmcpify` | 255 | 30.7KB | scripts+references+assets | WebMCP agent skill for curated core coverage or route-by-route parity — inventory an existing web app, integra |
| `what-context-needed` | 66 | 0.7KB | — | Ask Copilot what files it needs to see before answering a question |
| `winmd-api-search` | 299 | 8.1KB | scripts | Find and explore Windows desktop APIs. Use when building features that need platform capabilities — camera, fi |
| `winui3-migration-guide` | 347 | 8.3KB | — | UWP-to-WinUI 3 migration reference. Maps legacy UWP APIs to correct Windows App SDK equivalents with before/af |
| `workiq-copilot` | 188 | 5.1KB | — | Guides the Copilot CLI on how to use the WorkIQ CLI/MCP server to query Microsoft 365 Copilot data (emails, me |
| `workshop-create` | 245 | 4.5KB | — | Create a new workshop or use an existing directory as one. Handles two paths: (A) use an existing local direct |
| `write-coding-standards-from-file` | 140 | 14.8KB | — | Write a coding standards document for a project using the coding styles from the file(s) and/or folder(s) pass |
| `x-twitter-scraper` | 240 | 8.2KB | — | Build GitHub Copilot workflows with Xquik X API SDKs, REST endpoints, hosted Apify Actor runs, MCP tools, Twee |

## B-curated-community（200 个）

### obra-superpowers — 15 个 skills（workflow methodology library）

| skill | desc | body | 布局 | description（前 110 字） |
|---|---:|---:|---|---|
| `brainstorming` | 213 | 14.6KB | scripts | You MUST use this before any creative work - creating features, building components, adding functionality, mod |
| `diagnosing-superpowers` | 375 | 6.3KB | references+assets | Use when a superpowers session went wrong and your human partner wants to know why — repeated work, ignored pl |
| `dispatching-parallel-agents` | 106 | 5.8KB | — | Use when facing 2+ independent tasks that can be worked on without shared state or sequential dependencies |
| `executing-plans` | 170 | 17.6KB | scripts | Use when executing an implementation plan in the current session as the implementer yourself — your human part |
| `finishing-a-development-branch` | 101 | 7.4KB | — | Use when implementation is complete, all tests pass, and you need to decide how to integrate the work |
| `receiving-code-review` | 234 | 5.7KB | — | Use when receiving code review feedback, before implementing suggestions, especially if feedback seems unclear |
| `requesting-code-review` | 107 | 2.7KB | — | Use when completing tasks, implementing major features, or before merging to verify work meets requirements |
| `subagent-driven-development` | 85 | 19.0KB | scripts+references | Use when executing implementation plans with independent tasks in the current session |
| `systematic-debugging` | 91 | 9.1KB | — | Use when encountering any bug, test failure, or unexpected behavior, before proposing fixes |
| `test-driven-development` | 79 | 9.2KB | — | Use when implementing any feature or bugfix, before writing implementation code |
| `using-git-worktrees` | 196 | 6.4KB | — | Use when starting feature work that needs isolation from current workspace or before executing implementation  |
| `using-superpowers` | 154 | 2.9KB | references | Use when starting any conversation - establishes how to find and use skills, requiring skill invocation before |
| `verification-before-completion` | 225 | 3.2KB | — | Use when about to claim work is complete, fixed, or passing, before committing or creating PRs - requires runn |
| `writing-plans` | 84 | 10.0KB | — | Use when you have a spec or requirements for a multi-step task, before touching code |
| `writing-skills` | 97 | 16.2KB | references | Use when creating new skills, editing existing skills, or verifying skills work before deployment |

### wshobson-agents — 185 个 skills（domain agent/skill collection）

| skill | desc | body | 布局 | description（前 110 字） |
|---|---:|---:|---|---|
| `accessibility-compliance` | 257 | 2.1KB | references | Implement WCAG 2.2 compliant interfaces with mobile accessibility, inclusive design patterns, and assistive te |
| `ai-debt-detector` | 2 | 3.0KB | — | >- |
| `airflow-dag-patterns` | 190 | 2.9KB | references | Build production Apache Airflow DAGs with best practices for operators, sensors, testing, and deployment. Use  |
| `angular-migration` | 229 | 7.0KB | references | Migrate from AngularJS to Angular using hybrid mode, incremental component rewriting, and dependency injection |
| `anti-reversing-techniques` | 355 | 3.5KB | references | Understand anti-reversing, obfuscation, and protection techniques encountered during software analysis. Use th |
| `api-design-principles` | 219 | 3.4KB | references+assets | Master REST and GraphQL API design principles to build intuitive, scalable, and maintainable APIs that delight |
| `architecture-decision-records` | 246 | 4.7KB | references | Write and maintain Architecture Decision Records (ADRs) following best practices for technical decision docume |
| `architecture-patterns` | 376 | 7.5KB | references | Implement proven backend architecture patterns including Clean Architecture, Hexagonal Architecture, and Domai |
| `async-python-patterns` | 217 | 7.4KB | references | Master Python asyncio, concurrent programming, and async/await patterns for high-performance applications. Use |
| `attack-tree-construction` | 169 | 2.3KB | references | Build comprehensive attack trees to visualize threat paths. Use when mapping attack scenarios, identifying def |
| `auth-implementation-patterns` | 231 | 2.4KB | references | Master authentication and authorization patterns including JWT, OAuth2, session management, and RBAC to build  |
| `avoid-ai-writing` | 403 | 7.1KB | references | Audit and rewrite prose so it stops reading as machine-generated. Use this skill when asked to remove AI-isms, |
| `backtesting-frameworks` | 241 | 2.6KB | references | Build robust backtesting systems for trading strategies with proper handling of look-ahead bias, survivorship  |
| `bash-defensive-patterns` | 188 | 1.7KB | references | Master defensive Bash programming techniques for production-grade scripts. Use when writing robust shell scrip |
| `bats-testing-patterns` | 199 | 5.0KB | references | Master Bash Automated Testing System (Bats) for comprehensive shell script testing. Use when writing tests for |
| `bazel-build-optimization` | 165 | 1.8KB | references | Optimize Bazel builds for large-scale monorepos. Use when configuring Bazel, implementing remote execution, or |
| `before-you-build` | 363 | 2.4KB | references | Pre-build product and feature risk review for founders, product managers, and AI-assisted builders. Use this s |
| `billing-automation` | 219 | 1.7KB | references | Build automated billing systems for recurring payments, invoicing, subscription lifecycle, and dunning managem |
| `binary-analysis-patterns` | 226 | 7.7KB | references | Master binary analysis patterns including disassembly, decompilation, control flow analysis, and code pattern  |
| `block-no-verify-hook` | 200 | 7.3KB | — | Configure a PreToolUse hook to prevent AI agents from skipping git pre-commit hooks with --no-verify and other |
| `brand-landingpage` | 1 | 14.9KB | references | > |
| `changelog-automation` | 198 | 3.1KB | references | Automate changelog generation from commits, PRs, and releases following Keep a Changelog format. Use when sett |
| `checkpoint-promotion` | 263 | 7.8KB | references | Gate fine-tuned checkpoints with drift budgets, paired comparison, and forgetting checks before promotion. Use |
| `code-review-excellence` | 240 | 6.6KB | references | Master effective code review practices to provide constructive feedback, catch bugs early, and foster knowledg |
| `competitive-landscape` | 379 | 7.3KB | references | Analyze competition, identify differentiation opportunities, and develop winning market positioning strategies |
| `connectivity-triage` | 366 | 7.7KB | references | Use this skill when debugging active macOS connectivity failures, when an API or MCP service times out or disc |
| `context-driven-development` | 2 | 1.5KB | references | >- |
| `cost-optimization` | 253 | 6.7KB | references | Optimize cloud costs across AWS, Azure, GCP, and OCI through resource rightsizing, tagging strategies, reserve |
| `cqrs-implementation` | 186 | 2.6KB | references | Implement Command Query Responsibility Segregation for scalable architectures. Use when separating read and wr |
| `data-quality-frameworks` | 194 | 4.2KB | references | Implement data quality validation with Great Expectations, dbt tests, and data contracts. Use when building da |
| `data-storytelling` | 204 | 1.9KB | references | Transform data into compelling narratives using visualization, context, and persuasive structure. Use when pre |
| `database-migration` | 264 | 8.0KB | references | Execute database migrations across ORMs and platforms with zero-downtime strategies, data transformation, and  |
| `dataset-curation` | 272 | 7.6KB | references | Prepare, format, and validate datasets for supervised fine-tuning and preference training. Use when converting |
| `dbt-transformation-patterns` | 247 | 2.9KB | references | Master dbt (data build tool) for analytics engineering with model organization, testing, documentation, and in |
| `debugging-strategies` | 225 | 6.0KB | references | Master systematic debugging techniques, profiling tools, and root cause analysis to efficiently track down bug |
| `defi-protocol-templates` | 186 | 7.3KB | references | Implement DeFi protocols with production-ready templates for staking, AMMs, governance, and flash loans. Use w |
| `dependency-upgrade` | 223 | 7.5KB | — | Manage major dependency version upgrades with compatibility analysis, staged rollout, and comprehensive testin |
| `deployment-pipeline-design` | 305 | 5.1KB | references | Design multi-stage CI/CD pipelines with approval gates, security checks, and deployment orchestration. Use thi |
| `design-system-patterns` | 246 | 3.7KB | references | Build scalable design systems with design tokens, theming infrastructure, and component architecture patterns. |
| `distributed-tracing` | 242 | 1.8KB | references | Implement distributed tracing with Jaeger and Tempo to track requests across microservices and identify perfor |
| `dotnet-backend-patterns` | 318 | 26.1KB | references+assets | Master C#/.NET backend development patterns for building robust APIs, MCP servers, and enterprise applications |
| `e2e-testing-patterns` | 239 | 3.9KB | references | Master end-to-end testing with Playwright and Cypress to build reliable test suites that catch bugs, improve c |
| `embedding-strategies` | 202 | 2.6KB | references | Select and optimize embedding models for semantic search and RAG applications. Use when choosing embedding mod |
| `employment-contract-templates` | 205 | 2.1KB | references | Create employment contracts, offer letters, and HR policy documents following legal best practices. Use when d |
| `error-handling-patterns` | 252 | 3.8KB | references | Master error handling patterns across languages including exceptions, Result types, error propagation, and gra |
| `eval-harness-first` | 278 | 7.5KB | references | Build the evaluation harness that gates every fine-tuning run — golden sets, per-failure-mode graders, judge c |
| `evaluation-methodology` | 407 | 7.4KB | references | PluginEval quality methodology, covering dimensions, rubrics, and scoring formulas. Use this skill when unders |
| `event-store-design` | 188 | 3.1KB | references | Design and implement event stores for event-sourced systems. Use when building event sourcing infrastructure,  |
| `fastapi-templates` | 196 | 4.1KB | references | Create production-ready FastAPI projects with async patterns, dependency injection, and comprehensive error ha |
| `file-conversion` | 176 | 7.9KB | — | Use when the user needs a local file converted between common image, audio, video, document, or data formats.  |
| `finetuning-method-selection` | 305 | 7.5KB | references | Decide whether to fine-tune at all, and route to the right method (SFT, DPO/ORPO/KTO, GRPO/RLVR, continued pre |
| `gdpr-data-handling` | 234 | 2.4KB | references | Implement GDPR-compliant data handling with consent management, data subject rights, and privacy by design. Us |
| `git-advanced-workflows` | 267 | 5.3KB | references | Master advanced Git workflows including rebasing, cherry-picking, bisect, worktrees, and reflog to maintain cl |
| `github-actions-templates` | 231 | 6.9KB | — | Create production-ready GitHub Actions workflows for automated testing, building, and deploying applications.  |
| `gitlab-ci-patterns` | 231 | 5.6KB | — | Build GitLab CI/CD pipelines with multi-stage workflows, caching, and distributed runners for scalable automat |
| `gitops-workflow` | 257 | 5.8KB | references | Implement GitOps workflows with ArgoCD and Flux for automated, declarative Kubernetes deployments with continu |
| `go-concurrency-patterns` | 181 | 2.6KB | references | Master Go concurrency with goroutines, channels, sync primitives, and context. Use when building concurrent Go |
| `godot-gdscript-patterns` | 188 | 1.9KB | references | Master Godot 4 GDScript patterns including signals, scenes, state machines, and optimization. Use when buildin |
| `grafana-dashboards` | 222 | 7.6KB | — | Create and manage production Grafana dashboards for real-time visualization of system and application metrics. |
| `grounded-vault` | 372 | 5.0KB | references | Use when maintaining a durable Markdown knowledge store that agents compile from sources, when every number or |
| `grpo-rlvr-training` | 292 | 7.5KB | references | Train reasoning and verifiable-task behavior with GRPO and reinforcement learning from verifiable rewards (RLV |
| `hads` | 229 | 5.8KB | — | Use when writing technical documentation that needs to be readable by both humans and AI models, converting ex |
| `helm-chart-scaffolding` | 228 | 1.8KB | scripts+references+assets | Design, organize, and manage Helm charts for templating and packaging Kubernetes applications with reusable co |
| `hermes-tweet` | 1 | 4.8KB | references | > |
| `hybrid-cloud-networking` | 269 | 5.9KB | references | Configure secure, high-performance connectivity between on-premises infrastructure and cloud platforms using V |
| `hybrid-search-implementation` | 176 | 1.8KB | references | Combine vector and keyword search for improved retrieval. Use when implementing RAG systems, building search e |
| `incident-runbook-templates` | 485 | 5.5KB | references | Create structured incident response runbooks with step-by-step procedures, escalation paths, and recovery acti |
| `interaction-design` | 208 | 7.5KB | references | Design and implement microinteractions, motion design, transitions, and user feedback patterns. Use when addin |
| `istio-traffic-management` | 210 | 6.7KB | — | Configure Istio traffic management including routing, load balancing, circuit breakers, and canary deployments |
| `javascript-testing-patterns` | 306 | 14.4KB | references | Implement comprehensive testing strategies using Jest, Vitest, and Testing Library for unit tests, integration |
| `k8s-manifest-generator` | 275 | 2.8KB | references+assets | Create production-ready Kubernetes manifests for Deployments, Services, ConfigMaps, and Secrets following best |
| `k8s-security-policies` | 230 | 7.1KB | references+assets | Implement Kubernetes security policies including NetworkPolicy, PodSecurityPolicy, and RBAC for production-gra |
| `kpi-dashboard-design` | 474 | 4.9KB | references | Design effective KPI dashboards with metrics selection, visualization best practices, and real-time monitoring |
| `langchain-architecture` | 200 | 7.8KB | references | Design LLM applications using LangChain 1.x and LangGraph for agents, memory, and tool integration. Use when b |
| `linkerd-patterns` | 219 | 7.1KB | — | Implement Linkerd service mesh patterns for lightweight, security-focused service mesh deployments. Use when s |
| `llm-evaluation` | 232 | 3.7KB | references | Implement comprehensive evaluation strategies for LLM applications using automated metrics, human feedback, an |
| `lora-qlora-recipes` | 249 | 7.4KB | references | Configure LoRA and QLoRA supervised fine-tuning with current best-practice hyperparameters. Use when writing o |
| `market-sizing-analysis` | 303 | 2.1KB | references+assets | Calculate TAM/SAM/SOM for market opportunities using top-down, bottom-up, and value theory methodologies. Use  |
| `memory-forensics` | 250 | 8.3KB | references | Master memory forensics techniques including memory acquisition, process analysis, and artifact extraction usi |
| `memory-safety-patterns` | 203 | 2.3KB | references | Implement memory-safe programming with RAII, ownership, smart pointers, and resource management across Rust, C |
| `microservices-patterns` | 205 | 1.9KB | references | Design microservices architectures with service boundaries, event-driven communication, and resilience pattern |
| `ml-pipeline-workflow` | 234 | 6.9KB | — | Build end-to-end MLOps pipelines from data preparation through model training, validation, and production depl |
| `mobile-android-design` | 201 | 3.6KB | references | Master Material Design 3 and Jetpack Compose patterns for building native Android apps. Use when designing And |
| `mobile-ios-design` | 202 | 6.8KB | references | Master iOS Human Interface Guidelines and SwiftUI patterns for building native iOS apps. Use when designing iO |
| `modern-javascript-patterns` | 320 | 1.8KB | references | Master ES6+ features including async/await, destructuring, spread operators, arrow functions, promises, module |
| `monorepo-management` | 254 | 5.2KB | references | Master monorepo management with Turborepo, Nx, and pnpm workspaces to build efficient, scalable multi-package  |
| `mtls-configuration` | 189 | 2.1KB | references | Configure mutual TLS (mTLS) for zero-trust service-to-service communication. Use when implementing zero-trust  |
| `multi-cloud-architecture` | 251 | 5.4KB | references | Design multi-cloud architectures using a decision framework to select and integrate services across AWS, Azure |
| `multi-reviewer-patterns` | 268 | 4.8KB | references | Coordinate parallel code reviews across multiple quality dimensions with finding deduplication, severity calib |
| `nextjs-app-router-patterns` | 210 | 3.4KB | references | Master Next.js 14+ App Router with Server Components, streaming, parallel routes, and advanced data fetching.  |
| `nft-standards` | 222 | 7.4KB | references | Implement NFT standards (ERC-721, ERC-1155) with proper metadata handling, minting strategies, and marketplace |
| `nodejs-backend-patterns` | 284 | 1.7KB | references | Build production-ready Node.js backend services with Express/Fastify, implementing middleware patterns, error  |
| `nx-workspace-patterns` | 163 | 2.0KB | references | Configure and optimize Nx monorepo workspaces. Use when setting up Nx, configuring project boundaries, optimiz |
| `on-call-handoff-patterns` | 622 | 3.0KB | references | Master on-call shift handoffs with context transfer, escalation procedures, and documentation. Use this skill  |
| `openapi-spec-generation` | 195 | 1.8KB | references | Generate and maintain OpenAPI 3.1 specifications from code, design-first specs, and validation patterns. Use w |
| `parallel-debugging` | 272 | 4.4KB | references | Debug complex issues using competing hypotheses with parallel investigation, evidence collection, and root cau |
| `parallel-feature-development` | 627 | 6.0KB | references | Coordinate parallel feature development with file ownership strategies, conflict avoidance rules, and integrat |
| `paypal-integration` | 218 | 3.8KB | references | Integrate PayPal payment processing with support for express checkout, subscriptions, and refund management. U |
| `pci-compliance` | 215 | 7.7KB | references | Implement PCI DSS compliance requirements for secure handling of payment card data and payment systems. Use wh |
| `postgresql-table-design` | 174 | 7.6KB | references | Use this skill when designing or reviewing a PostgreSQL-specific schema. Covers best-practices, data types, in |
| `postmortem-writing` | 202 | 7.6KB | references | Write effective blameless postmortems with root cause analysis, timelines, and action items. Use when conducti |
| `pptx-deck-context` | 91 | 1.5KB | references | Use when preparing the narrative, sources, and design context for a new editable PPTX deck. |
| `pptx-quality-gates` | 148 | 1.4KB | references | Use when validating or repairing an editable PPTX deck for geometry, accessibility, native editability, source |
| `pptx-reference-deck-analysis` | 168 | 2.5KB | scripts+references | Use when analyzing a reference PPTX for read-only structure, theme, typography, layout rhythm, diagnostics, de |
| `pptx-slide-specification` | 99 | 1.8KB | references | Use when authoring or repairing a coordinate-explicit JSON specification for an editable PPTX deck. |
| `pptx-visual-assets` | 123 | 1.2KB | references | Use when selecting and placing approved supporting icons, images, SVGs, diagrams, or infographics in an editab |
| `preference-optimization` | 246 | 7.6KB | references | Align a fine-tuned model with preference data using DPO, ORPO, KTO, or SimPO. Use when preference pairs or thu |
| `projection-patterns` | 179 | 2.0KB | references | Build read models and projections from event streams. Use when implementing CQRS read sides, building material |
| `prometheus-configuration` | 227 | 1.5KB | references | Set up Prometheus for comprehensive metric collection, storage, and monitoring of infrastructure and applicati |
| `prompt-engineering-patterns` | 2 | 4.8KB | scripts+references+assets | >- |
| `protect-mcp-setup` | 233 | 8.7KB | references | Configure Cedar policy enforcement and Ed25519 signed receipts for Claude Code tool calls. Use when setting up |
| `protocol-reverse-engineering` | 235 | 5.8KB | references | Master network protocol reverse engineering including packet analysis, protocol dissection, and custom protoco |
| `python-anti-patterns` | 218 | 8.0KB | — | Use this skill when reviewing Python code for common anti-patterns to avoid. Use as a checklist when reviewing |
| `python-background-jobs` | 224 | 7.1KB | references | Python background job patterns including task queues, workers, and event-driven architecture. Use when impleme |
| `python-code-style` | 208 | 7.9KB | — | Python code style, linting, formatting, naming conventions, and documentation standards. Use when writing new  |
| `python-configuration` | 203 | 6.2KB | references | Python configuration management via environment variables and typed settings. Use when externalizing config, s |
| `python-design-patterns` | 650 | 4.0KB | references | Python design patterns including KISS, Separation of Concerns, Single Responsibility, and composition over inh |
| `python-error-handling` | 244 | 5.9KB | references | Python error handling patterns including input validation, exception hierarchies, and partial failure handling |
| `python-observability` | 204 | 6.9KB | references | Python observability patterns including structured logging, metrics, and distributed tracing. Use when adding  |
| `python-packaging` | 202 | 3.5KB | references | Create distributable Python packages with proper project structure, setup.py/pyproject.toml, and publishing to |
| `python-performance-optimization` | 197 | 3.0KB | references | Profile and optimize Python code using cProfile, memory profilers, and performance best practices. Use when de |
| `python-project-structure` | 198 | 6.2KB | — | Python project organization, module architecture, and public API design. Use when setting up new projects, org |
| `python-resilience` | 235 | 5.8KB | references | Python resilience patterns including automatic retries, exponential backoff, timeouts, and fault-tolerant deco |
| `python-resource-management` | 211 | 6.9KB | references | Python resource management with context managers, cleanup patterns, and streaming. Use when managing connectio |
| `python-testing-patterns` | 198 | 7.1KB | references | Implement comprehensive testing strategies with pytest, fixtures, mocking, and test-driven development. Use wh |
| `python-type-safety` | 207 | 5.6KB | references | Python type safety with type hints, generics, protocols, and strict type checking. Use when adding type annota |
| `quantized-export` | 271 | 7.6KB | references | Export a promoted fine-tuned model in the right deployment format — merged safetensors, LoRA-only, GGUF with i |
| `rag-implementation` | 241 | 4.3KB | references | Build Retrieval-Augmented Generation (RAG) systems for LLM applications with vector databases and semantic sea |
| `react-modernization` | 220 | 6.7KB | references | Upgrade React applications to latest versions, migrate from class components to hooks, and adopt concurrent fe |
| `react-native-architecture` | 222 | 3.3KB | references | Build production React Native apps with Expo, navigation, native modules, offline sync, and cross-platform pat |
| `react-native-design` | 211 | 3.7KB | references | Master React Native styling, navigation, and Reanimated animations for cross-platform mobile development. Use  |
| `react-state-management` | 194 | 3.8KB | references | Master modern React state management with Redux Toolkit, Zustand, Jotai, and React Query. Use when setting up  |
| `recsys-pipeline-architect` | 378 | 7.6KB | — | Design composable recommendation, ranking, and feed pipelines using the six-stage Source→Hydrator→Filter→Score |
| `responsive-design` | 244 | 1.7KB | references | Implement modern responsive layouts using container queries, fluid typography, CSS Grid, and mobile-first brea |
| `review-agent-setup` | 273 | 5.8KB | — | Configure human-in-the-loop gating for AI agent review actions in Claude Code. Use when setting up a project w |
| `risk-metrics-calculation` | 191 | 1.8KB | references | Calculate portfolio risk metrics including VaR, CVaR, Sharpe, Sortino, and drawdown analysis. Use when measuri |
| `rust-async-patterns` | 197 | 2.5KB | references | Master Rust async programming with Tokio, async traits, error handling, and concurrent patterns. Use when buil |
| `saga-orchestration` | 527 | 5.4KB | references | Implement saga patterns for distributed transactions and cross-aggregate workflows. Use this skill when implem |
| `sast-configuration` | 234 | 5.6KB | — | Configure Static Application Security Testing (SAST) tools for automated vulnerability detection in applicatio |
| `scan` | 460 | 5.9KB | references | Scans the codebase to generate project-doc.md and AGENTS.md. Use when bootstrapping a new agent-driven repo, r |
| `screen-reader-testing` | 201 | 6.3KB | references | Test web applications with screen readers including VoiceOver, NVDA, and JAWS. Use when validating screen read |
| `secrets-management` | 210 | 7.6KB | — | Implement secure secrets management for CI/CD pipelines using Vault, AWS Secrets Manager, or native platform s |
| `security-requirement-extraction` | 193 | 2.3KB | references | Derive security requirements from threat models and business context. Use when translating threats into action |
| `service-mesh-observability` | 226 | 2.2KB | references | Implement comprehensive observability for service meshes including distributed tracing, metrics, and visualiza |
| `session-guard` | 2 | 3.5KB | — | >- |
| `shellcheck-configuration` | 179 | 1.4KB | references | Master ShellCheck static analysis configuration and usage for shell script quality. Use when setting up lintin |
| `signed-audit-trails-recipe` | 335 | 10.1KB | references | Step-by-step cookbook for setting up cryptographically signed audit trails on Claude Code tool calls. Use when |
| `similarity-search-patterns` | 171 | 2.1KB | references | Implement efficient similarity search with vector databases. Use when building semantic search, implementing n |
| `slo-implementation` | 226 | 7.5KB | references | Define and implement Service Level Indicators (SLIs) and Service Level Objectives (SLOs) with error budgets an |
| `social-evidence-research` | 475 | 5.2KB | references | Research public discussion on social platforms and keep every report claim tied to the source material that su |
| `social-publishing` | 1 | 3.2KB | — | > |
| `solidity-security` | 245 | 3.3KB | references | Master smart contract security best practices to prevent common vulnerabilities and implement secure Solidity  |
| `spark-environment-setup` | 263 | 7.8KB | references | Set up a working ML training/inference environment on NVIDIA DGX Spark (GB10, aarch64, CUDA 13). Use when inst |
| `spark-memory-thermal-ops` | 249 | 7.7KB | references+assets | Manage unified memory and thermals during long-running ML jobs on NVIDIA DGX Spark. Use when planning memory h |
| `spark-optimization` | 192 | 2.9KB | references | Optimize Apache Spark jobs with partitioning, caching, shuffle optimization, and memory tuning. Use when impro |
| `spark-training-gotchas` | 235 | 7.7KB | references+assets | Preflight and diagnose the ten known failure modes for ML training on NVIDIA DGX Spark. Use when a training ru |
| `sql-optimization-patterns` | 245 | 5.7KB | references | Master SQL query optimization, indexing strategies, and EXPLAIN analysis to dramatically improve database perf |
| `startup-financial-modeling` | 342 | 7.5KB | references | Build comprehensive 3-5 year financial models with revenue projections, cost structures, cash flow analysis, a |
| `startup-metrics-framework` | 379 | 6.8KB | references | Track, calculate, and optimize key performance metrics for SaaS, marketplace, consumer, and B2B startups from  |
| `stride-analysis-patterns` | 169 | 2.2KB | references | Apply STRIDE methodology to systematically identify threats. Use when analyzing system security, conducting th |
| `stripe-integration` | 232 | 3.9KB | references | Implement Stripe payment processing for robust, PCI-compliant payment flows including checkout, subscriptions, |
| `superself` | 344 | 4.9KB | — | Use when a project keeps its state in Superself (a `<!-- superself:begin` block in AGENTS.md or CLAUDE.md, or  |
| `tailwind-design-system` | 210 | 5.1KB | references | Build scalable design systems with Tailwind CSS v4, design tokens, component libraries, and responsive pattern |
| `task-coordination-strategies` | 249 | 4.3KB | references | Decompose complex tasks, design dependency graphs, and coordinate multi-agent work with proper task descriptio |
| `team-communication-protocols` | 546 | 6.7KB | references | Structured messaging protocols for agent team communication including message type selection, plan approval, s |
| `team-composition-analysis` | 350 | 7.2KB | references | Design optimal team structures, hiring plans, compensation strategies, and equity allocation for early-stage s |
| `team-composition-patterns` | 553 | 7.5KB | references | Design optimal agent team compositions with sizing heuristics, preset configurations, and agent type selection |
| `temporal-python-testing` | 236 | 4.7KB | references | Test Temporal workflows with pytest, time-skipping, and mocking strategies. Covers unit testing, integration t |
| `terraform-module-library` | 242 | 5.2KB | references | Build reusable Terraform modules for AWS, Azure, GCP, and OCI infrastructure following infrastructure-as-code  |
| `threat-mitigation-mapping` | 181 | 2.7KB | references | Map identified threats to appropriate security controls and mitigations. Use when prioritizing security invest |
| `trace-to-training-data` | 277 | 5.9KB | references | Convert evaluation traces and production logs into SFT examples and preference pairs. Use when graded traces o |
| `track-management` | 193 | 1.4KB | references | Use this skill when creating, managing, or working with Conductor tracks - the logical work units for features |
| `turborepo-caching` | 176 | 8.1KB | — | Configure Turborepo for efficient monorepo builds with local and remote caching. Use when setting up Turborepo |
| `typescript-advanced-types` | 304 | 7.8KB | references | Master TypeScript's advanced type system including generics, conditional types, mapped types, template literal |
| `unity-ecs-patterns` | 208 | 1.8KB | references | Master Unity ECS (Entity Component System) with DOTS, Jobs, and Burst for high-performance game development. U |
| `uv-package-manager` | 239 | 7.0KB | references | Master the uv package manager for fast Python dependency management, virtual environments, and modern Python p |
| `vector-index-tuning` | 175 | 2.0KB | references | Optimize vector index performance for latency, recall, and memory. Use when tuning HNSW parameters, selecting  |
| `vision-sft` | 233 | 7.6KB | references | Fine-tune vision-language models (VLMs) with supervised learning on image+text data. Use when adapting a VLM t |
| `visual-design-foundations` | 217 | 7.1KB | references | Apply typography, color theory, spacing systems, and iconography principles to create cohesive visual designs. |
| `visual-edit-precision` | 2 | 1.8KB | — | >- |
| `wcag-audit-patterns` | 222 | 2.2KB | references | Conduct WCAG 2.2 accessibility audits with automated testing, manual verification, and remediation guidance. U |
| `web-component-design` | 239 | 7.3KB | references | Master React, Vue, and Svelte component patterns including CSS-in-JS, composition strategies, and reusable com |
| `web3-testing` | 221 | 7.8KB | references | Test smart contracts comprehensively using Hardhat and Foundry with unit tests, integration tests, and mainnet |
| `workflow-orchestration-patterns` | 264 | 3.2KB | references | Design durable workflows with Temporal for distributed systems. Covers workflow vs activity separation, saga p |
| `workflow-patterns` | 181 | 1.5KB | references | Use this skill when implementing tasks according to Conductor's TDD workflow, handling phase checkpoints, mana |

## C-aggregator（872 个）

### composio-awesome-claude-skills — 864 个 skills（index + mirrored official skills）

> 共 864 个，多为模板化/批量生成内容；此处仅列前 15 个示例，全量见 CSV。

| skill | desc | body | 布局 | description（前 110 字） |
|---|---:|---:|---|---|
| `-21risk-automation` | 93 | 2.8KB | — | Automate 21risk tasks via Rube MCP (Composio). Always search tools first for current schemas. |
| `-2chat-automation` | 92 | 2.7KB | — | Automate 2chat tasks via Rube MCP (Composio). Always search tools first for current schemas. |
| `ably-automation` | 91 | 2.7KB | — | Automate Ably tasks via Rube MCP (Composio). Always search tools first for current schemas. |
| `abstract-automation` | 95 | 2.8KB | — | Automate Abstract tasks via Rube MCP (Composio). Always search tools first for current schemas. |
| `abuselpdb-automation` | 96 | 2.8KB | — | Automate Abuselpdb tasks via Rube MCP (Composio). Always search tools first for current schemas. |
| `abyssale-automation` | 95 | 2.8KB | — | Automate Abyssale tasks via Rube MCP (Composio). Always search tools first for current schemas. |
| `accelo-automation` | 93 | 2.8KB | — | Automate Accelo tasks via Rube MCP (Composio). Always search tools first for current schemas. |
| `accredible-certificates-automation` | 110 | 3.0KB | — | Automate Accredible Certificates tasks via Rube MCP (Composio). Always search tools first for current schemas. |
| `acculynx-automation` | 95 | 2.8KB | — | Automate Acculynx tasks via Rube MCP (Composio). Always search tools first for current schemas. |
| `active-campaign-automation` | 101 | 2.9KB | — | Automate ActiveCampaign tasks via Rube MCP (Composio). Always search tools first for current schemas. |
| `artifacts-builder` | 288 | 2.7KB | scripts | Suite of tools for creating elaborate, multi-component claude.ai HTML artifacts using modern frontend web tech |
| `brand-guidelines` | 236 | 1.9KB | — | Applies Anthropic's official brand colors and typography to any sort of artifact that may benefit from having  |
| `canvas-design` | 289 | 11.4KB | — | Create beautiful visual art in .png and .pdf documents using design philosophy. You should use this skill when |
| `changelog-generator` | 270 | 2.8KB | — | Automatically creates user-facing changelogs from git commits by analyzing commit history, categorizing change |
| `competitive-ads-extractor` | 209 | 7.7KB | — | Extracts and analyzes competitors' ads from ad libraries (Facebook, LinkedIn, etc.) to understand what messagi |

### vivy-yi-awesome-skills — 8 个 skills（index）

| skill | desc | body | 布局 | description（前 110 字） |
|---|---:|---:|---|---|
| `awesome-skills-maintenance` | 661 | 5.8KB | scripts | Main orchestrator for the awesome-skills repository maintenance system. Use when: (1) performing any maintenan |
| `blog-collector` | 447 | 3.2KB | — | Collect AI Agent Skills blog articles from WeChat, Zhihu, Medium and other platforms into the awesome-skills r |
| `link-doctor` | 342 | 7.2KB | — | Detect and repair broken links in the awesome-skills repository. Use when: (1) validating repository links, (2 |
| `metadata-enricher` | 425 | 7.6KB | — | Enrich skills.json with additional metadata (category, tags, license, language, last_updated). Use when: (1) a |
| `paper-collector` | 333 | 4.0KB | — | Collect academic papers related to AI Agent Skills into the awesome-skills papers/ directory. Use when: (1) ad |
| `self-maintainer` | 381 | 9.8KB | — | Self-maintaining skill that updates, improves, and audits the awesome-skills maintenance skill system. Use whe |
| `star-updater` | 482 | 3.3KB | — | Update GitHub star counts for all repositories in skills.json. Use when: (1) scheduled star update task fires, |
| `trending-crawler` | 398 | 6.9KB | — | Discover new AI Agent Skills from GitHub Trending. Use when: (1) daily/weekly skill discovery task fires, (2)  |

## D-late-arrival（324 个）

### awslabs-mcp — 8 个 skills（analysis snapshot 之后入库，不参与 A/B/C 统计）

| skill | desc | body | 布局 | description（前 110 字） |
|---|---:|---:|---|---|
| `agentcore-investigation` | 240 | 10.4KB | references | Investigate Bedrock AgentCore runtime sessions via CloudWatch Logs Insights — resolve session/trace IDs, query |
| `amazon aurora dsql` | 215 | 1.2KB | — | Deprecated compatibility redirect for Aurora DSQL guidance. Use when a request concerns DSQL, Aurora DSQL, dis |
| `aurora dsql` | 215 | 1.2KB | — | Deprecated compatibility redirect for Aurora DSQL guidance. Use when a request concerns DSQL, Aurora DSQL, dis |
| `aws dsql` | 215 | 1.2KB | — | Deprecated compatibility redirect for Aurora DSQL guidance. Use when a request concerns DSQL, Aurora DSQL, dis |
| `distributed postgres` | 215 | 1.2KB | — | Deprecated compatibility redirect for Aurora DSQL guidance. Use when a request concerns DSQL, Aurora DSQL, dis |
| `distributed sql` | 215 | 1.2KB | — | Deprecated compatibility redirect for Aurora DSQL guidance. Use when a request concerns DSQL, Aurora DSQL, dis |
| `dsql` | 215 | 1.2KB | — | Deprecated compatibility redirect for Aurora DSQL guidance. Use when a request concerns DSQL, Aurora DSQL, dis |
| `redshift-guide` | 1021 | 16.8KB | references | Amazon Redshift is NOT PostgreSQL; corrects LLM mistakes; covers SQL, metadata, connectivity/auth, storage, qu |

### context7 — 10 个 skills（analysis snapshot 之后入库，不参与 A/B/C 统计）

| skill | desc | body | 布局 | description（前 110 字） |
|---|---:|---:|---|---|
| `context7-cli` | 220 | 1.8KB | references | Use the ctx7 CLI to fetch library documentation and configure Context7 MCP. Activate when the user mentions "c |
| `context7-docs` | 2 | 1.9KB | — | >- |
| `context7-mcp` | 265 | 2.4KB | — | This skill should be used when the user asks about libraries, frameworks, API references, or needs code exampl |
| `context7-mcp` | 945 | 2.7KB | — | Fetches current, version-specific library documentation and code examples through the Context7 MCP server. Use |
| `context7-mcp` | 265 | 2.7KB | — | This skill should be used when the user asks about libraries, frameworks, API references, or needs code exampl |
| `context7-mcp` | 265 | 2.7KB | — | This skill should be used when the user asks about libraries, frameworks, API references, or needs code exampl |
| `context7-mcp` | 265 | 2.7KB | — | This skill should be used when the user asks about libraries, frameworks, API references, or needs code exampl |
| `context7-mcp` | 265 | 2.7KB | — | This skill should be used when the user asks about libraries, frameworks, API references, or needs code exampl |
| `context7-mcp` | 265 | 2.7KB | — | This skill should be used when the user asks about libraries, frameworks, API references, or needs code exampl |
| `find-docs` | 2 | 7.1KB | — | >- |

### cyanheads-git-mcp — 35 个 skills（analysis snapshot 之后入库，不参与 A/B/C 统计）

| skill | desc | body | 布局 | description（前 110 字） |
|---|---:|---:|---|---|
| `add-app-tool` | 1 | 12.1KB | — | > |
| `add-prompt` | 1 | 6.0KB | — | > |
| `add-resource` | 1 | 13.4KB | — | > |
| `add-service` | 1 | 15.3KB | — | > |
| `add-skill` | 1 | 10.8KB | — | > |
| `add-test` | 1 | 16.3KB | — | > |
| `add-tool` | 1 | 82.4KB | — | > |
| `api-auth` | 1 | 12.0KB | — | > |
| `api-canvas` | 1 | 63.9KB | — | > |
| `api-config` | 1 | 34.8KB | — | > |
| `api-context` | 1 | 68.3KB | — | > |
| `api-errors` | 1 | 72.6KB | — | > |
| `api-linter` | 1 | 72.9KB | — | > |
| `api-mirror` | 1 | 24.5KB | — | > |
| `api-services` | 1 | 0.7KB | references | > |
| `api-telemetry` | 1 | 48.9KB | — | > |
| `api-testing` | 1 | 36.3KB | — | > |
| `api-utils` | 1 | 41.7KB | references | > |
| `api-workers` | 1 | 23.3KB | — | > |
| `code-simplifier` | 1 | 24.8KB | — | > |
| `design-mcp-server` | 1 | 89.5KB | — | > |
| `field-test` | 1 | 45.8KB | — | > |
| `git-guide` | 253 | 6.0KB | — | Multi-hop workflows, safety gates, and recovery paths for git_* tools — parallel worktree isolation, conflict  |
| `git-wrapup` | 1 | 34.8KB | — | > |
| `maintenance` | 1 | 23.4KB | — | > |
| `orchestrations` | 1 | 24.4KB | — | > |
| `polish-docs-meta` | 1 | 24.7KB | references | > |
| `release-and-publish` | 1 | 26.0KB | — | > |
| `release-pr-review` | 1 | 17.7KB | — | > |
| `report-issue-framework` | 1 | 12.3KB | — | > |
| `report-issue-local` | 1 | 12.6KB | — | > |
| `security-pass` | 1 | 25.8KB | — | > |
| `setup` | 1 | 13.4KB | — | > |
| `techniques` | 1 | 1.6KB | references | > |
| `tool-defs-analysis` | 1 | 18.7KB | — | > |

### cyanheads-obsidian-mcp — 35 个 skills（analysis snapshot 之后入库，不参与 A/B/C 统计）

| skill | desc | body | 布局 | description（前 110 字） |
|---|---:|---:|---|---|
| `add-app-tool` | 1 | 12.1KB | — | > |
| `add-prompt` | 1 | 6.0KB | — | > |
| `add-resource` | 1 | 13.4KB | — | > |
| `add-service` | 1 | 14.6KB | — | > |
| `add-skill` | 1 | 10.7KB | — | > |
| `add-test` | 1 | 16.3KB | — | > |
| `add-tool` | 1 | 80.3KB | — | > |
| `api-auth` | 1 | 12.0KB | — | > |
| `api-canvas` | 1 | 60.8KB | — | > |
| `api-config` | 1 | 32.2KB | — | > |
| `api-context` | 1 | 68.2KB | — | > |
| `api-errors` | 1 | 70.4KB | — | > |
| `api-linter` | 1 | 68.1KB | — | > |
| `api-mirror` | 1 | 18.3KB | — | > |
| `api-services` | 1 | 0.7KB | references | > |
| `api-telemetry` | 1 | 42.1KB | — | > |
| `api-testing` | 1 | 33.7KB | — | > |
| `api-utils` | 1 | 38.5KB | references | > |
| `api-workers` | 1 | 22.7KB | — | > |
| `code-simplifier` | 1 | 24.8KB | — | > |
| `design-mcp-server` | 1 | 89.2KB | — | > |
| `field-test` | 1 | 45.1KB | — | > |
| `git-wrapup` | 1 | 33.9KB | — | > |
| `maintenance` | 1 | 23.4KB | — | > |
| `obsidian-guide` | 467 | 7.7KB | — | Gates and multi-call workflows for the obsidian_* tools: pin active and periodic targets to a path, round-trip |
| `orchestrations` | 1 | 23.6KB | — | > |
| `polish-docs-meta` | 1 | 24.1KB | references | > |
| `release-and-publish` | 1 | 25.6KB | — | > |
| `release-pr-review` | 1 | 16.7KB | — | > |
| `report-issue-framework` | 1 | 12.3KB | — | > |
| `report-issue-local` | 1 | 12.6KB | — | > |
| `security-pass` | 1 | 25.5KB | — | > |
| `setup` | 1 | 13.4KB | — | > |
| `techniques` | 1 | 1.6KB | references | > |
| `tool-defs-analysis` | 1 | 18.4KB | — | > |

### github-mcp-server — 18 个 skills（analysis snapshot 之后入库，不参与 A/B/C 统计）

| skill | desc | body | 布局 | description（前 110 字） |
|---|---:|---:|---|---|
| `account-and-team-context` | 239 | 4.9KB | — | USE FOR: establishing who the authenticated account is, which organisations and teams it belongs to, who sits  |
| `codebase-exploration` | 255 | 5.6KB | references | USE FOR: understanding an unfamiliar repository and how it got that way — its layout, where a behaviour is imp |
| `copilot-task-delegation` | 271 | 6.5KB | — | USE FOR: handing a piece of work to the Copilot coding agent — judging whether an issue is scoped tightly enou |
| `discussion-participation` | 258 | 6.1KB | — | USE FOR: taking part in GitHub Discussions — finding the unanswered questions in a category, reading a thread  |
| `issue-authoring` | 299 | 5.5KB | — | USE FOR: filing one clear bug report or feature request — checking it is not already reported, choosing its ty |
| `issue-backlog-triage` | 253 | 4.5KB | — | USE FOR: triaging a backlog of open GitHub issues — judging which are actionable, labelling and typing them, l |
| `label-scheme-management` | 285 | 5.1KB | — | USE FOR: curating the label vocabulary a repository uses — adding ones it lacks, auditing which are actually a |
| `notification-triage` | 244 | 4.2KB | — | USE FOR: working through a GitHub notification inbox — deciding what needs a reply, what to unsubscribe from,  |
| `project-planning` | 260 | 5.8KB | — | USE FOR: planning and updating work on a GitHub Projects board — reading fields and views, adding issues or pu |
| `pull-request-authoring` | 286 | 6.1KB | — | USE FOR: taking a branch of work through to landed — opening the pull request, describing it, requesting revie |
| `pull-request-code-review` | 272 | 6.3KB | — | USE FOR: examining someone else's pull request and delivering a verdict — reading the diff in context, leaving |
| `pull-request-review-feedback` | 265 | 4.4KB | — | USE FOR: working through review feedback left on a pull request — reading each unresolved thread, deciding wha |
| `release-preparation` | 276 | 4.9KB | references | USE FOR: cutting a release of a repository — picking the version, assembling the changelog since the last tag, |
| `repository-content-changes` | 295 | 6.2KB | references | USE FOR: changing what a repository holds or whether it exists at all — opening a working branch, committing f |
| `repository-discovery` | 251 | 4.9KB | — | USE FOR: finding a library, tool or organisation you cannot yet name, judging whether a candidate project is w |
| `repository-health-review` | 298 | 4.5KB | — | USE FOR: judging how well a repository is maintained overall — release cadence, branch and proposal age, issue |
| `security-alert-triage` | 258 | 9.3KB | references | USE FOR: investigating GitHub security alerts — code scanning, Dependabot, secret scanning and advisories — an |
| `workflow-failure-triage` | 292 | 6.7KB | references | USE FOR: diagnosing a failing GitHub Actions workflow run — a build gone red, which jobs failed, what their lo |

### mongodb-mcp-server — 1 个 skills（analysis snapshot 之后入库，不参与 A/B/C 统计）

| skill | desc | body | 布局 | description（前 110 字） |
|---|---:|---:|---|---|
| `mongodb-mcp-v3-migration` | 1 | 30.6KB | scripts | > |

### stripe-agent-toolkit — 77 个 skills（analysis snapshot 之后入库，不参与 A/B/C 统计）

| skill | desc | body | 布局 | description（前 110 字） |
|---|---:|---:|---|---|
| `connect-recommend` | 2 | 21.4KB | references | >- |
| `connect-recommend` | 2 | 21.4KB | references | >- |
| `connect-recommend` | 2 | 21.4KB | references | >- |
| `connect-recommend` | 2 | 21.4KB | references | >- |
| `connect-recommend` | 2 | 21.4KB | references | >- |
| `connect-recommend` | 2 | 21.4KB | references | >- |
| `connect-recommend` | 2 | 21.4KB | references | >- |
| `connect-required-verification-information` | 2 | 28.0KB | — | >- |
| `connect-required-verification-information` | 2 | 28.0KB | — | >- |
| `connect-required-verification-information` | 2 | 28.0KB | — | >- |
| `connect-required-verification-information` | 2 | 28.0KB | — | >- |
| `connect-required-verification-information` | 2 | 28.0KB | — | >- |
| `connect-required-verification-information` | 2 | 28.0KB | — | >- |
| `connect-required-verification-information` | 2 | 28.0KB | — | >- |
| `metronome` | 2 | 11.8KB | — | >- |
| `metronome` | 2 | 11.8KB | — | >- |
| `metronome` | 2 | 11.8KB | — | >- |
| `metronome` | 2 | 11.8KB | — | >- |
| `metronome` | 2 | 11.8KB | — | >- |
| `metronome` | 2 | 11.8KB | — | >- |
| `metronome` | 2 | 11.8KB | — | >- |
| `stripe-apps` | 2 | 7.1KB | references | >- |
| `stripe-apps` | 2 | 7.1KB | references | >- |
| `stripe-apps` | 2 | 7.1KB | references | >- |
| `stripe-apps` | 2 | 7.1KB | references | >- |
| `stripe-apps` | 2 | 7.1KB | references | >- |
| `stripe-apps` | 2 | 7.1KB | references | >- |
| `stripe-apps` | 2 | 7.1KB | references | >- |
| `stripe-best-practices` | 2 | 5.8KB | references | >- |
| `stripe-best-practices` | 2 | 5.8KB | references | >- |
| `stripe-best-practices` | 2 | 5.8KB | references | >- |
| `stripe-best-practices` | 2 | 5.8KB | references | >- |
| `stripe-best-practices` | 2 | 5.8KB | references | >- |
| `stripe-best-practices` | 2 | 5.8KB | references | >- |
| `stripe-best-practices` | 2 | 5.8KB | references | >- |
| `stripe-bfcm-dashboard` | 2 | 9.1KB | references | >- |
| `stripe-bfcm-dashboard` | 2 | 9.1KB | references | >- |
| `stripe-bfcm-dashboard` | 2 | 9.1KB | references | >- |
| `stripe-bfcm-dashboard` | 2 | 9.1KB | references | >- |
| `stripe-bfcm-dashboard` | 2 | 9.1KB | references | >- |
| `stripe-bfcm-dashboard` | 2 | 9.1KB | references | >- |
| `stripe-bfcm-dashboard` | 2 | 9.1KB | references | >- |
| `stripe-directory` | 2 | 15.1KB | — | >- |
| `stripe-directory` | 2 | 15.1KB | — | >- |
| `stripe-directory` | 2 | 15.1KB | — | >- |
| `stripe-directory` | 2 | 15.1KB | — | >- |
| `stripe-directory` | 2 | 15.1KB | — | >- |
| `stripe-directory` | 2 | 15.1KB | — | >- |
| `stripe-directory` | 2 | 15.1KB | — | >- |
| `stripe-docs` | 2 | 0.9KB | — | >- |
| `stripe-docs` | 2 | 0.9KB | — | >- |
| `stripe-docs` | 2 | 0.9KB | — | >- |
| `stripe-docs` | 2 | 0.9KB | — | >- |
| `stripe-docs` | 2 | 0.9KB | — | >- |
| `stripe-docs` | 2 | 0.9KB | — | >- |
| `stripe-docs` | 2 | 0.9KB | — | >- |
| `stripe-implementation-planner` | 2 | 5.5KB | — | >- |
| `stripe-implementation-planner` | 2 | 5.5KB | — | >- |
| `stripe-implementation-planner` | 2 | 5.5KB | — | >- |
| `stripe-implementation-planner` | 2 | 5.5KB | — | >- |
| `stripe-implementation-planner` | 2 | 5.5KB | — | >- |
| `stripe-implementation-planner` | 2 | 5.5KB | — | >- |
| `stripe-implementation-planner` | 2 | 5.5KB | — | >- |
| `stripe-pay` | 2 | 4.7KB | — | >- |
| `stripe-pay` | 2 | 4.7KB | — | >- |
| `stripe-pay` | 2 | 4.7KB | — | >- |
| `stripe-pay` | 2 | 4.7KB | — | >- |
| `stripe-pay` | 2 | 4.7KB | — | >- |
| `stripe-pay` | 2 | 4.7KB | — | >- |
| `stripe-pay` | 2 | 4.7KB | — | >- |
| `stripe-projects` | 1 | 4.6KB | references | > |
| `stripe-projects` | 1 | 4.6KB | references | > |
| `stripe-projects` | 1 | 4.6KB | references | > |
| `stripe-projects` | 1 | 4.6KB | references | > |
| `stripe-projects` | 1 | 4.6KB | references | > |
| `stripe-projects` | 1 | 4.6KB | references | > |
| `stripe-projects` | 1 | 4.6KB | references | > |

### supabase-mcp — 1 个 skills（analysis snapshot 之后入库，不参与 A/B/C 统计）

| skill | desc | body | 布局 | description（前 110 字） |
|---|---:|---:|---|---|
| `mcp-ui-css` | 1 | 19.1KB | — | \| |

### fastmcp — 16 个 skills（analysis snapshot 之后入库，不参与 A/B/C 统计）

| skill | desc | body | 布局 | description（前 110 字） |
|---|---:|---:|---|---|
| `adversarial-review` | 205 | 7.4KB | — | Challenge a triage outcome or a pull request head before anyone acts on it. Use for the triage reviewer and fo |
| `code-review` | 57 | 0.8KB | — | Review code for quality, maintainability, and correctness |
| `docs` | 294 | 4.1KB | — | Write or revise a page under docs/ for gofastmcp.com. Use when adding a feature's documentation, fixing a docs |
| `fastmcp-client-cli` | 185 | 3.0KB | — | Query and invoke tools on MCP servers using fastmcp list and fastmcp call. Use when you need to discover what  |
| `fastmcp-client-cli` | 185 | 3.0KB | — | Query and invoke tools on MCP servers using fastmcp list and fastmcp call. Use when you need to discover what  |
| `fastmcp-server` | 164 | 3.5KB | references | Build, extend, or review MCP servers with FastMCP in Python or TypeScript, or with another language's MCP SDK, |
| `fastmcp-server` | 164 | 3.5KB | references | Build, extend, or review MCP servers with FastMCP in Python or TypeScript, or with another language's MCP SDK, |
| `fix-issue` | 132 | 3.9KB | — | Carry a selected FastMCP bug from reproduction through a scoped fix, compatibility review, validation, and a m |
| `pdf-processing` | 55 | 0.6KB | — | Extract text from PDFs, fill forms, and merge documents |
| `python-tests` | 113 | 2.8KB | — | Write regression tests for FastMCP changes using its pytest fixtures, in-memory clients, and protocol boundari |
| `release` | 325 | 18.0KB | scripts | Cut a FastMCP release end to end. Use when the maintainer says "cut a release", "prep a patch", "ship 4.x.y",  |
| `review-issue` | 460 | 6.8KB | — | Review an incoming external issue (and any gated-closed PR behind it) and decide whether to assign the contrib |
| `review-pr` | 215 | 17.8KB | — | Assess a FastMCP pull request for justified behavior, compatibility, and correctness, then follow CI and revie |
| `review-security-report` | 221 | 4.3KB | — | Review FastMCP vulnerability reports before accepting, rejecting, patching, scoring, or publishing them. Use f |
| `triage` | 153 | 3.2KB | — | Find worthwhile FastMCP issues to work on in a backlog or release window, verify promising candidates, and pre |
| `ts-docs` | 872 | 24.1KB | — | For the TypeScript docs site in ts/docs. Use when writing, revising, reorganizing, or reviewing technical docu |

### mcp-inspector — 12 个 skills（analysis snapshot 之后入库，不参与 A/B/C 统计）

| skill | desc | body | 布局 | description（前 110 字） |
|---|---:|---:|---|---|
| `board-ops` | 271 | 17.0KB | — | gh recipes for the Inspector project boards — add a card, move its Status, set or re-score its Priority, delet |
| `issue-create` | 319 | 6.3KB | — | Create a tracked issue in this repo end to end — version label, type label, milestone, board card, Status and  |
| `issue-triage` | 235 | 15.4KB | — | Triage unboarded Inspector issues — the two-pass sweep, the priority rubric and its score comment, and the boa |
| `local-dev` | 450 | 18.7KB | — | Install, build and run the Inspector locally, and place a dependency correctly. Use when starting the web, cli |
| `mcpdo` | 486 | 14.3KB | — | Access MCP (Model Context Protocol) servers and their tools, resources, and prompts through the mcpdo CLI — co |
| `pr-flow` | 367 | 24.4KB | — | Take an issue through to a merged PR in this repo, and what to do at each step. Use when asked to create a PR  |
| `pre-push-gate` | 315 | 14.3KB | — | Diagnose a failing stage of this repo's pre-push gate, and run it correctly. Use when npm run local:gate or np |
| `project-structure` | 288 | 7.7KB | — | Where things live in the Inspector repo — which client owns which surface, what is in core/ versus clients/web |
| `release` | 393 | 40.0KB | — | Cut an Inspector v2 release — two PRs and then a GitHub Release. PR 1 puts the npm audit, any fixes it forces, |
| `security-advisory` | 478 | 21.6KB | — | Take a privately reported vulnerability through this repo's security advisory flow — board it, verify who owns |
| `test-servers` | 422 | 14.7KB | — | Run a composable MCP test server by hand — pick the showcase config for a feature or bug, build it, and connec |
| `testing` | 647 | 17.8KB | — | Write, run, place and fix tests in this repo. Use when adding a test, or end-to-end or integration coverage of |

### mcp-ts-sdk — 7 个 skills（analysis snapshot 之后入库，不参与 A/B/C 统计）

| skill | desc | body | 布局 | description（前 110 字） |
|---|---:|---:|---|---|
| `escalation` | 47 | 0.1KB | — | Escalate a disputed refund to the billing lead. |
| `git-workflow` | 33 | 0.1KB | references | Branching and review conventions. |
| `git-workflow` | 55 | 0.2KB | references | Branching, commit and review conventions for this team. |
| `mcp-typescript-sdk-skills` | 839 | 12.6KB | references | Serves and consumes Skills over MCP (SEP-2640, the `io.modelcontextprotocol/skills` extension) with v2 of the  |
| `mcp-typescript-sdk-upgrade-to-v2` | 596 | 14.2KB | references | Upgrades TypeScript code from v1 of the MCP TypeScript SDK (`@modelcontextprotocol/sdk`) to v2 (`@modelcontext |
| `refunds` | 25 | 0.0KB | — | Process customer refunds. |
| `refunds` | 37 | 0.1KB | assets | Process a customer refund end to end. |

### mcp-use — 9 个 skills（analysis snapshot 之后入库，不参与 A/B/C 统计）

| skill | desc | body | 布局 | description（前 110 字） |
|---|---:|---:|---|---|
| `chatgpt-app-builder` | 221 | 3.4KB | references | Build, modify, debug, migrate, review, or verify TypeScript MCP servers and MCP Apps with mcp-use. Use for too |
| `manufact-analytics` | 238 | 3.5KB | references | Query deployed MCP server usage, errors, latency, clients, and actors through the Manufact Cloud CLI using a l |
| `manufact-cloud` | 210 | 4.8KB | references | Deploy and manage MCP servers on Manufact Cloud with the mcp-use CLI, including authentication, projects, envi |
| `mcp-apps-builder` | 221 | 3.4KB | references | Build, modify, debug, migrate, review, or verify TypeScript MCP servers and MCP Apps with mcp-use. Use for too |
| `mcp-builder` | 221 | 3.4KB | references | Build, modify, debug, migrate, review, or verify TypeScript MCP servers and MCP Apps with mcp-use. Use for too |
| `openapi-to-mcp` | 950 | 19.6KB | references | Build and deploy an MCP server from an OpenAPI / Swagger spec using the mcp-use TypeScript SDK. Use this skill |
| `purchasing` | 67 | 0.3KB | references+assets | Create approved purchase orders with the create-purchase-order tool |
| `refunds` | 61 | 0.2KB | references+assets | Check refund eligibility and use the refund-order tool safely |
| `writing-tests` | 331 | 2.1KB | references | Use when writing, changing, or deciding whether to keep a test in this repo, especially in the @mcp-use/cli pa |

### smithery-cli — 2 个 skills（analysis snapshot 之后入库，不参与 A/B/C 统计）

| skill | desc | body | 布局 | description（前 110 字） |
|---|---:|---:|---|---|
| `smithery-ai-cli` | 319 | 3.6KB | — | Find, connect, and use MCP tools and skills via the Smithery CLI. Use when the user searches for new tools or  |
| `smithery-homepage` | 591 | 17.6KB | references | Build and edit the Smithery homepage app -- a TanStack Start + shadcn/ui web app at ~/.smithery/homepage that  |

### anthropics-claude-plugins-official — 62 个 skills（analysis snapshot 之后入库，不参与 A/B/C 统计）

| skill | desc | body | 布局 | description（前 110 字） |
|---|---:|---:|---|---|
| `access` | 199 | 4.0KB | — | Manage Discord channel access — approve pairings, edit allowlists, set DM/group policy. Use when the user asks |
| `access` | 201 | 4.4KB | — | Manage iMessage channel access — approve pairings, edit allowlists, set DM/group policy. Use when the user ask |
| `access` | 201 | 4.1KB | — | Manage Telegram channel access — approve pairings, edit allowlists, set DM/group policy. Use when the user ask |
| `agent-development` | 357 | 10.8KB | scripts+references+assets | This skill should be used when the user asks to "create an agent", "add an agent", "write a subagent", "agent  |
| `attack-surface-analysis` | 766 | 20.9KB | — | Attack surface analysis: a long audit in three stages (default attack surface reduction, early reachability au |
| `breakdown-diagnosis` | 796 | 16.5KB | references | When a machine goes down, reads the sensor window before the failure, the asset's maintenance history includin |
| `breakdown-to-next-report` | 561 | 9.2KB | — | Runs the chain from a machine going down to the diagnosis landing in tomorrow's production report: reads the s |
| `build-mcp-app` | 453 | 18.4KB | references | This skill should be used when the user wants to build an "MCP app", add "interactive UI" or "widgets" to an M |
| `build-mcp-server` | 486 | 11.3KB | references | This skill should be used when the user asks to "build an MCP server", "create an MCP", "make an MCP integrati |
| `build-mcpb` | 403 | 7.3KB | references | This skill should be used when the user wants to "package an MCP server", "bundle an MCP", "make an MCPB", "sh |
| `cardputer-buddy` | 411 | 1.4KB | — | Iterate on the Cardputer-Adv MicroPython app bundle (Claude Buddy, Snake, Hello) after the device is already p |
| `ci-review` | 46 | 7.5KB | — | The scan that the plugin's GitHub Action runs. |
| `claude-automation-recommender` | 354 | 10.7KB | references | Analyze a codebase and recommend Claude Code automations (hooks, subagents, skills, plugins, MCP servers). Use |
| `claude-md-improver` | 338 | 5.6KB | references | Audit and improve CLAUDE.md files in repositories. Use when user asks to check, audit, update, improve, or fix |
| `claude-security` | 687 | 5.9KB | — | Claude Security: scan the codebase (the whole repository or a scoped part of it), scan changes (this branch's  |
| `climb` | 162 | 10.4KB | — | Work out where a teammate, the champion, or a team is on the steps of AI adoption, and what to try next. Use w |
| `command-development` | 488 | 18.9KB | references+assets | This skill should be used when the user asks to "create a slash command", "add a command", "write a custom com |
| `configure` | 231 | 3.9KB | — | Set up the Discord channel — save the bot token and review access policy. Use when the user pastes a Discord b |
| `configure` | 209 | 3.2KB | — | Check iMessage channel setup and review access policy. Use when the user asks to configure iMessage, asks "how |
| `configure` | 234 | 3.9KB | — | Set up the Telegram channel — save the bot token and review access policy. Use when the user pastes a Telegram |
| `custom-connector` | 856 | 21.6KB | references | Gets the plugin talking to a manufacturing system that has no vendor MCP, working down a seven-tier access lad |
| `customer-inquiry-intake` | 909 | 19.6KB | references | Reads a customer RFQ in whatever shape it arrived — a PDF drawing package, a 40-line spreadsheet, a portal exp |
| `daily-production-report` | 865 | 26.1KB | references | Produces the morning production report: output against plan by line, cell and product; OEE with availability,  |
| `data-consolidate` | 897 | 25.9KB | references | Joins the plant's scheduled exports and connector data into one working dataset — ERP items (NetSuite or Infor |
| `design-space-explore` | 781 | 10.0KB | references | Generates a batch of CAD variants directly in Autodesk Fusion by applying changed parameters to an engineer's  |
| `example-command` | 105 | 1.0KB | — | An example user-invoked skill that demonstrates frontmatter options and the skills/<name>/SKILL.md layout |
| `example-skill` | 228 | 2.4KB | — | This skill should be used when the user asks to "demonstrate skills", "show skill format", "create a skill tem |
| `faq` | 96 | 4.9KB | — | Turn repeat questions into a pinned FAQ. Use when a champion keeps answering the same questions. |
| `frontend-design` | 204 | 8.9KB | — | Guidance for distinctive, intentional visual design when building new UI or reshaping an existing one. Helps w |
| `hackathon` | 171 | 9.4KB | — | Plan a hackathon, either from a team's real backlog or as open-ended creative play with Claude Code. Use when  |
| `hook-development` | 525 | 16.0KB | scripts+references+assets | This skill should be used when the user asks to "create a hook", "add a PreToolUse/PostToolUse/Stop hook", "va |
| `hosted` | 490 | 7.8KB | — | Hosted Claude Security: list what it has open for this repository, show one of its findings from a link or an  |
| `inspection-to-capa` | 570 | 8.7KB | — | Runs the quality chain end to end: writes the nonconformance against the requirement it violates, searches his |
| `install-cli` | 89 | 0.2KB | — | Write the claude-security command to ~/.local/bin, to run a scan by name from your shell. |
| `m5-onboard` | 329 | 23.0KB | — | End-to-end onboarding for a freshly-plugged-in M5Stack ESP32 device (Cardputer, Cardputer-Adv, Core, CoreS3, S |
| `math-olympiad` | 0 | 19.0KB | scripts+references |  |
| `maturity` | 244 | 10.6KB | — | Evaluate an organization's AI maturity on the steps of AI adoption and write a polished, shareable HTML report |
| `mcp-integration` | 438 | 12.2KB | references+assets | This skill should be used when the user asks to "add MCP server", "integrate MCP", "configure MCP in plugin",  |
| `morning-plant-pulse` | 672 | 20.1KB | scripts+references | Runs the overnight chain that has the morning production report waiting before anyone asks for it: joins last  |
| `ncr-writeup` | 855 | 19.5KB | references | Writes the nonconformance report: what was found and measured, the specific requirement it violates cited to i |
| `office-hours` | 197 | 4.9KB | — | Set up and run Claude Code office hours, including the calendar event when the champion's own calendar connect |
| `onboarding` | 984 | 25.5KB | references | Sets the plugin up for one plant on first run. Asks which ERP, CAD, CMMS and document system the plant uses an |
| `patterns` | 193 | 8.5KB | — | Find patterns worth sharing from recent PRs and repo history, both repeats to fix and good practices worth spr |
| `playground` | 268 | 3.5KB | assets | Creates interactive HTML playgrounds — self-contained single-file explorers that let users configure something |
| `plugin-settings` | 408 | 11.9KB | scripts+references+assets | This skill should be used when the user asks about "plugin settings", "store plugin configuration", "user-conf |
| `plugin-structure` | 433 | 13.1KB | references+assets | This skill should be used when the user asks to "create a plugin", "scaffold a plugin", "understand plugin str |
| `project-artifact` | 906 | 19.1KB | — | Generate and publish a project status artifact — an opinionated, tabbed status page for a project too big for  |
| `quote-build` | 736 | 27.0KB | references | Produces the make-to-order quote from the intake form, comparable prior jobs and cost history, with every numb |
| `receipts` | 604 | 16.4KB | scripts | Generate a personal Claude Code usage & impact report ("receipts") from this machine's local session transcrip |
| `rfq-to-quote` | 793 | 17.9KB | references | Runs the whole RFQ-to-quote chain end to end: reads the inquiry and its drawings, checks it against what the p |
| `root-cause-capa` | 740 | 21.3KB | references | Reads sensor history, inspection measurements, maintenance records and prior tickets onto one verified timelin |
| `routines` | 219 | 8.1KB | — | Set up recurring champion routines as Claude Code scheduled tasks. Use when a champion wants work like a weekl |
| `session-report` | 154 | 2.9KB | — | Generate an explorable HTML report of Claude Code session usage (tokens, cache, subagents, skills, expensive p |
| `siege` | 470 | 72.9KB | scripts | Work on one hard mathematics problem in rounds: each round a judge writes a few self-contained questions, inde |
| `skill-creator` | 319 | 32.3KB | scripts+references+assets | Create new skills, modify and improve existing skills, and measure skill performance. Use when users want to c |
| `skill-development` | 290 | 22.3KB | references | This skill should be used when the user wants to "create a skill", "add a skill to plugin", "write a new skill |
| `solo` | 328 | 5.5KB | — | Work on one hard mathematics problem in this session yourself, with no sub-agents: reason in stages, record ea |
| `supplier-escape-to-alternate-source` | 550 | 8.9KB | — | Runs the cross-area chain from a nonconformance traced to purchased material through to an alternate-source RF |
| `supplier-quote-request` | 996 | 21.3KB | references | Builds the RFQ package that goes out to suppliers — drawing and specification at the verified current revision |
| `threat-model` | 162 | 15.7KB | — | Claude Security plugin: create or update a repository's threat model, or check the findings of a report that t |
| `trade-study-report` | 808 | 10.6KB | references | Turns a filled-in trade study matrix and its analysis results into a scored comparison and a decision memo, wi |
| `writing-hookify-rules` | 191 | 8.3KB | — | This skill should be used when the user asks to "create a hookify rule", "write a hook rule", "configure hooki |

### obra-superpowers-skills — 31 个 skills（analysis snapshot 之后入库，不参与 A/B/C 统计）

| skill | desc | body | 布局 | description（前 110 字） |
|---|---:|---:|---|---|
| `Brainstorming Ideas Into Designs` | 81 | 2.6KB | — | Interactive idea refinement using Socratic method to develop fully-formed designs |
| `Code Review Reception` | 112 | 5.8KB | — | Receive and act on code review feedback with technical rigor, not performative agreement or blind implementati |
| `Collision-Zone Thinking` | 97 | 1.9KB | — | Force unrelated concepts together to discover emergent properties - "What if we treated X like Y? |
| `Condition-Based Waiting` | 74 | 3.5KB | — | Replace arbitrary timeouts with condition polling for reliable async tests |
| `Defense-in-Depth Validation` | 67 | 3.7KB | — | Validate at every layer data passes through to make bugs impossible |
| `Dispatching Parallel Agents` | 83 | 5.9KB | — | Use multiple Claude agents to investigate and fix independent problems concurrently |
| `Executing Plans` | 57 | 2.0KB | — | Execute detailed plans in batches with review checkpoints |
| `Finishing a Development Branch` | 78 | 4.0KB | — | Complete feature development with structured options for merge, PR, or cleanup |
| `Gardening Skills Wiki` | 81 | 9.2KB | — | Maintain skills wiki health - check links, naming, cross-references, and coverage |
| `Getting Started with Skills` | 76 | 3.9KB | — | Skills wiki intro - mandatory workflows, search tool, brainstorming triggers |
| `Inversion Exercise` | 112 | 1.7KB | — | Flip core assumptions to reveal hidden constraints and alternative approaches - "what if the opposite were tru |
| `Meta-Pattern Recognition` | 66 | 1.8KB | — | Spot patterns appearing in 3+ domains to find universal principles |
| `Preserving Productive Tensions` | 128 | 4.8KB | — | Recognize when disagreements reveal valuable context, preserve multiple valid approaches instead of forcing pr |
| `Pulling Updates from Skills Repository` | 79 | 3.6KB | — | Sync local skills repository with upstream changes from obra/superpowers-skills |
| `Remembering Conversations` | 115 | 1.7KB | — | Search previous Claude Code conversations for facts, patterns, decisions, and context using semantic or text s |
| `Requesting Code Review` | 103 | 2.6KB | — | Dispatch code-reviewer subagent to review implementation against plan or requirements before proceeding |
| `Root Cause Tracing` | 78 | 5.3KB | — | Systematically trace bugs backward through call stack to find original trigger |
| `Scale Game` | 111 | 2.0KB | — | Test at extremes (1000x bigger/smaller, instant/year-long) to expose fundamental truths hidden at normal scale |
| `Sharing Skills` | 52 | 4.4KB | — | Contribute skills back to upstream via branch and PR |
| `Simplification Cascades` | 97 | 2.5KB | — | Find one insight that eliminates multiple components - "if this is true, we don't need X, Y, or Z |
| `Subagent-Driven Development` | 103 | 4.7KB | — | Execute implementation plan by dispatching fresh subagent for each task, with code review between tasks |
| `Systematic Debugging` | 118 | 9.5KB | — | Four-phase debugging framework that ensures root cause investigation before attempting fixes. Never jump to so |
| `Test-Driven Development (TDD)` | 63 | 9.6KB | — | Write the test first, watch it fail, write minimal code to pass |
| `Testing Anti-Patterns` | 116 | 8.2KB | — | Never test mock behavior. Never add test-only methods to production classes. Understand dependencies before mo |
| `Testing Skills With Subagents` | 123 | 12.4KB | assets | RED-GREEN-REFACTOR for process documentation - baseline without skill, write addressing failures, iterate clos |
| `Tracing Knowledge Lineages` | 111 | 6.9KB | — | Understand how ideas evolved over time to find old solutions for new problems and avoid repeating past failure |
| `Using Git Worktrees` | 84 | 5.2KB | — | Create isolated git worktrees with smart directory selection and safety verification |
| `Verification Before Completion` | 68 | 3.9KB | — | Run verification commands and confirm output before claiming success |
| `When Stuck - Problem-Solving Dispatch` | 73 | 3.8KB | — | Dispatch to the right problem-solving technique based on how you're stuck |
| `Writing Plans` | 99 | 3.2KB | — | Create detailed implementation plans with bite-sized tasks for engineers with zero codebase context |
| `Writing Skills` | 93 | 19.9KB | — | TDD for process documentation - test with subagents before writing, iterate until bulletproof |

