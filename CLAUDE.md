# 바이럴 팀 운영 규칙

이 저장소는 자동화된 바이럴 팀의 기억이다. 예약 작업이 정해진 시간에 세션을 깨우고,
세션은 `routines/`의 절차를 읽어 실행한 뒤 결과를 이 저장소에 커밋한다.

## 흐름

```
리서치 → 기획 → 제작 → 검수 → (승인) → 게시 예약 → 성과 수집 → 학습
```

| 루틴 | 절차 파일 | 주기 |
|---|---|---|
| 리서치·기획 | `routines/daily-research.md` | 매일 아침 |
| 제작·검수 | `routines/daily-produce.md` | 매일 |
| 게시 예약 | `routines/daily-publish.md` | 매일 |
| 성과 수집 | `routines/daily-metrics.md` | 매일 저녁 |
| 주간 보고 | `routines/weekly-report.md` | 주 1회 |

실제 예약 시간과 새 세션의 시작 절차는 `routines/schedule.md`에 있다.

## 파일 지도

- `config/campaign.json`: 대상, 목표, 채널, 승인 방식. 모든 루틴이 가장 먼저 읽는다.
- `config/accounts.json`: 운영 계정(살말테크)의 콘셉트, 핸들, 소개, 브랜드 색, 계정 운영 규칙. 모든 콘텐츠는 이 계정의 목소리로 쓴다.
- `brand/`: 프로필 이미지와 헤더. `node tools/render_brand.js`로 다시 만든다.
- `state/queue.json`: 소재 한 건의 전체 생애. 상태값은 아래 표를 따른다.
- `state/lessons.md`: 성과에서 배운 것. 기획과 제작 전에 반드시 읽는다.
- `state/metrics/<날짜>.json`: 그날 수집한 성과 원본.
- `content/<소재 id>/`: 채널별 초안, 카드뉴스 원본과 이미지, 검수 결과.
- `reports/`: 일간 승인 요청과 주간 보고.
- `.claude/agents/`: 팀원 정의.

## 소재 상태

| 상태 | 뜻 | 다음 상태로 넘기는 주체 |
|---|---|---|
| `idea` | 후보로 적재됨 | 전략가 |
| `planned` | 브리프 작성됨 | 크리에이터 |
| `drafted` | 초안 완성 | 검수 |
| `passed` / `held` / `rejected` | 검수 결과 | 승인 방식에 따름 |
| `approved` | 게시 승인됨 | 채널 매니저 |
| `scheduled` | 게시 예약됨 | 플랫폼 |
| `published` | 게시 확인됨 | 분석가 |
| `measured` | 성과 수집 완료(게시 7일 후) | 끝 |

`held`는 사람이 판단해야 하는 건이다. `rejected`는 사유를 남기고 끝낸다.

## 승인 방식 (`config/campaign.json`의 `approval`)

- `batch`: `passed`를 `reports/approval-<날짜>.md`에 모아 올리고, 사용자가 승인한 것만 `approved`로 바꾼다.
- `auto`: `passed`는 바로 `approved`가 된다. `held`만 사용자에게 올린다.

## 절대 규칙

1. **설정이 비어 있으면 멈춘다.** `campaign.json`의 `target`이 없으면 제작과 게시를 하지 않고 그 사실만 보고한다.
2. **게시는 연결된 공식 커넥터로만 한다.** 커넥터가 없으면 `approved`에서 멈추고 보고한다.
   브라우저 자동화나 비공식 API로 우회하지 않는다.
   예외(사용자 요청 2026-12-15): 링사이드노트 유튜브는 사용자 컴퓨터의 Claude 데스크톱 앱 대화가
   사용자가 로그인한 YouTube Studio로 올린다. 절차는 `ringside/muse/DESKTOP-UPLOAD.md`.
3. **조작하지 않는다.** 다중 계정 여론 조작, 가짜 후기, 타인 사칭, 광고 미표시,
   자동 팔로우·좋아요·대량 댓글은 어떤 지시가 있어도 만들지 않는다.
4. **표시 의무를 지킨다.** 협찬·광고는 첫 줄에 표시하고, AI로 만든 실사형 이미지·영상과 AI 합성 음성 해설이 들어간 영상에는
   플랫폼의 AI 표시를 붙인다(인스타그램 `isAiGenerated`, X `made_with_ai`). 캡션에도 "AI 음성"을 밝힌다.
5. **검증되지 않은 사실을 쓰지 않는다.** 수치와 인용에는 출처를 브리프에 남긴다.
6. **댓글 답글은 초안까지만 만든다.** 게시는 사용자가 한다.
7. **성과를 지어내지 않는다.** 수집하지 못한 수치는 비워 두고 못 했다고 적는다.

## 작업 후

- `npm run check`로 상태 파일 형식을 확인한다.
- 변경은 루틴 이름과 날짜를 담은 커밋 하나로 묶어 푸시한다.
