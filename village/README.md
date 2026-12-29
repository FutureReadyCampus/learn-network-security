# 네트워크 마을

Network Foundations의 15개 단원을 미션 20개씩 체험하는 독립 실행형 교재입니다. 이 디렉터리와 같은 저장소의 교재 원본만 사용합니다. 학생 계정, 공식 진도, 성적 서버와 연결하지 않습니다. 정답과 힌트가 빌드에 포함되므로 공식 평가용으로 사용하지 마세요.

## 로컬 실행

저장소 루트에서 Node.js 22 이상과 Python 3.11 이상으로 실행합니다.

```sh
cd village
python3 -m venv .venv
source .venv/bin/activate
python3 -m pip install -r ../requirements.txt
npm ci
npm test
npm run build
npm run preview
```

- [단원별 미리보기](http://127.0.0.1:5276/review/)와 [시연 영상](http://127.0.0.1:5276/review/storybook.mp4)
- [첫 이야기부터 시작](http://127.0.0.1:5276/#play/1/1) · 앞 미션을 마치면 다음 미션이 열립니다.
- [망 경계 옮기기](http://127.0.0.1:5276/#test/5/9/puzzle) · 검토 주소는 `#test/단원/미션`입니다. 끝에 `/puzzle`을 붙이면 조작 화면으로 이동합니다.
- [검토 목록](http://127.0.0.1:5276/#reviews) · 의견과 체험 기록은 현재 주소의 브라우저에만 남습니다. 일반 플레이와 검토 완료 기록은 별도로 관리합니다. 검토 의견은 JSON으로 내려받을 수 있습니다.

개발할 때는 미리보기 서버를 종료하고 `npm run dev`를 실행하세요. 같은 디렉터리에서 Chrome을 설치한 뒤 `node scripts/test-village.mjs --browser`로 순서대로 풀어 볼 수 있습니다. 기존 교재를 수정했으면 서버를 다시 시작하세요.

## 편집 위치

- [미션과 이야기](src/network/labs/village/)의 `u01.txt`부터 `u15.txt`까지는 각 줄이 미션입니다. 열은 그림 파일명, 제목, 과제, 조작 유형, 정답, 해설, 힌트, 장면, 네 단계 자막, 실행 버튼 순입니다. 같은 번호의 `s01.txt`부터 `s15.txt`까지는 이야기와 원리 설명입니다. 열은 세로줄로 구분합니다. 파일과 행 번호가 미션 ID를 결정하므로 순서를 유지하세요.
- 같은 폴더의 `actor.ts`는 솜꼬리토끼와 친구들, `scenery.ts`는 마을, `storyWorld.ts`는 장면 연출, `Bench.tsx`와 각 조작 화면은 퍼즐, `rules.mjs`는 채점을 담당합니다.
- `scripts/village.mjs`는 교재에서 단원과 페이지를 찾아 연결합니다. 빌드 준비 단계에서 상위 교재의 `scripts/build_course.py`를 실행하고 필요한 SVG만 복사합니다. 생성된 course.json과 그림 사본은 커밋하지 않습니다.
- 보충 실험에는 [NetSim](src/network/vendor/UPSTREAM.json)의 [MIT 라이선스](src/network/vendor/LICENSE)가 적용됩니다.
- 향후 Learn 연동 시 학생별 저장과 서버 채점은 별도로 구현해야 합니다. 브라우저 저장값을 공식 이수 기록으로 인정하지 않습니다.
