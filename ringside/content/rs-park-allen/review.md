# 검수: rs-park-allen 박준용이 그래플링을 겨뤄 보고 싶다는 두 사람

판정: **held** (2027-01-01)

사유: 사실은 모두 확인됐지만 화면 두 곳이 다른 뜻으로 읽힌다. (1) scenes[4] 제목 "UFC 미들급 3위"는 박준용의 랭킹이 3위라는 말로 보인다. (2) scenes[5]의 "앨런 vs 에르난데스"는 두 사람이 서로 싸우는 경기로 보인다. 필수 수정 2건을 반영하고 다시 렌더하면 통과다.

근거 수준: 원문 페이지는 열지 못했다. 아래 "확인"은 모두 검색 발췌와 검색 요약 기준이다.

## 웹 교차 확인 (2027-01-01)

| 항목 | 결과 | 근거 |
|---|---|---|
| 치마예프를 빼면 앨런과 에르난데스가 그래플링 톱클래스, 붙어보고 싶다 | 확인 | MK스포츠 12243488(12/27). 초안은 간접 서술이라 인용 문제 없음 |
| 앨런 4위, 에르난데스 8위 | 확인 | MK스포츠, 12월 랭킹 집계 사이트 |
| 2019.8.31 에르난데스에게 2R 아나콘다 초크 패, 박준용 UFC 데뷔전 | 확인(여러 매체) | Cageside Press, LowKickMMA, Sherdog. 일부 매체는 다스·브라보 초크로 표기 |
| UFC 10승 4패 | 확인 | 12/6 툴리우전 결과 보도 검색 요약 |
| 그래플링 우위 시간 미들급 누적 3위 | 확인 | MK스포츠 12월 기사 발췌 |
| 대결 미확정 | 검색 범위에서 맞음 | 추진·확정 보도를 찾지 못함 |
| 앨런과 에르난데스의 맞대결 | 참고 | 2018년과 2025년 2월에 이미 두 번 싸웠다(모두 에르난데스 승). scenes[5]를 세 번째 경기 소식으로 오해할 수 있다 |

## 항목별

| 항목 | 결과 | 메모 |
|---|---|---|
| 1. 광고 표시 | 해당 없음 | 비협찬 표시 있음 |
| 2. 사실 | **보류** | 수치는 맞고, scenes[4]와 scenes[5]의 화면이 오해를 부른다 |
| 3. 저작권·초상권 | 통과(조건) | reel.json은 텍스트, 이모지, 도형뿐. mp4는 보지 못했다 |
| 4. 조작·사칭 | 통과 | 비공식 팬 계정 표시 있음 |
| 5. 채널 규정 | 통과 | X 약 248/280(직접 셈). ZFN 글이 아니고 태그도 없음. D-day 없음 |
| 6. AI 표시 | 조건부 통과 | 세 채널에 AI 음성 문구 있음. 게시할 때 플랫폼 AI 표시를 켠다 |
| 7. 위험 주제 | 통과 | |
| 8. 음성 해설 | **보류** | scenes[4]는 해설이 맞고 화면 제목이 어긋난다. scenes[5]는 해설도 누구의 경기인지 말하지 않는다 |
| 9. 톤 | 통과 | |

## 통과시키려면 (필수)

1. **reel.json scenes[4]**: 앞의 두 장면이 "UFC 미들급 4위", "8위"를 랭킹으로 쓰기 때문에 같은 형식의 "3위"는 랭킹으로 읽힌다. say는 그대로 둔다.
   - title: `그래플링 우위 시간\n*누적 3위*`
   - kicker: `UFC 미들급 기록`
2. **reel.json scenes[5]**: `vs` 블록을 빼고 아래로 바꾼다.
   - title: `박준용과의 대결은\n*아직 미정*`
   - say: `사 위 앨런, 팔 위 에르난데스. 박준용과의 대결은 둘 다 아직 확정되지 않았습니다.`
   - kicker: `1월 1일 기준`
   - icon: `⏳`

## 권고(필수 아님)
- x.md 2행은 누구의 데뷔전인지 모호하다. `Park lost to Hernandez by choke in his UFC debut in 2019.`
- x.md 1행 `(#4)`를 `(#4 at middleweight)`로 바꿔 체급을 밝힌다. 두 권고를 모두 반영하면 약 270/280이다.
- brief.md 13행의 그래픽 목록(fighter)은 실제 reel.json과 다르다. 맞춰 적는다.

## 남은 확인
- 게시 직전에 랭킹(4위, 8위)과 박준용의 다음 경기 발표를 다시 검색한다.
- mp4의 음성과 프레임은 따로 확인해야 한다.

## 검색 출처
- https://www.mksports.co.kr/news/sports/12243488
- https://sports.news.nate.com/view/20261227n04508
- https://www.cbssports.com/ufc/rankings/men/223/middleweight/
- https://cagesidepress.com/2019/08/31/ufc-shenzhen-results-anthony-hernandez
- https://lowkickmma.com/anthony-hernandez-anaconda-choke-jun-young-park-ufc-shenzhen
- https://www.nocutnews.co.kr/news/6617947
- https://cagesidepress.com/2025/02/22/fluffys-revenge-anthony-hernandez-beats-brendan-allen-at-ufc-seattle


## 재검수 반영 (2027-01-01, 게시 세션)
- 필수 수정 2건(scenes[4], scenes[5]) 대체 문구 그대로 반영, X 권고 반영
- scenes[5]의 vs를 빼면서 scenes[3]을 duo에서 vs(박준용 대 에르난데스, 2019년 경기)로 바꿈. 해설은 그대로, 새 주장 없음
- 판정: 필수 수정 반영 → passed
