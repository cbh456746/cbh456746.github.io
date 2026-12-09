---
layout: post
title: "구글 안티그라비티와 Gemini AI 생태계 한눈에 보기"
subtitle: "모델에서 AI 에이전트 플랫폼까지, 안티그라비티·Gemini API·도구 연결 구조 정리"
date: 2026-12-10 01:05:00 +0900
permalink: /play/google-antigravity-gemini-ai-ecosystem/
tags:
  - Play
context:
  reviewed_on: '2026-12-10'
  summary: 구글 안티그라비티와 Gemini API를 중심으로 최신 Gemini AI 생태계와 AI 에이전트의 작동 구조를 간략히 정리한 소개 글이다.
  findings:
    - AI 에이전트는 단일 질의응답을 넘어 계획 수립, 파일 편집, 명령 실행, 검증을 반복 루프로 수행한다.
    - 구글 안티그라비티(Antigravity)는 Antigravity 2.0 앱, IDE, CLI(agy), Python SDK, 관리형 에이전트를 통해 에이전트 중심 개발 환경을 제공한다.
    - Gemini 생태계는 멀티모달 모델과 Interactions API·Live API, 그리고 MCP·Skills·Rules 같은 확장 및 권한 제어 계층으로 연결된다.
  limits:
    - 공식 문서와 공개 자료를 바탕으로 정리한 개요이며, 모델이나 도구 조합별 정량 벤치마크를 다루지는 않는다.
    - 모델 세대, API 사양, 지원 도구는 빠르게 바뀌므로 실제 적용 전 최신 공식 문서를 확인해야 한다.
  followups: []
  keywords:
    - Google Antigravity
    - Gemini
    - AI 에이전트
    - Interactions API
    - MCP
  related: []
---

이 글에서는 **AI 에이전트(AI Agent)**가 기존 채팅형 AI와 어떻게 다른지, 그리고 구글이 **Gemini** 모델과 **구글 안티그라비티(Google Antigravity)**를 중심으로 어떤 개발·실행 생태계를 묶어내고 있는지 핵심 구조만 빠르게 살펴본다. 세부 구현 레시피보다는 전체 지도를 머릿속에 그리는 데 초점을 맞췄다.

## 채팅 도우미에서 AI 에이전트로

기존 생성형 AI 활용이 "질문을 입력하고 텍스트 답변을 복사해 쓰는 방식"에 가까웠다면, **AI 에이전트**는 목표를 받아 **계획 세우기 → 도구 호출·파일 수정·명령 실행 → 결과 검증**을 스스로 반복하는 작업 주체에 가깝다. 코드 한 줄을 자동완성해 주는 보조 도구를 넘어, 저장소 구조를 읽고 테스트를 돌려 실패 원인을 고친 뒤 보고하는 흐름까지 맡길 수 있다.

작업 범위가 넓어질수록 모델의 추론 능력만큼이나 **실행 환경과 안전장치**가 중요해진다. 어떤 폴더를 읽고 쓸 수 있는지, 터미널 명령을 바로 실행할지 사용자 승인을 거칠지, 외부 서비스와는 어떤 인터페이스로 연결할지를 명확히 설계해야 에이전트를 안심하고 쓸 수 있다.

## 구글 안티그라비티(Google Antigravity)란

**구글 안티그라비티(Antigravity, 약칭 AGY)**는 Gemini 생태계를 바탕으로 설계된 **에이전트 중심(agent-first) 개발 플랫폼**이다. 개발자가 에디터 안에서 코드를 한 줄씩 고치는 데만 머물지 않고, 여러 작업 표면에서 에이전트를 실행·조율할 수 있도록 구성되어 있다.

| 구성 요소 | 역할과 특징 |
| --- | --- |
| **Antigravity 2.0** | 프로젝트별 작업 공간에서 에이전트를 실행·모니터링하는 데스크톱 앱. 서브에이전트, 백그라운드 작업, 변경 파일, 터미널, 예약 작업 등을 한 화면에서 관리한다. |
| **Antigravity IDE 및 확장** | VS Code 기반의 AI-first IDE와 주요 에디터(VS Code, JetBrains, Zed 등)용 확장. Tab 자동완성, 인라인 명령(`⌘+I` / `Ctrl+I`), 사이드바 에이전트·계획 모드를 제공한다. |
| **Antigravity CLI (`agy`)** | 터미널에서 빠르게 에이전트 세션을 띄우고 슬래시 명령이나 설정(`~/.gemini/antigravity-cli/settings.json`)으로 제어하는 명령줄 도구다. |
| **Antigravity Python SDK** | `google-antigravity` 패키지를 통해 파이썬 비동기 코드(`Agent`) 안에서 에이전트를 띄우고, 사고 과정(`thoughts`)과 도구 호출(`tool_calls`) 스트림을 직접 다룬다. |
| **관리형 Antigravity 에이전트** | Gemini API(`Interactions API`)를 통해 Google 호스팅 리눅스 샌드박스 환경에서 코드 실행·파일 관리·웹 검색 같은 다단계 작업을 백그라운드로 처리한다. |

## Gemini AI 생태계의 세 가지 축

안티그라비티와 같은 에이전트가 실제로 일하려면 아래쪽 모델부터 바깥 도구 연결까지 생태계가 맞물려야 한다. 현재 Gemini AI 생태계는 크게 세 층으로 이해하면 쉽다.

### 1. 멀티모달 모델 레이어

텍스트와 코드 추론을 담당하는 범용 Gemini 모델군(고성능 모델과 빠른 응답용 Flash 계열 등)을 중심으로, 음성·영상 이해와 생성, 그리고 실시간 인터랙티브 월드 시뮬레이션(`genie-4`) 같은 특화 모델까지 하나의 생태계 안에 놓인다. 긴 컨텍스트 처리와 추론(thinking) 제어 덕분에 코드베이스 전체 맥락을 읽고 단계별로 판단하는 작업에 유리하다.

### 2. 통합 SDK와 목적별 API 레이어

애플리케이션 코드에서는 파이썬(`google-genai`)과 자바스크립트/타입스크립트(`@google/genai`) 통합 SDK를 통해 목적에 맞는 API를 호출한다.

- **Interactions API**: 상태를 유지하는 멀티턴 대화와 비동기 백그라운드 에이전트 실행(`background=True`)을 다루는 현대적 인터페이스다.
- **Live API**: WebSocket·WebRTC 기반의 저지연 양방향 스트리밍으로 음성·영상 대화형 에이전트를 구현할 때 쓴다.

### 3. 확장·규칙·권한 제어 레이어

모델이 똑똑해도 프로젝트마다 쓰는 도구와 운영 기준은 다르다. 이를 맞추기 위해 표준화된 확장 장치와 가드레일이 붙는다.

- **MCP (Model Context Protocol)**: GitHub 저장소, 공식 문서 검색 서버, 외부 SaaS API 같은 도구와 데이터를 표준 규격으로 에이전트에 연결한다.
- **Skills와 Rules**: 반복되는 작업 절차는 `SKILL.md` 형태의 **스킬**로 묶고, 저장소별 금지 사항과 검증 절차는 `AGENTS.md` 같은 **규칙**으로 주입해 작업 품질을 일정하게 유지한다.
- **권한과 샌드박스 정책**: 터미널 실행 승인 여부, 작업 공간 밖 파일 접근 제한, 네트워크·브라우저 허용 도메인 목록 등을 전역 또는 프로젝트 단위로 제한해 사고를 막는다.

## 실제로 쓰면서 챙겨야 할 점

이 블로그 자체도 저장소의 `AGENTS.md`와 운영 인수인계서, GitHub 연결(MCP), 그리고 콘텐츠 검증 스크립트(`npm run validate`)를 조합한 에이전트 협업 흐름으로 관리되고 있다. 사람이 목표·자료·공개 범위를 정하면 에이전트가 초안 작성과 구조 점검을 수행하고, 마지막에 실제 빌드와 공개 화면으로 결과를 확인하는 방식이다.

다만 AI 생태계는 모델 세대와 API 사양이 매우 빠르게 바뀐다. 문서만 읽고 동작을 단정하기보다 **권한 경계(개인정보·인증정보 분리)**를 먼저 세우고, 에이전트가 만든 결과물은 반드시 자동 검사나 실제 실행 결과로 확인하는 습관이 여전히 중요하다.

## 참고 공식 자료

- [Google Antigravity 문서 목록 (`llms.txt`)](https://antigravity.google/llms.txt)
- [Google Antigravity 시작 가이드](https://antigravity.google/docs/getting-started.md)
- [Antigravity Python SDK 저장소 (`google-antigravity/antigravity-sdk-python`)](https://github.com/google-antigravity/antigravity-sdk-python)
- [Gemini 공식 스킬 모음 (`google-gemini/gemini-skills`)](https://github.com/google-gemini/gemini-skills)
