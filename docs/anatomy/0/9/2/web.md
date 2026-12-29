# 학교 소식에서 과학실로 이동하기

[4쪽 실험 열기](http://127.0.0.1:18748/review.html#0/9/2/4) · [수업 이슈](https://github.com/FutureReadyCampus/learn-network-security/issues/544)

첫 문서로 ‘학교 소식’을, 따라갈 링크로 ‘둘째 링크’를 고르세요. 서버의 문서 목록에서 `/lab.html`을 찾으면 다음에 열릴 문서의 제목을 예상할 수 있어요.

| 첫 문서를 연 화면 | 조작할 버튼을 명시한 화면 |
|---|---|
| ![예시 문서의 밑줄이 실제 누를 수 있는 링크처럼 보이는 기존 안내](old-msg-2.png) | ![선택한 링크의 경로와 링크 따라가기 버튼을 알려 주는 수정 화면](390-msg-5.png) |

## 두 번째 요청은 언제 일어날까요?

![과학실 서랍이 열리고 노란 요청 봉투가 서버에 도착한 모습. 브라우저에는 학교 소식이 남아 있다.](1280-6.png)

‘링크 따라가기’를 누르면 브라우저가 두 번째 요청을 보냅니다. 응답을 받은 뒤 ‘다음 문서 열기’를 눌러 왼쪽 모니터의 제목이 언제 바뀌는지 살펴보세요.

| 요청을 보낼 때 | 응답을 받았을 때 | HTML을 읽어 화면을 그렸을 때 |
|---|---|---|
| ![과학실 문서 요청](390-msg-6.png) | ![성공 응답과 과학실 HTML](390-msg-7.png) | ![브라우저에 표시된 과학실 문서와 예상 결과](390-msg-8.png) |

![새 HTML을 읽은 뒤 왼쪽 모니터에 과학실 제목이 보인다.](1280-8.png)

이 실험은 캐시를 사용하지 않고 하나의 HTML 문서씩 주고받는 상황을 단계별로 보여 줍니다. 실제 브라우저에서는 문서를 받는 동안에도 화면을 그리기 시작할 수 있습니다.

## 검증 기록

별도의 로컬 HTTP 서버에 예시 문서 세 개를 두고 Chromium에서 각 문서의 두 링크를 따로 눌렀습니다. 여섯 경로에서 첫 문서와 두 번째 문서를 순서대로 요청했고, 두 응답 모두 `200 OK`였습니다. 서버의 요청 기록과 브라우저가 표시한 문서 제목을 장치와 대조했습니다.

## 역사 설명에 참고한 자료

- 웹을 연구 자료 공유와 연결해 설명한 2쪽은 [CERN의 웹 역사](https://home.cern/science/computing/the-birth-of-the-web/short-history-web)를 참고했습니다. 6쪽의 수상 사유는 [ACM의 튜링상 발표문](https://awards.acm.org/binaries/content/assets/press-releases/2017/april/turing-award-2016.pdf)에서 확인했습니다.
- 7쪽에서 다루는 두 사람의 공헌은 인터넷 명예의 전당의 [팀 버너스리](https://www.internethalloffame.org/inductee/tim-berners-lee/)와 [전길남](https://www.internethalloffame.org/inductee/kilnam-chon/) 소개를 대조했습니다.
- 8쪽의 [ETRI 기록](https://www.etri.re.kr/webzine/20220617/sub01.html)은 1982년 서울대와 연구소 사이의 전용선 연결을 설명합니다. [전길남 교수 인터뷰](https://www.ohmynews.com/NWS_Web/View/at_pg.aspx?CNTN_CD=A0000246890)는 연구망을 다른 망과 연결하는 맥락에서 소프트웨어 라우터를 설명합니다. 당시 장비 배치를 그대로 재현한 그림으로 오해하지 않도록 두 설명을 구분했습니다.
