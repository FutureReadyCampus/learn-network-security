# 네트워크 마을 검수

이 저장소의 교재와 SVG를 읽어 브라우저에서 실행할 정적 체험판을 만듭니다. 로그인 없이 열 수 있으며 진행 상태와 검토 의견은 해당 브라우저에만 남습니다. 검토 의견을 공유하려면 전체 검토 화면에서 내려받으세요.

## 로컬 미리보기

저장소 루트에서 Python 3.12 가상환경과 Node.js 22를 사용합니다.

```sh
python -m pip install -r requirements.txt
python scripts/build_pages.py --stage-writing-examples --baseurl /learn-network-security
npm ci --ignore-scripts --prefix village
npm test --prefix village
npm run build --prefix village
python -m http.server 5264 --bind 127.0.0.1 --directory site/dist
```

- [전체 목차](http://127.0.0.1:5264/village/review/)에서 15개 단원의 이야기와 퍼즐을 따로 열 수 있습니다. 아래쪽에는 3D 실습 8개, NetSim 실습 21개, 대안 실습 13개가 있습니다.
- [마을](http://127.0.0.1:5264/village/)에서 순서대로 진행하거나 [첫 이야기](http://127.0.0.1:5264/village/#test/1/1)와 [마지막 퍼즐](http://127.0.0.1:5264/village/#test/15/20/puzzle)을 검토 모드에서 비교하세요.
- [의견 모음](http://127.0.0.1:5264/village/#reviews)에서 검토 내용을 확인하세요.

교재를 다시 빌드하면 출력 폴더가 초기화되므로 마을도 다시 빌드하세요. stage 브랜치의 Pages 빌드는 교재를 만든 뒤 같은 순서로 마을을 검사하고 `site/dist/village/`에 추가합니다. 게시 후 사이트의 `/learn-network-security/village/review/`에서 검토할 수 있습니다.

교재 안에서 실습을 여는 연결 정보는 #496에서 별도로 검토합니다. 이 체험판은 해당 연결 정보 없이도 실행됩니다. NetSim 출처는 [UPSTREAM.json](src/network/vendor/UPSTREAM.json)과 [MIT 라이선스](public/licenses/netsim.txt)에 있습니다.
