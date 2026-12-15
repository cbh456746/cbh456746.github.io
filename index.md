---
layout: soul
title: Home
description: BH CHOI의 프로젝트, 탐구, 학습과 취향을 담는 개인 기록 공간.
home_design: garden
home_current:
  task_id: M-50
  updated_on: '2026-12-15'
  summary: 'Stock에서 티커를 입력하면 관심 종목을 이 브라우저에 저장하고 바로 차트를 볼 수 있습니다.'
---

<section class="home-hero" aria-labelledby="home-title">
  <img class="home-hero__image" src="{{ '/assets/images/home-garden.webp' | relative_url }}" alt="푸른 나무 사이로 먼 건물의 지붕이 보이는 고요한 풍경" width="1920" height="902" fetchpriority="high" decoding="async">
  <div class="home-hero__copy">
    <p class="home-kicker">A personal space by BH CHOI</p>
    <h1 id="home-title">Hanasaka</h1>
    <a class="home-text-link" href="{{ '/archive/' | relative_url }}">기록 둘러보기 <span aria-hidden="true">↗</span></a>
  </div>
</section>

<div class="home-sections" aria-label="기록의 네 가지 갈래">
  <a href="{{ '/projects/' | relative_url }}"><span class="home-section__number" aria-hidden="true">01</span><span class="home-section__title">Projects <span aria-hidden="true">↗</span></span></a>
  <a href="{{ '/research/' | relative_url }}"><span class="home-section__number" aria-hidden="true">02</span><span class="home-section__title">Research <span aria-hidden="true">↗</span></span></a>
  <a href="{{ '/notes/' | relative_url }}"><span class="home-section__number" aria-hidden="true">03</span><span class="home-section__title">Notes <span aria-hidden="true">↗</span></span></a>
  <a href="{{ '/play/' | relative_url }}"><span class="home-section__number" aria-hidden="true">04</span><span class="home-section__title">Play <span aria-hidden="true">↗</span></span></a>
</div>

<section class="home-current" aria-labelledby="home-current-title">
  <div class="home-current__heading"><p class="home-kicker">Currently exploring</p><h2 id="home-current-title">지금 만들어가는 것들</h2><p><time datetime="{{ page.home_current.updated_on }}">{{ page.home_current.updated_on | date: '%Y.%m.%d' }}</time><br>{{ page.home_current.summary }}</p></div>
  <div class="home-current__list">
    <a class="home-project" href="{{ '/stock/' | relative_url }}"><span class="home-project__tag">Stock · Stars</span><h3>관심 종목과 분석을 한 화면에 <span aria-hidden="true">↗</span></h3><p>미국 상장 종목의 USD 시세와 차트를 살펴보고, 내 관심 종목을 원하는 순서로 정리하세요.</p><span class="home-project__status">티커 추가·삭제와 순서 편집은 브라우저별로 저장됩니다.</span></a>
    <a class="home-project" href="{{ '/workbench/' | relative_url }}?project=kaling-goodnotes-live"><span class="home-project__tag">Operations · Board</span><h3>카링쨩의 굿노트 필기해설 <span aria-hidden="true">↗</span></h3><p>History에서 필기 판독과 자막 시험을, Goals에서 실제 방송까지 남은 과제를 확인하세요.</p><span class="home-project__status">다음 검증 · 실제 iPad와 OBS 로컬 녹화</span></a>
    <a class="home-project" href="{{ '/research/avatar-head-targets-and-visual-editing/' | relative_url }}"><span class="home-project__tag">Projects · Mesh Avatar Studio</span><h3>한 장의 그림을 움직이는 아바타로 <span aria-hidden="true">↗</span></h3><p>고개를 돌려도 같은 얼굴로 보이려면 무엇을 그려야 할까요? 방향별 원화와 자세를 비교하는 방법을 연구 노트에서 살펴봅니다.</p><span class="home-project__status">현재 검증 목표 · 한쪽 사선의 볼·턱선과 앞머리 가림</span></a>
    <a class="home-project" href="{{ '/projects/mopago/' | relative_url }}"><span class="home-project__tag">Projects · Mopago</span><h3>한글 모아모아의 다음 수 찾기 <span aria-hidden="true">↗</span></h3><p>게임판과 보유 조각을 입력하면 다음 배치를 추천하는 독립 웹 도구.</p></a>
    <a class="home-project" href="{{ '/projects/repo-style-pngtuber/' | relative_url }}"><span class="home-project__tag">Projects · PNGTuber</span><h3>목소리에 반응하는 작은 캐릭터 <span aria-hidden="true">↗</span></h3><p>두 캐릭터의 뚜껑 개폐·눈 깜빡임 에셋과 마이크 반응형 OBS 오버레이.</p></a>
  </div>
</section>

{% include visitor-stats.html %}
