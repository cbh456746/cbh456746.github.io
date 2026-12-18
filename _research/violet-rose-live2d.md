---
title: "도트 한 장에서 VTube Studio 모델까지, VioletRose 제작기"
subtitle: "고개를 기울일 때 둘로 갈라진 진주를 따라가며, 그림을 어디까지 그려야 자연스럽게 움직이는지 살펴봤다."
date: 2026-12-19 00:00:00 +0900
tags:
  - Research
  - VTuber
  - Live2D
context:
  reviewed_on: '2026-12-19'
  summary: "작은 도트에서 출발해 설정화와 상반신 원화를 만들고, image-to-live2d의 도구와 캐릭터별 코드를 결합해 VioletRose를 VTube Studio용으로 제작했다. 턱 뒤와 진주에 남은 잔상을 같은 자세에서 비교하고, 시선과 감은 눈을 분리해 검증했다."
  findings:
    - "단독으로 움직일 진주의 일부가 뒷머리에도 남아 있어 회전하면 두 위치에서 보였다. 뒷머리를 다시 채운 뒤 같은 입력으로 확인했다."
    - "두 시선 시험에서 눈매 기준점 네 곳의 가로 좌표 평균은 516px로 유지됐고, 한쪽 홍채 중심은 410px에서 433px로 이동했다."
    - "같은 PC에서 보관한 Git 이력과 제작 입력으로 다시 빌드해 모델 파일 25개와 레이어 PSD의 해시가 일치하는지 확인했다."
  limits:
    - "정지 자세 24개와 연속 481프레임은 Cubism SDK의 모의 입력 결과다. 실제 아이폰 추적과 VTube Studio의 반응 속도는 별도 검증 대상이다."
    - "회전은 정면 그림과 방향별 기준점에 의존한다. 큰 회전에서 새로 보일 옆얼굴의 형태까지 보장하지 않는다."
  followups:
    - "실제 추적에서 고개를 숙인 채 말하고 눈을 감을 때의 턱, 옷깃, 눈꼬리를 같은 구도로 기록한다."
  keywords: [VioletRose, image-to-live2d, VTube Studio, Live2D, 눈 감기, 고개 회전, 홍채, 파츠 분리]
  related:
    - /research/avatar-head-targets-and-visual-editing/
    - /research/avatar-workflow-art-and-motion-review/
    - /projects/mesh-avatar-studio/
---

정면에서 한 알이던 진주가 고개를 기울이자 둘로 갈라졌다. 목 옆에도 작은 살색 조각이 따라왔다. 두 현상은 같은 곳에서 시작됐다. **뒷머리 그림에 진주와 목이 조금씩 남아 있었다.**

<figure class="tutorial-figure" style="max-width:652px;margin-inline:auto">
  <img src="/assets/images/violet-rose/overlap.webp" width="652" height="388" alt="왼쪽은 턱 오른쪽에 살색 조각이 튀어나오고 진주 끝이 두 곳에 보인다. 오른쪽은 같은 자세에서 목과 진주가 한 번씩만 보인다.">
  <figcaption>왼쪽은 수정 전, 오른쪽은 수정 후. 위쪽은 턱과 옷깃 사이, 아래쪽은 귀 옆 장식의 끝을 같은 크기로 잘라 비교했다.</figcaption>
</figure>

이 장면은 작은 도트 캐릭터를 VTube Studio에서 움직일 수 있는 모델로 만드는 과정에서 나왔다. 정면에서는 조각들이 포개져 있어, 완성된 그림만 들여다봐서는 찾기 어려웠다.

## 작은 도트에서 어떤 그림을 더 그렸나

은빛 머리와 보라색 장미, 금빛이 도는 눈을 디자인의 기준으로 삼았다. 먼저 이미지 생성 AI로 한 장에 전신 앞모습과 뒷모습, 비스듬히 본 얼굴, 장식 확대도를 그렸다. 작은 도트에서 읽기 어려웠던 뒷머리의 길이와 레이스 무늬는 이 단계에서 정했다.

이 설정화를 다시 입력해 **1024 × 1536픽셀 상반신 원화**를 만들었다. 양쪽 눈을 뜨고 입을 다문 정면을 기준으로 골랐다. 그래야 나중에 움직임 값을 모두 기본으로 돌렸을 때 눈이 작아졌는지, 턱이 짧아졌는지 한 장의 그림에 대고 확인할 수 있다.

그다음 그림은 실제로 움직일 때 보일 곳을 기준으로 골랐다.

| 동작 | 추가로 준비한 그림 | 확인할 부분 |
|---|---|---|
| 고개를 기울인다 | 얼굴 뒤를 채우는 뒷머리와 목의 여분 | 턱이 지나간 자리에 피부 조각이 남는가 |
| 눈을 감거나 옆을 본다 | 눈 주변 피부, 홍채의 가려진 부분, 감은 눈의 선 | 눈꼬리는 제자리에 있고 홍채만 움직이는가 |
| 말을 한다 | 다문 입과 입 안쪽 그림 | 입이 벌어질 때 원래 입술 선이 겹치는가 |

진주 문제를 고칠 때는 앞쪽 장식을 가린 상태로 뒷머리를 먼저 봤다. 장식이 붙어 있던 자리까지 머리카락이 이어지도록 채우고, 진주는 연결점에 매달린 한 조각으로 남겼다. 목은 턱 뒤까지 이어 그린 뒤 아래쪽을 옷깃에 맞춰 고정했다. 맨 위 비교 사진은 이 작업의 결과다.

## 눈동자만 움직였는지 어떻게 알 수 있을까

이전 아바타에서는 옆을 볼 때 눈 전체가 얼굴 위를 미끄러지는 것처럼 보였다. 이번에는 고개를 고정하고 좌우 시선 입력만 바꿨다. 아래 두 눈의 **바깥 눈꼬리**를 먼저 보고, 그다음 홍채 안의 밝은 점을 따라가면 차이가 보인다.

<figure class="tutorial-figure" style="max-width:506px;margin-inline:auto">
  <img src="/assets/images/violet-rose/eyes.webp" width="506" height="402" loading="lazy" alt="위와 가운데는 고개를 고정한 양쪽 시선, 아래는 두 눈을 완전히 감았을 때 남는 속눈썹 선">
  <figcaption>위에서부터 화면 왼쪽 보기, 오른쪽 보기, 눈 감기. 세 장 모두 같은 위치를 확대했다.</figcaption>
</figure>

양쪽 눈의 안팎에 찍은 네 점의 가로 좌표 평균은 두 장 모두 516픽셀이었다. 화면 왼쪽 홍채의 중심은 410에서 433픽셀로 움직였다. 눈의 위치와 시선이 섞이는지 확인하려고 따로 잰 두 값이다.

눈을 감을 때는 마지막 구간이 문제였다. 눈을 뜬 그림의 속눈썹을 끝까지 눌러 접으니 짧은 선들이 남았다. 그래서 눈 개방값이 0.16에서 0으로 내려가는 동안 뜬 눈의 선을 서서히 지우고, 따로 그린 감은 눈의 선을 드러냈다. 눈웃음은 그 선의 가운데를 조금 더 들어 올렸다.

## 고개를 돌리면 턱과 어깨는 얼마나 따라와야 할까

[지난 회전 연구](/research/avatar-head-targets-and-visual-editing/)에서 남긴 숙제는 같은 캐릭터를 여러 방향에서 비교할 기준을 만드는 일이었다. 이번에는 아홉 방향의 얼굴을 한 시트에 그려 놓고 목을 기준으로 눈 중심과 턱 끝의 위치를 표시했다.

<figure class="tutorial-figure">
  <a href="/assets/images/violet-rose/turn.webp"><img src="/assets/images/violet-rose/turn.webp" width="1176" height="424" loading="lazy" alt="최종 모델의 왼쪽 회전, 정면, 오른쪽 회전. 목 앞 보석에 비해 턱 끝과 눈 중심이 서로 다른 거리만큼 움직인다."></a>
  <figcaption>같은 배율로 출력한 모델 세 컷. 옷깃 보석을 기준으로 턱 끝과 양 눈 사이가 얼마나 움직이는지 볼 수 있다. 누르면 확대된다.</figcaption>
</figure>

시트에서 읽은 거리로 정면 그림을 변형하는 정도를 정했다. 예를 들어 오른쪽으로 돌린 컷에서 눈매 중심은 정면보다 약 55픽셀, 턱 끝은 약 34픽셀 이동했다. 얼굴 안쪽과 바깥쪽이 서로 다른 거리를 움직여서 돌아가는 느낌을 만든다.

어깨는 고개의 기울기를 약하게 따라가고 허리로 내려갈수록 움직임을 줄였다. 머리카락은 한 덩어리로 이어진 단발의 좌우 끝에 서로 다른 흔들림을 줬다. 앞머리, 긴 뒷머리, 깃털, 진주까지 합쳐 여섯 곳에 움직임이 늦게 따라오는 정도를 따로 설정했다.

<figure class="tutorial-figure" style="max-width:440px;margin-inline:auto">
  <video controls playsinline preload="none" width="592" height="840" style="display:block;width:100%;height:auto" poster="/assets/images/violet-rose/poster.webp" aria-label="모의 추적값으로 재생한 VioletRose의 시선, 숙임, 회전, 기울기와 윙크">
    <source src="/assets/videos/violet-rose/tracking-test.mp4" type="video/mp4">
    <a href="/assets/videos/violet-rose/tracking-test.mp4">무음 시연 영상 열기</a>
  </video>
  <figcaption>16초 무음 시연 · Cubism SDK에 모의 추적값을 넣었다. 0~2초는 시선, 3~4초는 숙임과 들기, 6~7초는 좌우 회전, 9~12초는 어깨 기울기와 윙크를 볼 수 있다.</figcaption>
</figure>

세 컷을 나란히 놓으면 한계도 보인다. 눈과 턱이 움직이는 데 비해 바깥 머리 윤곽은 변화가 작다. 이번 시트는 **움직일 거리를 정하는 기준**으로 사용했다. 큰 각도에서 새로 드러나는 볼과 귀를 다른 그림으로 교체하는 단계는 남아 있다.

## 오픈소스가 맡은 일과 직접 조정한 일

제작에는 [mvrks-inc의 image-to-live2d](https://github.com/mvrks-inc/image-to-live2d/tree/6a9ce3780ba928a23b8ce045a6f6080ae877c7b4)를 사용했다. 이 저장소에서 [그림 조각을 한 장의 큰 이미지에 모으는 코드](https://github.com/mvrks-inc/image-to-live2d/blob/6a9ce3780ba928a23b8ce045a6f6080ae877c7b4/skills/image-to-live2d/scripts/rigpack/art.cpp)와 [눈·입 움직임을 연결하는 코드](https://github.com/mvrks-inc/image-to-live2d/blob/6a9ce3780ba928a23b8ce045a6f6080ae877c7b4/skills/image-to-live2d/scripts/rigpack/features.py), 물리 설정과 실행용 파일을 만드는 도구를 가져왔다.

VioletRose에 맞춰 따로 작성한 부분은 **그림을 자르는 경계, 눈과 턱의 기준 위치, 목의 고정점, 추적값이 움직임으로 바뀌는 범위**다. 작업용 PSD에는 21개 레이어를 보관했다. 모델에는 35개 조절값을 두고 그중 15개를 VTube Studio의 입력과 호흡 설정에 연결했다.

- **그림을 다시 손볼 때**는 레이어가 분리된 PSD와 경계를 정한 코드를 함께 연다.
- **모델을 실행할 때**는 형상과 움직임이 담긴 `.moc3`, 텍스처, 이들을 연결하는 `.model3.json`, 추적 설정인 `.vtube.json`을 같은 폴더 구조로 유지한다. Cubism Editor용 `.cmo3` 프로젝트는 이번에 만들지 않았다. [Live2D 실행 파일 안내](https://docs.live2d.com/en/cubism-editor-manual/export-moc3-motion3-files/) · [VTube Studio 모델 불러오기](https://github.com/DenchiSoft/VTubeStudio/wiki/Loading-your-own-Models)

## 다음에도 같은 결과를 만들 수 있을까

원본 저장소의 Git 이력과 캐릭터별 코드, 생성한 그림, 추적 설정을 따로 보관했다. 같은 PC에서 새 폴더를 만들고 보관본으로 모델을 다시 만들었다. 모델 파일 25개와 PSD, 16초 시연 영상까지 처음 만든 파일과 바이트 단위로 일치했다. 이 시험은 저장해 둔 그림부터 시작했다. AI로 원화를 다시 그렸을 때의 일관성은 검증 범위에서 제외했다.

정지 자세 24개와 연속 481프레임에서 목 중앙으로 배경이 비치거나 그림을 구성하는 삼각형이 뒤집히는 현상은 검출되지 않았다. 다만 진주가 두 개로 보이는 오류는 이런 수치만으로 잡기 어렵다. 그래서 다음 모델에서도 **움직일 부위를 숨긴 그림 한 장과, 그 부위가 가장 멀리 움직인 그림 한 장**을 한 쌍으로 남기기로 했다.

실제 아이폰 추적에서 먼저 볼 장면은 고개를 숙이고 말하다가 눈을 감는 순간이다. 그때 턱이 입 쪽으로 눌리는지, 눈꼬리에 선이 남는지, 옷깃이 목을 따라 올라오는지를 같은 구도로 확인할 예정이다.
