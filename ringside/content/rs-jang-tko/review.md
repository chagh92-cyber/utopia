# 검수: rs-jang-tko 장윤성, UFC 출신 기노시타에 1라운드 TKO

판정: **held** (2027-01-01)

사유: (1) scenes[1] say의 "세 번째 한일전이었어요"가 사실과 다르다. (2) scenes[3]의 W W W 도장에 범위 표시가 없어 금지한 "3연승"으로 읽힌다. 필수 수정 2건을 반영하고 다시 렌더하면 통과다.

근거 수준: 원문 페이지는 열지 못했다. 아래 "확인"은 모두 검색 발췌와 검색 요약 기준이다.

## 웹 교차 확인 (2027-01-01)

| 항목 | 결과 | 근거 |
|---|---|---|
| 1R 3:19 TKO | 확인(언론 2곳) | 재경일보 1181199, 제민일보 853349 |
| 웰터급 | 확인(언론 2곳) | 재경일보 "제7경기 웰터급", 제민일보 "웰터급 장윤성" |
| 파운딩 | 확인(매체명은 불명확) | 검색 발췌에 "1라운드 3분 19초 만에 파운딩에 의한 TKO로 제압했다"라는 기사 문장이 나온다. 어느 매체의 문장인지는 검색 결과로 가리지 못했다. Threads 결과 글도 일치 |
| 보너스 1,000만 원, 장윤성·함서희 각각 | 확인 | 결과 기사 발췌 "장윤성과 함서희에게 각각 지급됐다" |
| 기노시타 UFC 출신 | 확인 | 재경일보, rs-zfn05-41 검수(UFC.com) |
| 사토 판정승(2024.12), 아베 TKO승(2025.4) | 확인 | 네이트 20241214n19761, 랭크파이브 12941, MK스포츠 11306339 |
| "세 번째 한일전" | **틀림** | 사토, 아베전에 앞서 2024년 6월 ZFN 01에서 일본의 쿠라오카 히사미츠를 이겼다(Tapology, Combat Edge). 2023년 오미치 쇼키전도 검색된다. 기노시타전은 적어도 네 번째다. 맞는 말은 "UFC 출신 일본 선수와의 세 번째 대결"이다 |
| "3연승" | 쓰면 안 됨 | 아베전 뒤 RTU에서 키트 캠벨에게 스플릿 판정패(Tapology). 글에는 없지만 scenes[3] 그림이 그렇게 읽힌다 |
| 다음 경기 미정 | 검색 범위에서 맞음 | 확정 보도를 찾지 못함 |

### rs-zfn05-41의 미확인 항목
장윤성 3:19와 웰터급은 이번에 언론 두 곳의 발췌로 풀렸다. 파운딩도 기사 문장으로 확인되지만 매체명은 불명확하다. 최세훈과 김영우의 시간은 이번에 확인하지 않았으므로 rs-zfn05-41은 held 그대로다.

## 항목별

| 항목 | 결과 | 메모 |
|---|---|---|
| 1. 광고 표시 | 해당 없음 | 비협찬 표시 있음 |
| 2. 사실 | **보류** | scenes[1] say, scenes[3] 그림 |
| 3. 저작권·초상권 | 통과(조건) | reel.json은 텍스트, 이모지, 도형뿐. mp4는 보지 못했다 |
| 4. 조작·사칭 | 통과 | 비공식 팬 계정 표시 있음 |
| 5. 채널 규정 | 통과 | X 약 264/280(직접 셈). 태그는 YT·X @ZFN_official, IG @zfn_official로 맞음. D-day 없음 |
| 6. AI 표시 | 조건부 통과 | 세 채널에 AI 음성 문구 있음. 게시할 때 플랫폼 AI 표시를 켠다 |
| 7. 위험 주제 | 통과 | |
| 8. 음성 해설 | **보류** | scenes[1] say. 나머지는 화면과 일치하고 출처 줄을 읽지 않는다 |
| 9. 톤 | 통과 | |

## 통과시키려면 (필수)

1. **reel.json scenes[1].say**: `장윤성과 일본의 기노시타 유사쿠. UFC 출신 일본 선수와는 세 번째 대결이었어요.`
2. **reel.json scenes[3].art**: 라벨을 넣는다. `{"type": "streak", "items": ["W", "W", "W"], "label": "UFC 출신 일본 선수 상대"}` (rs-zfn05-34에서 통과한 방식과 같다)

youtube.md, instagram.md, x.md는 범위를 "UFC 출신 일본 선수 상대"로 밝혀서 고칠 것이 없다.

## 권고(필수 아님)
- brief.md 8행: "파운딩에 의한 TKO" 문장이 재경일보와 제민일보 중 어디의 것인지 가려 적는다.
- brief.md에 쿠라오카전(2024.6)을 적어 "세 번째 한일전"이 다시 쓰이지 않게 한다.

## 남은 확인
- 게시 직전에 장윤성의 다음 경기 발표를 다시 검색한다.
- mp4의 음성과 프레임은 따로 확인해야 한다.

## 검색 출처
- https://news.jkn.co.kr/post/1181199
- https://news.jkn.co.kr/post/1181110
- https://www.jemin.com/news/articleView.html?idxno=853349
- https://mmma.co.kr/event/zfn-05
- https://sports.news.nate.com/view/20241214n19761
- https://www.rank5.kr/news/articleView.html?idxno=12941
- https://www.mksports.co.kr/news/sports/11306339
- https://www.tapology.com/fightcenter/bouts/890168-z-fight-night-yoon-sung-jang-vs-hisamitsu-kuraoka
- https://combat-edge.com/fight/yoon-sung-jang-hisamitsu-kuraoka-5997/
- https://www.tapology.com/fightcenter/bouts/1031711-road-to-ufc-yoon-sung-jang-vs-kitt-the-killer-campbell


## 재검수 반영 (2027-01-01, 게시 세션)
- 필수 수정 2건(scenes[1].say, scenes[3].art label) 대체 문구 그대로 반영
- 판정: 필수 수정 반영 → passed
