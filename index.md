---
layout: soul
title: Home
description: BH CHOI의 프로젝트, 탐구, 학습과 취향을 담는 개인 기록 공간.
home_design: garden
home_current:
  task_id: M-55
  updated_on: '2026-12-22'
  summary: '원화 한 장과 레이어로 나눈 그림을 각각 VTube Studio용 아바타로 만들었습니다. 캐릭터마다 직접 정한 움직임과 코드로 반복한 제작 과정을 소개합니다.'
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
    <a class="home-project" href="{{ '/research/live2d-round-mouth/' | relative_url }}"><span class="home-project__tag">Research · Live2D</span><h3>버추얼 아바타 제작을 어디까지 자동화했나 <span aria-hidden="true">↗</span></h3><p>한 장에 그려진 모자와 사슬을 따로 움직이게 하고, 고개를 돌리는 신호 하나로 머리와 어깨를 다르게 움직였습니다.</p><span class="home-project__status">원화 준비부터 리깅·재생 검사·설치까지</span></a>
    <a class="home-project" href="{{ '/research/screen-reactions/' | relative_url }}"><span class="home-project__tag">Research · 화면 인식</span><h3>화면을 보고, 언제 말할까? <span aria-hidden="true">↗</span></h3><p>작업이 멈췄다가 다시 끝나는 사이, 로컬 영상 분석기가 어떤 말을 고르고 어떤 반응을 보류했는지 살펴봅니다.</p><span class="home-project__status">4분 50초 영상 · 공유 화면 반응과 지연 측정</span></a>
    <a class="home-project" href="{{ '/research/math-video-review/' | relative_url }}"><span class="home-project__tag">Research · 수학 필기</span><h3>계산을 고친 걸까, 이어 쓴 걸까? <span aria-hidden="true">↗</span></h3><p>아이패드에 적힌 식을 시간순으로 비교하고, 22번에서 두 근을 구하지 않고도 98을 얻은 과정을 따라갑니다.</p><span class="home-project__status">5분 38초 영상 · 22문항 분석과 모델 평가</span></a>
    <a class="home-project" href="{{ '/stock/' | relative_url }}"><span class="home-project__tag">Stock · Stars</span><h3>관심 종목과 분석을 한 화면에 <span aria-hidden="true">↗</span></h3><p>미국 상장 종목의 USD 시세와 차트를 살펴보고, 내 관심 종목을 원하는 순서로 정리하세요.</p><span class="home-project__status">티커 추가·삭제와 순서 편집은 브라우저별로 저장됩니다.</span></a>
    <a class="home-project" href="{{ '/workbench/' | relative_url }}?project=kaling-goodnotes-live"><span class="home-project__tag">Operations · Board</span><h3>카링쨩의 굿노트 필기해설 <span aria-hidden="true">↗</span></h3><p>History에서 필기 판독과 자막 시험을, Goals에서 실제 방송까지 남은 과제를 확인하세요.</p><span class="home-project__status">다음 검증 · 실제 iPad와 OBS 로컬 녹화</span></a>
    <a class="home-project" href="{{ '/research/violet-rose-live2d/' | relative_url }}"><span class="home-project__tag">Research · Live2D</span><h3>VioletRose의 눈과 고개를 움직이기 <span aria-hidden="true">↗</span></h3><p>눈동자만 움직이는 장면과 턱이 어깨를 따라 기울어지는 장면을 16초 영상과 수정 전후 사진으로 살펴봅니다.</p><span class="home-project__status">모의 추적 481프레임 검수 · 실제 아이폰 추적은 다음 단계</span></a>
    <a class="home-project" href="{{ '/projects/mopago/' | relative_url }}"><span class="home-project__tag">Projects · Mopago</span><h3>한글 모아모아의 다음 수 찾기 <span aria-hidden="true">↗</span></h3><p>게임판과 보유 조각을 입력하면 다음 배치를 추천하는 독립 웹 도구.</p></a>
    <a class="home-project" href="{{ '/projects/repo-style-pngtuber/' | relative_url }}"><span class="home-project__tag">Projects · PNGTuber</span><h3>목소리에 반응하는 작은 캐릭터 <span aria-hidden="true">↗</span></h3><p>두 캐릭터의 뚜껑 개폐·눈 깜빡임 에셋과 마이크 반응형 OBS 오버레이.</p></a>
  </div>
</section>

{% include visitor-stats.html %}
