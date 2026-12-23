# 펜토미노 달력

월·일·요일 세 칸만 남기고 펜토미노 조각 10개로 달력 보드를 모두 덮는 퍼즐 웹게임입니다. 기본 목표는 오늘 날짜이며, 날짜 양옆의 화살표로 하루씩 이동하거나 다른 날짜 버튼으로 올해의 다른 날짜 문제를 무작위로 풀 수 있습니다.

- 플레이: https://jwgung.github.io/plate-calendar/
- 회전: 조각 클릭(탭)
- 뒤집기: 조각을 스와이프한 방향으로 반전 (마우스와 터치 공통)
- 빼기·넣기: 오른쪽 클릭, 휴대폰은 보드 밖으로 끌기
- 배치: 드래그 앤 드롭
- 언어: 브라우저 언어에 따라 한국어 또는 영어로 표시, 화면 위쪽 버튼으로 전환
- 앱 설치: PWA. Chrome·Edge는 앱 설치 버튼, iOS Safari는 공유 > 홈 화면에 추가
- 오프라인 실행: 첫 접속 때 서비스 워커가 게임 파일을 저장

게임 코드는 `index.html` 한 파일에 있습니다. 파일을 수정한 뒤 `python3 tools/build.py`를 실행하면 `sw.js`의 버전이 갱신됩니다. 문구에 새 글자를 추가한 경우에는 원본 글꼴 폴더를 인자로 주어 글꼴 부분 집합도 다시 만듭니다. 글꼴 라이선스는 `fonts/LICENSE.txt`에 있습니다.

## Pentomino Calendar

A web puzzle: cover the calendar board with 10 pentomino pieces and leave only today's month, day and weekday uncovered. The arrows move one day at a time, and the New date button picks another date of the year at random.

- Play: https://jwgung.github.io/plate-calendar/
- Rotate: click or tap a piece
- Flip: swipe a piece in the direction to flip, with mouse or touch
- Remove or put back: right-click a piece; on phones, drag it off the board
- Place: drag and drop
- Install: PWA, works offline after the first visit

The page follows the browser language (Korean or English), with a switch at the top. The game code is in `index.html`; run `python3 tools/build.py` after a change to update the version in `sw.js`.
