# 데굴데굴 고슴도치 (Rolling Hedgehogs)

고슴도치 10마리가 붙은 조각(U자 5칸 × 2층)을 상하좌우로 굴려 위쪽 낮은 울타리를 넘기는 퍼즐 웹게임입니다. 5단계 50문제이며 한국어와 영어를 지원합니다. 굴리는 규칙은 보드게임 Hedgehog Escape(Popular Playthings)를 참고했고, 이름·그림·소리·문제는 새로 만들었습니다. 원작과 관계없는 비공식 게임입니다.

- 플레이: https://jwgung.github.io/rolling-hedgehogs/
- 굴리기: 조각 밀기, 화살표 누르기, 방향키
- 시점 변경: 탑뷰(기본)와 쿼터뷰
- 되돌리기: 버튼 또는 Ctrl+Z
- 앱 설치와 오프라인 실행(PWA) 지원

| 파일 | 내용 |
|---|---|
| `engine.js` | 규칙과 최단 풀이 탐색 |
| `puzzles.js` | 문제 50개 |
| `draw.js` | 캔버스 그리기 |
| `hogs.webp`, `mom.webp` | 고슴도치 그림(3D 모델 렌더링) |
| `game.js` | 진행, 입력, 저장, 소리 |
| `manifest.webmanifest`, `sw.js`, `icons/` | 앱 설치와 오프라인 실행 |
| `fonts/`, `tools/fonts.py` | 게임에 쓰는 글자만 뽑은 글꼴(OFL) |
| `tools/gen.js`, `easy.js`, `pick.js` | 후보 문제 생성과 1차 선별 |
| `tools/pick50.js`, `feat.js`, `puzzles380.js` | 후보 380개에서 풀이 경로가 겹치지 않는 50개 선별 |
| `tools/hog3d/` | 고슴도치 3D 모델과 렌더러(C), 이미지 묶기 |
| `tools/test-play.js` | 모의 플레이 검사 (npm `jsdom`, `@napi-rs/canvas` 필요) |
| `tools/test-sw.js` | 오프라인 실행 검사 |
