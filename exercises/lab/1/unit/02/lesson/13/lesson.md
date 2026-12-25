---
id: lab1-u02-l13
title: 고민하고 공유하기
render: markdown
---

# 고민하고 공유하기

## 고민하고 공유하기

`_posts`에서 실습 전에 만든 Lab 1 Unit 2 초안을 엽니다. 아직 글이 없으면 [블로그 초안 준비](__SITE__/exercises/lab/1/unit/2/lesson/1/page/2)에서 시작합니다.

1. 승인된 요청과 반려된 요청에서 어떤 값이 달랐나요?
2. 권한을 부여하기 전에 승인을 확인하는 이유는 무엇인가요?

직접 확인한 근거가 있는 질문 하나를 제목에 씁니다. 처음 읽는 사람도 상황을 알 수 있게 어떤 요청이나 기록을 왜 살펴봤는지 설명하세요.

**AI와 함께 고민한 뒤 초안을 씁니다**

1. 먼저 대화 프롬프트를 붙여 넣고, 실제로 한 일과 확인한 결과를 한 번에 하나씩 답합니다. AI에게 아직 글을 쓰게 하지 말고, 고른 방법과 이유를 먼저 정리합니다.

<!-- include: portfolio-prompts/think-together.txt -->

2. 정리가 끝나면 초안 프롬프트를 보냅니다. 대화에서 확인된 내용으로만 글을 만들게 하고, 사실이 맞는지 확인해 내 말로 고칩니다.

<!-- include: portfolio-prompts/draft-from-discussion.txt -->


## 같은 글에서 판단과 근거 연결하기

초안에서 다음 세 항목을 찾습니다.

<pre class="copyable"><code>&#35;# 문제
&#35;# 선택과 이유
&#35;# 검증 결과
</code></pre>

교재가 정한 조건은 ‘실습에서는 …로 정했다’고 밝힙니다. 내가 선택한 입력이나 비교 방법이 있다면 왜 그렇게 확인했는지 씁니다. 마지막으로 모아 둔 출력에서 한두 줄을 골라 그 값이 무엇을 보여 주는지 설명하세요. 예상과 달랐다면 마지막으로 확인한 값과 다음에 볼 곳까지 쓰면 됩니다.

<h2>근거를 찾는 힌트</h2>

실습 2-2의 마지막 출력에서 2번 요청과 승인된 요청 하나를 골라 `status` 값(`approved` 또는 `rejected`)을 비교하세요. 이미 처리한 요청을 다시 검토했을 때 어떤 메시지가 나왔고, 처음 결정은 유지됐나요?

## 코드에서 근거 찾기

`req_review.py`를 읽고 판단했다면 아래 링크를 본문에 붙일 수 있습니다. 다른 파일을 읽었다면 경로와 링크 설명을 함께 고치세요. 실행 결과만으로 설명할 수 있으면 그 출력을 인용합니다.

<pre class="copyable"><code>[req_review.py에서 확인한 처리 과정]({{ "/access_control/req_review.py" | relative_url }})</code></pre>

## 처음 읽는 사람의 눈으로 점검하기

제목을 읽고 궁금해진 점에 마지막 문단이 답하는지 확인합니다. AI 도움을 받았다면 직접 검증한 부분을 밝혀 둡니다.

## 공개 전 확인하고 올리기

글과 코드에서 비밀키, 개인정보, 실제 서비스 로그를 확인합니다. 초안의 `published: false` 줄을 지우고 저장하세요. 이미 공개한 글의 파일명과 날짜는 유지합니다.

저장소 루트(`network-study-notes`)에서 다음 명령을 차례로 실행합니다. `pwd`가 `access_control`로 끝나면 먼저 `cd ..`로 올라갑니다. 점검 오류가 나오면 고친 뒤 다시 실행하세요. 커밋하기 전에 목록에서 글과 공개할 실습 코드만 포함됐는지 확인합니다.

```bash
python check_publish.py
git status --short
git add _posts/ access_control/
git diff --cached --stat
git commit -m "Publish Lab 1 Unit 2 practice post"
git push
```

GitHub Pages의 **전체 글**에서 제목을 누르고 본문과 코드 링크를 열어 봅니다. 글이 보이지 않으면 [첫 화면 점검 안내](__SITE__/exercises/lab/1/unit/1/lesson/1/page/9)를 확인하세요.

<!-- checklist -->
- [ ] 독자가 제목에서 질문을, 본문에서 직접 확인한 근거를 찾을 수 있다
- [ ] 공개한 글을 열어 본문과 근거를 확인했다
<!-- /checklist -->
