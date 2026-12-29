# Lab 0~3 조작형 그림 검토

[제작 현황과 수업별 검수 기록](https://github.com/FutureReadyCampus/learn-network-security/issues/510)에서 Lesson을 선택합니다. 각 Lesson 폴더에 검토한 화면과 원고 변경 이유를 보관합니다.

교재에서 장치를 연결할 때는 Lesson의 앞부분에 `anatomy` 목록을 적습니다. `page`는 원고에 있는 고유한 Page 제목입니다. `device`는 Learn에서 등록한 장치 이름입니다. `initial`은 필요한 경우에만 0~255의 시작값을 지정합니다. `replaces`에는 같은 내용을 설명하는 기존 그림의 파일명을 적습니다. 그림 원본과 설명을 삭제하지 않습니다.

`after_paragraph`는 0부터 셉니다. Lab 0은 교재 빌더가 만든 문단 목록에서 소제목까지 세고, Lab 1~3은 HTML 문단을 셉니다. 인용문이나 목록 안에 해당 문단이 있으면 블록 전체 뒤에 장치를 놓습니다. -1은 첫 문단 앞입니다.

기존 정적 교재는 원래 그림을 계속 제공합니다. 새 장치는 Learn의 로컬 검토 화면과 Learn 수업 화면에서 확인합니다.

## 로컬 미리보기 다시 열기

`index.json`에는 최초 전수조사 때의 순서와 이슈 번호, 그림 목록, 쪽별 제작·생략 근거를 담았습니다. 예를 들어 `0/2/1`은 Lab 0의 두 번째 Unit 첫 수업입니다. 각 수업 폴더의 `README.md`에는 독립 검수 결과와 수정 이력이 있습니다. 검수 기록을 생성하기 전에는 이슈를 등록했어도 완료로 집계하지 않습니다.

Learn의 해당 Unit 브랜치와 이 교재 브랜치를 준비합니다. Learn 저장소 루트에서 아래 명령을 실행합니다. `SOURCE`에는 현재 교재 저장소의 실제 경로를 지정합니다.

```sh
SOURCE=../learn-network-security
uv run --no-project --with-requirements "$SOURCE/requirements.txt" python scripts/preview_network_anatomy.py --source-root "$SOURCE"
cd web
npm ci
CT_WEB_PORT=18748 npm run dev
```

[검토 화면 열기](http://127.0.0.1:18748/review.html#0/1/1/1)에서 장치 체험, 교재 본문, 원본을 선택합니다. 원본은 Learn의 현재 동기화본입니다. 이 서버는 이 컴퓨터에서만 볼 수 있습니다. 수업 이슈와 제작 계획, 검수 기록은 검토 화면에서만 사용합니다.
