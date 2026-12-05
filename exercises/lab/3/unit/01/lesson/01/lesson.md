---
id: lab3-u01-l01
title: 시작하기
render: markdown
---

# 시작하기

## 목표와 전체 지도

핵심 실습 전에 [블로그 초안 준비](__SITE__/exercises/lab/3/unit/1/lesson/9/page/1)에서 이번 유닛의 글 파일을 엽니다.

이번 Unit 1로 Lab 3 「보안 알림 대응」을 시작합니다. Lab 2에서는 로그를 읽어 **위험한 대상을 찾아 점수와 등급을 매겼습니다.** Lab 3은 그 **알림이 난 뒤에 하는 일**을 다룹니다. 계정을 잠그고, **티켓**(ticket, 티켓: 처리할 일 한 건을 적어 두고 누가 맡았는지와 처리됐는지를 추적하는 기록)을 만들고, 담당자에게 알리는 일을 정해 둔 절차대로 프로그램이 실행하게 만듭니다. 회사는 이번에도 **A사**입니다.

<h2>오늘의 계획 (약 2시간 40분)</h2>

| 순서 | 시간 | 하는 일 |
|---|---|---|
| 1. 시작 | 15분 | 이 레슨을 읽고 작업 폴더와 데이터 파일을 만든다 |
| 2. 블로그 초안 준비 | 5분 | 「블로그 초안 준비」에서 기록 틀을 만든다 |
| 3. 핵심 실습 | 약 110분 | 실습 1-1 ~ 1-3 |
| 4. 마무리 | 15분 | 실습 1-3 레슨의 「핵심 결과 점검과 코드 저장소 반영」에서 확인하고 깃허브에 올리기 |
| 5. 글쓰기 | 20분 | 「고민하고 공유하기」에서 초안을 다듬고 한 번 더 올리기 |

실습 1-2에서 확인한 근거를 초안에 메모하고, 글쓰기 시간에 같은 파일을 다듬습니다.

<h2>오늘 만들 것 세 가지</h2>

**플레이북**(playbook, 플레이북)은 「이런 알림이 오면 이렇게 대응한다」를 미리 적어 둔 대응 절차서입니다.

| 실습 | 만드는 것 | 하는 일 |
|---|---|---|
| **실습 1-1** | 플레이북 한 건 | 직접 쓰고, 알림 두 건을 프로그램 없이 손으로 처리해 본다 |
| **실습 1-2** | `playbook_runner.py` | 같은 일을 프로그램이 한다. 한 번 실행하면 알림 5건이 처리되고, 승인이 필요한 건은 멈추고, 한 일의 기록이 남는다 |
| **실습 1-3** | `enrichment.py` | 조치하기 전에 「대상이 누구이고 어디에서 접속했는가」를 알림마다 조회해 붙인다 |

**응용 1-1 · 1-2는 여유가 되면 해 보세요.** 핵심 실습 세 개와 결과 점검, 「고민하고 공유하기」를 마친 뒤 응용 레슨을 선택합니다. 응용에서 쓰는 `routing.py` · `safe_runner.py` 는 뒤의 「응용 실습용 처리 함수 준비」에서 만듭니다.

<h2>Lab 3 전체 지도</h2>

알림이 오면 보안 담당자는 알림을 분류하고, 조치하고, 기록을 남기고, 잘못된 조치를 되돌립니다. Lab 3에서는 이 일을 다섯 단계로 나눠 코드로 자동화합니다.

| Unit | 이름 | 하는 일 |
|---|---|---|
| 1 | **플레이북으로 알림 처리하기** | 대응 절차를 플레이북 파일에 적고, 실행기가 알림 5건을 처리하며 감사 기록을 남긴다. 조치 전에 알림에 맥락 정보를 붙인다 |
| 2 | **계정 잠그고 세션 끊기** | 계정 잠금 · 세션(로그인해 있는 상태) 종료를 실행한 뒤 정말 바뀌었는지 다시 확인하고, 조치 전 · 후 상태를 기록한다 |
| 3 | **되돌리고 티켓 남기기** | 오탐으로 확인된 알림의 자동 조치를 되돌리고, 티켓을 만들어 응답 기한을 계산한다 |
| 4 | **승인 게이트와 오탐 되돌리기** | 위험 점수로 조치 요청을 자동 실행 · 승인 필요로 나누고, 오탐 신고가 오면 조치를 되돌린다 |
| 5 | **통합 엔진과 정책 준수 점검** | 지금까지 만든 것을 엔진 하나로 이어 실행하고, 로그로 정책 준수를 확인해 판단을 글에 남긴다 |

감사 기록은 프로그램이 언제 무엇을 했는지 한 건씩 적어 두는 기록입니다.

- 오늘 쓰는 도구는 **파이썬 · VS Code · 터미널 · git** 입니다. 판다스와 Gemini API 는 쓰지 않습니다.
- 핵심 실습은 지금까지 쓴 문법(딕셔너리 · 리스트 · `in` · `not in` · `if` · `for` · `append` · `json`)만 씁니다. 응용 1-1에는 Lab 1 Unit 1에서 쓴 **튜플 리턴과 언패킹**(`return 값1, 값2` 와 `값1, 값2 = 함수(…)`)이 다시 나오고, 응용 1-2에는 **`startswith`** 가 새로 나옵니다.
- 새로 나오는 용어가 많은 날입니다. 처음 나올 때 한 번씩 풀어 쓰니, 문제를 풀 때는 실습 1-1의 1.2 표와 실습 1-2의 2.1 표를 보면서 풉니다.
- 핵심 실습에서 직접 쓰는 코드는 실습마다 두세 줄(실습 1-2 는 ① · ②, 실습 1-3 은 ① · ② · ③)이고, 나머지 줄은 미리 채워 두었습니다.

## Lab 2 결과와 오늘 쓰는 알림

오늘 처리할 알림 5건은 **Lab 2 Unit 4 「위험 점수 매기고 오탐 줄이기」의 실습 4-1**에서 저장한 점수 파일 `unit05_risk_scores.json` 의 내용과 같습니다. 그 파일에는 대상별 점수 기록 5건(대상 · 점수 · 등급 · 이유)이 들어 있습니다.

| Lab 2 점수 파일의 키 | 뜻 | 예 (`dami`) |
|---|---|---|
| `entity` | 점수를 매긴 대상(사용자 이름 또는 IP) | `"dami"` |
| `score` | 탐지된 규칙의 점수를 더한 값 | `60` |
| `grade` | 점수로 정한 등급(`high` · `mid` · `low`) | `"high"` |
| `reasons` | 탐지된 규칙 이름의 리스트 | `["퇴사한 계정"]` |

오늘은 이 기록 한 건마다 두 가지를 더 붙여 `incident_samples.json` 으로 씁니다.

| 더 붙이는 키 | 뜻 | 값 |
|---|---|---|
| `id` | 인시던트 번호 | `INC-001` 같은 번호 |
| `status` | 처리 상태 | 처음에는 모두 `탐지됨` |

**인시던트**(incident, 인시던트)는 알림 가운데 사람이 확인하고 대응해야 하는 일 한 건입니다. 번호를 붙이면 대응이 끝날 때까지 이 번호로 추적합니다(실습 1-1에서 자세히 설명합니다).

- **Lab 2 파일이 없어도 됩니다.** 다음 페이지에 `incident_samples.json` 의 내용을 그대로 적어 두었으니 붙여 넣어 만듭니다. Lab 2 폴더(`anomaly_detection`)의 파일은 오늘 불러 쓰지 않습니다.
- 내 `unit05_risk_scores.json` 과 비교해 보고 싶으면 VS Code 에서 `anomaly_detection/unit05_risk_scores.json` 을 열어 봅니다. 대상 5개와 점수(60 · 45 · 40 · 35 · 30)가 같으면 됩니다.

## 폴더 열고 파일 준비하기

1. **[VS Code]** 프로젝트 폴더 `network-study-notes` 을 열고, 왼쪽 목록에서 그 폴더를 오른쪽 클릭 › **Open in Integrated Terminal** 로 터미널을 엽니다. 터미널 오른쪽 위 이름 칸에 **bash** 가 보이는지 확인합니다. `powershell` 이 보이면 그 옆 `+` 의 **∨** 를 눌러 **Git Bash** 를 고릅니다([Lab 1 Unit 1 시작하기 레슨의 「저장소를 만들고 내려받아 작업 폴더 열기」 페이지](__SITE__/exercises/lab/1/unit/1/lesson/1/page/3)에서 한 방법).
2. **[터미널]** 지금 위치를 확인합니다. <mark>`pwd` 결과가 `…/network-study-notes` 으로 끝나면</mark> 됩니다. 결과가 다르면 `network-study-notes` 폴더에서 터미널을 새로 엽니다.
   ```bash
   pwd
   ```
   - 명령 풀이: `pwd` 지금 있는 폴더의 위치 확인
3. **[터미널]** Lab 3의 작업 폴더 `soar_response` 와 그 안의 설정 폴더 `config` 를 만들고, `soar_response` 폴더로 들어갑니다. Lab 3의 파일은 모두 이 폴더에 둡니다. 폴더 이름의 `soar` 는 Lab 2에서 이름만 본 자동 대응 도구 SOAR(쏘아)에서 따왔고, 실습 1-1에서 자세히 설명합니다.
   ```bash
   mkdir -p soar_response/config
   cd soar_response
   pwd
   ```
   - `mkdir -p` 는 폴더를 만들고(이미 있어도 오류 없음), 마지막 `pwd` 가 `…/network-study-notes/soar_response` 로 끝나면 됩니다. `config` 에는 JSON 설정 파일만 둡니다.

<!-- checklist -->
- [ ] `soar_response/config` 폴더를 만들고 터미널에서 `soar_response` 폴더로 들어갔다
<!-- /checklist -->

4. **파일은 이렇게 만듭니다.** 「`파일이름` 파일을 만들어 붙여 넣습니다」라고 하면:
   1. **[VS Code]** 왼쪽 목록에서 알려 준 폴더를 오른쪽 클릭 › **New File** 을 누르고, 알려 준 **파일 이름을 확장자까지 그대로** 적고 Enter 를 칩니다.
   2. 코드 상자의 복사 버튼으로 내용을 복사해 새 파일에 붙여 넣고, `Ctrl + S` 로 저장합니다.
   - 핵심 실습 전에 [블로그 초안 준비](__SITE__/exercises/lab/3/unit/1/lesson/9/page/1)에서 이번 유닛의 글 파일을 엽니다.
5. **[VS Code]** 오늘 쓸 데이터 파일 다섯 개를 왼쪽 목록에서 `soar_response` 폴더를 오른쪽 클릭 › **New File** 로 하나씩 만들고(`incident_samples.json` · `system_state.json` · `users_info.json` · `source_ips.json` · `trusted_ips.json`), 아래에서 같은 이름의 코드 상자 내용을 그대로 붙여 넣어 저장합니다. 폴더는 이렇게 됩니다. 나머지 파일은 실습 때 만듭니다.
   ```
   soar_response/
     config/
       playbook_registry.json   실습 1-1에서 만듦
     incident_samples.json      지금 만듦
     system_state.json          지금 만듦
     users_info.json            지금 만듦
     source_ips.json            지금 만듦
     trusted_ips.json           지금 만듦
   ```

<h2><code>incident_samples.json</code></h2>

오늘 처리할 알림 5건입니다. 앞 페이지의 점수 기록 5건에 `id` 와 `status` 를 붙였습니다. 실습 1-2의 실행기와 실습 1-3의 보강 프로그램이 이 파일을 읽습니다.

<pre class="copyable"><code>[
  {
    "id": "INC-001",
    "entity": "dami",
    "grade": "high",
    "score": 60,
    "reasons": [
      "퇴사한 계정"
    ],
    "status": "탐지됨"
  },
  {
    "id": "INC-002",
    "entity": "seoyeon",
    "grade": "mid",
    "score": 45,
    "reasons": [
      "평소와 다른 IP",
      "대량 다운로드"
    ],
    "status": "탐지됨"
  },
  {
    "id": "INC-003",
    "entity": "gaeun",
    "grade": "mid",
    "score": 40,
    "reasons": [
      "규칙은 허용인데 서버가 거절",
      "여러 로그 연결"
    ],
    "status": "탐지됨"
  },
  {
    "id": "INC-004",
    "entity": "jiwoo",
    "grade": "mid",
    "score": 35,
    "reasons": [
      "업무 시간 밖 로그인",
      "평소와 다른 IP"
    ],
    "status": "탐지됨"
  },
  {
    "id": "INC-005",
    "entity": "198.51.100.90",
    "grade": "low",
    "score": 30,
    "reasons": [
      "경로 스캔"
    ],
    "status": "탐지됨"
  }
]
</code></pre>

<!-- checklist -->
- [ ] `soar_response/incident_samples.json` 을 만들고 코드 상자 내용을 붙여 넣어 저장했다
<!-- /checklist -->

<h2><code>system_state.json</code></h2>

연습용 시스템(실제 서버와 계정 대신 파일로 흉내 낸 시스템)의 상태입니다. 잠긴 계정(`locked_users`) · 차단한 IP(`blocked_ips`) · 티켓(`tickets`) · 담당자 알림(`notifications`) 네 가지를 적고, 처음에는 모두 비어 있습니다. 실습 1-1에서는 이 파일을 직접 고치고, 실습 1-2에서는 실행기가 결과를 덮어써 저장합니다.

<pre class="copyable"><code>{
  "locked_users": [],
  "blocked_ips": [],
  "tickets": [],
  "notifications": []
}
</code></pre>

<!-- checklist -->
- [ ] `soar_response/system_state.json` 을 만들고 코드 상자 내용을 붙여 넣어 저장했다
<!-- /checklist -->

<h2><code>users_info.json</code></h2>

계정 이름별 재직 여부(`employed`)와 **VIP 계정**(VIP account, 브이아이피 계정: 잠기면 업무에 미치는 영향이 큰 중요한 계정) 여부(`vip`)입니다. `true` 는 「그렇다」, `false` 는 「아니다」입니다. 실제 조직에서는 인사 시스템과 IAM(Identity and Access Management, 아이덴티티 앤 액세스 매니지먼트: 계정과 접근 권한을 관리하는 체계)이 가진 정보이고, 오늘은 파일로 대신합니다. `dami` 는 퇴사자, `gaeun` 은 VIP 계정입니다. 실습 1-3에서 읽습니다.

<pre class="copyable"><code>{
  "dami": {"employed": false, "vip": false},
  "seoyeon": {"employed": true, "vip": false},
  "gaeun": {"employed": true, "vip": true},
  "jiwoo": {"employed": true, "vip": false},
  "junho": {"employed": true, "vip": false},
  "hana": {"employed": true, "vip": false}
}
</code></pre>

<h2><code>source_ips.json</code></h2>

사용자 이름별로 로그인에 쓴 접속 IP(source IP, 소스 아이피: 로그인 요청이 출발한 IP)입니다. 이 파일에 이름이 없는 사용자는 접속 IP 기록이 없는 사용자입니다. 실습 1-3에서 읽습니다.

<pre class="copyable"><code>{
  "seoyeon": "203.0.113.80",
  "jiwoo": "203.0.113.80",
  "gaeun": "198.51.100.77",
  "junho": "192.0.2.41"
}
</code></pre>

<h2><code>trusted_ips.json</code></h2>

**신뢰 IP**(trusted IP, 트러스티드 아이피: 정상 접속의 출처로 미리 확인해 등록한 IP) 목록입니다. 협력사 사무실 IP 한 개가 있고, `seoyeon` 과 `jiwoo` 가 이 IP 에서 접속합니다. 실습 1-3에서 읽습니다.

<pre class="copyable"><code>[
  "203.0.113.80"
]
</code></pre>

<!-- checklist -->
- [ ] `users_info.json` · `source_ips.json` · `trusted_ips.json` 세 파일을 `soar_response` 폴더에 만들고 붙여 넣어 저장했다
<!-- /checklist -->

6. **[터미널]** 파일이 정상인지 확인합니다. <mark>`5 6 4 1` 이 나와야</mark> 합니다. 다르면 붙여 넣은 내용이나 파일 위치(`soar_response` 폴더 안인지)를 다시 확인합니다.
   ```bash
   python - <<'PY'
import json

files = [
    'incident_samples.json',
    'users_info.json',
    'source_ips.json',
    'trusted_ips.json',
]
for name in files:
    with open(name, encoding='utf-8') as file:
        print(name, len(json.load(file)))
PY
   ```
   - 명령 풀이: 네 파일을 차례로 읽어 각각 몇 건인지(알림 5건 · 계정 6명 · 접속 IP 4개 · 신뢰 IP 1개) 한 줄로 출력합니다.

<!-- checklist -->
- [ ] 6번 확인 명령을 실행해 `5 6 4 1` 이 나왔다
<!-- /checklist -->

> 실행은 VS Code 의 ▶ 단추가 아니라 <mark>**터미널**에서</mark> 합니다. 파일을 지금 위치 기준으로 찾기 때문입니다. 각 실습은 **「할 일」을 위에서부터 차례로** 따라 하고, 코드를 채울 때는 코드 안 `#` 설명이 시키는 일을 합니다. 막히면 이 Unit 뒤쪽의 정답을 봅니다.

**확인** — 6번 명령에서 `5 6 4 1` 이 나오고 `pwd` 가 `…/network-study-notes/soar_response` 로 끝나면 성공입니다. 숫자가 다르거나 오류가 나면 다음 쪽 「오류가 나면」 표를 봅니다.

## 오류가 나면

먼저 `pwd` 가 `soar_response` 로 끝나는지, `ls` 로 <mark>파일 이름이 문서와 같은지</mark> 봅니다.

| 오류 | 원인 | 고치는 법 |
|---|---|---|
| `FileNotFoundError` | <mark>파일이 `soar_response` 바로 아래(또는 `config` 안)에 없다</mark> | `ls` 로 위치를 본다. `config/playbook_registry.json` 은 `config` 안에 둔다 |
| `json.decoder.JSONDecodeError` | <mark>JSON 의 쉼표나 대괄호 · 중괄호가 빠졌거나 남았다</mark> | 오류에 적힌 줄 번호의 앞뒤 줄을 본다 |
| `python` 이 없다는 오류 · Microsoft Store 창이 뜸 | 윈도우가 `python` 명령을 찾지 못한다(Python 설치 때 「Add python.exe to PATH」를 켜지 않은 경우 등) | `py --version` 으로 버전이 나오면 `python` 자리에 `py` 를 쓴다. 안 되면 오류 전체를 AI 에게 붙여 넣어 윈도우에서 고치는 법을 묻는다 |

- 오류 전체를 친 명령과 함께 AI 에게 붙여 넣어 묻습니다(`.env` · API 키는 지웁니다). 실행은 되지만 출력이 다르면 해당 실습의 「순서」에서 예상 출력과 내 출력을 대조합니다. 처음 달라진 단계에서 어떤 줄이 다른지 확인하고, 풀리지 않으면 초안에 「모름 — 막힌 곳: …」 이라고 쓰고 넘어갑니다.

**확인** — 표대로 고친 뒤 앞 쪽 6번 명령을 다시 쳐서 `5 6 4 1` 이 나오면 성공입니다. 그래도 같은 오류가 나면 오류 마지막 줄과 친 명령을 AI 에게 붙여 넣어 묻습니다.
