# 검수: rs-zfn05-35 (미셸 페레이라, UFC 보너스 7번의 쇼맨, 선수별 그래픽)

판정: **passed** (2026-12-15 첫 검수)

대조한 파일: reel.json(장면 8개의 title/kicker/body/say/big/vs/art), brief.md, youtube.md, instagram.md, x.md. 사실은 rs-zfn05-23 review.md·reel.json(수정 반영 후 통과)과 rs-zfn05-15·16과 대조했다. 그래픽은 tools/render_reel.js의 artSvg()로 확인했다. 검수자가 WebSearch로 이의 제기 결과를 다시 찾았다. 영상은 아직 렌더되지 않았다.

1. 광고 표시: 비공식 팬 계정이고 협찬이 없다. IG·YT "광고·협찬 아님", X "not sponsored". 통과.
2. 사실: 통과.
   - 2019년 UFC 입성, 16경기 10승 6패(헤럴드경제·네이트), 경기 후 보너스 7번(SI), 미들급 13위·웰터급 14위("최고 순위"), 2026년 6월 UFC 바쿠 샤라 마고메도프 패배, 2026년 7월 방출·약 7년(SI·agentmma): 모두 rs-zfn05-23 통과본과 같은 표현이다.
   - 판정 이의 제기: 장면 5 body "판정 이의 제기 나섰다는 보도(7월)", say "나섰다는 보도가 있었죠", IG·YT "나섰다는 보도(2026.7)"로 rs-zfn05-23에서 정한 문구 그대로다. 시점을 7월 보도로 묶었고 진행 중이나 결과를 단정하지 않는다. 요청자 메모와 브리프 11행대로 2026-12-15 기준 결과 보도가 없고, 검수자 검색(heavy, agentmma 87665, yardbarker, boxingnews, Sherdog)에서도 판정 변경 보도는 나오지 않았다. 공식 결과는 그대로 패배이므로 "패배" 표기가 맞다.
   - X: "7 post-fight bonuses in 16 UFC fights (SI)", "released by the UFC in July after a UFC Baku loss"는 rs-zfn05-16·23 X 통과본과 같다. "disputed" 같은 평가어가 없다. "former ROAD FC champ Hwang In-su"도 맞다.
3. 저작권·초상권: 사진·로고·얼굴 없이 코드 그래픽과 이모지만 쓴다. 통과.
   - big "7": 보너스 7번(SI)과 맞다.
   - art counter "16" / unit "UFC 경기" / label "2019 → 2026": 16경기, 2019년 입성, 2026년 마지막 UFC 경기·방출과 맞다. 출처를 넘지 않는다.
   - art medal "7" / sub "POST-FIGHT BONUS": 메달 모양이지만 아래 글자가 보너스 수임을 밝혀 순위나 메달 수로 읽히지 않는다. 장면 title "경기 후 보너스 7번", kicker "SI 보도"와 같다.
   - art scale "미들급 · 웰터급": 두 체급 순위 장면과 맞다.
4. 조작: 사칭이 없다. 통과.
5. 채널 규정: 해시태그 IG·YT 5개, X 2개. 태그 IG @zfn_official, YT·X @ZFN_official. 링크 IG·YT 2개, X 없음. X는 280자 안이다. 통과.
6. AI 표시: voice가 true다. 세 채널 캡션 모두 AI 음성을 밝혔다. 게시할 때 IG `isAiGenerated`, X `made_with_ai`, YouTube 변경·합성 콘텐츠 표시를 반드시 켤 것.
7. 위험 주제: 방출과 패배를 조롱하지 않는다. 판정 논란은 보도로 한정했고 심판·채점을 비판하지 않는다. "쇼맨"은 칭찬하는 별명이다. 통과.
8. 음성 해설: 장면 8개를 대조했다. 장면 8의 출처 줄은 say에 없어 읽히지 않는다. "이천십구 년", "열여섯 경기 십 승 육 패", "일곱 번", "십삼 위, 십사 위", "유월", "칠월, 약 칠 년"이 화면과 같다.
   - 권고(차단 사유 아님): 장면 6 say "그리고 칠월, 약 칠 년 만에 UFC 방출."은 화면 body에 "(보도: SI·agentmma)"가 있어 받아들인다. rs-zfn05-23처럼 `"그리고 칠월, 약 칠 년 만에 UFC에서 방출됐다는 보도가 나왔어요."`로 쓰면 화면과 강도가 완전히 같아진다.
9. 톤: cinema 서사형 hype 톤이고 존중을 지킨다. 통과.

게시 전 확인: 렌더한 영상의 화면과 음성이 이 reel.json과 같은지 확인한 뒤 올릴 것. 게시 전에 페레이라의 바쿠 패배 이의 제기 결과가 보도되면 장면 5와 캡션 6행(YT 10행), X를 다시 볼 것.
state: ringside/posts.json에 이 건의 항목이 없어 상태를 갱신하지 않았다. 큐에 올릴 때 status를 passed로 둘 것.

검수자는 초안을 직접 고치지 않았다.

## 수정 반영 (2026-12-15)
- 검수자 대체 문구·권고를 그대로 반영함. 판정: passed
