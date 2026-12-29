---
id: u2-l07-스위치가-하는-일과-비용
title: '패킷 전달과 라우팅: 다음 방향 정하기'
anatomy:
  - page: 라우터(Router)와 라우팅 테이블(routing table)
    device: route-selector
    after_paragraph: 8
    replaces: [l07-packet-routing-table.svg]
  - page: 메트릭(Metric) · 경로의 비용
    device: metric-meters
    after_paragraph: 1
    replaces: [l07-metric-compare.svg]
source_wiki: https://github.com/physical-spark/course-network/blob/d1b650e39cb0fd01f4b67adb76926172dbd517c9/studio/wiki/oeweo-network/lesson-07.md
wiki_diagram: units/02-internet-basics/lessons/03-스위치가-하는-일과-비용/assets/diagrams/lesson-07.svg
page_metadata:
- terms: []
  inline_questions_after: 2
  questions:
  - id: u2-l07-p01-q01
    kind: choice
    difficulty: easy
    prompt: 서울에서 부산까지 여러 갈림길을 지나듯, 패킷은 보통 목적지까지 어떻게 이동하나요?
    choices:
    - id: a
      text: 여러 중간 장비를 거쳐 다음 구간씩 전달됩니다
      feedback: 맞아요. 각 장비가 다음 구간으로 전달합니다.
    - id: b
      text: 출발한 컴퓨터가 인터넷의 모든 길을 직접 지정합니다
      feedback: 출발 장비가 전체 경로를 모두 정하지는 않습니다.
    - id: c
      text: 목적지 컴퓨터가 패킷을 먼저 가져옵니다
      feedback: 패킷은 출발지에서 중간 장비들을 거쳐 이동합니다.
    - id: d
      text: 중간 장비 없이 항상 한 번에 도착합니다
      feedback: 패킷은 여러 네트워크 구간을 지나갈 수 있습니다.
    - id: e
      text: 도로 안내판이 자동차를 대신 목적지까지 운반합니다
      feedback: 안내판은 갈 방향을 알려 줄 뿐 자동차를 움직이지 않습니다. 패킷은 중간 장비가 다음 구간으로 전달합니다.
    answer: a
  - id: u2-l07-p01-q02
    kind: choice
    difficulty: medium
    prompt: 서울에서 부산까지의 길을 고르는 비유에서 네트워크 패킷에 해당하는 것은 무엇인가요?
    choices:
    - id: a
      text: 도로망
      feedback: 도로망은 네트워크에 비유됩니다.
    - id: b
      text: 갈림길
      feedback: 갈림길은 다음 방향을 정하는 장비에 비유됩니다.
    - id: c
      text: 자동차 한 대
      feedback: 맞아요. 목적지를 향해 이동하는 자동차가 패킷에 해당합니다.
    - id: d
      text: 도로 표지판
      feedback: 표지판은 경로 정보에 비유됩니다.
    - id: e
      text: 운전자
      feedback: 비유의 중심은 이동하는 자동차와 데이터 패킷의 대응입니다.
    answer: c
  - id: u2-l07-p01-q03
    kind: short
    prompt: 네트워크에서 목적지 주소 정보를 담고 중간 장비를 거쳐 이동하는 데이터 단위입니다. 이 개념은 무엇일까요? (영어 단어로 답해주세요)
    answers:
    - packet
    feedback: 정답은 packet입니다.
  animations:
  - file: l07-hop-by-hop.svg
    title: 한 구간씩 이동하는 패킷
    alt: 노트북, 공유기, 라우터1, 라우터2, 라우터3, 웹 서버가 선으로 이어져 있습니다. 주황 패킷이 노트북에서 공유기, 라우터1, 라우터2를 거쳐 웹 서버까지 한 구간씩 이동하며 지나간 선이 주황으로 남습니다. 마지막에 파란 응답이 웹 서버에서 라우터3, 라우터1, 공유기를 거쳐 노트북으로 돌아옵니다.
    caption: 패킷은 출발지에서 목적지까지 한 번에 가지 않고, 장비마다 다음 한 구간을 정하며 이동합니다. 응답은 다른 장비를 거쳐 돌아올 수도 있습니다.
  illustration_after_paragraph: [0, 0]
- terms: []
  inline_questions_after: 2
  questions:
  - id: u2-l07-p02-q01
    kind: choice
    difficulty: easy
    prompt: 교차로에서 목적지를 보고 다음 길을 고르듯, 라우터는 주로 어떤 주소를 확인하나요?
    choices:
    - id: a
      text: 목적지 MAC 주소
      feedback: MAC 주소는 같은 네트워크 안의 L2 전달에서 중요합니다.
    - id: b
      text: 목적지 IP 주소
      feedback: 맞아요. 라우터는 목적지 IP를 보고 네트워크 사이의 방향을 정합니다.
    - id: c
      text: 웹 페이지의 제목
      feedback: 웹 페이지 제목은 라우터가 다른 네트워크 방향을 정할 때 보는 주소가 아닙니다.
    - id: d
      text: 키보드 이름
      feedback: 키보드 이름은 네트워크 경로 선택 기준이 아닙니다.
    - id: e
      text: 화면 해상도
      feedback: 화면 해상도는 라우팅 주소가 아닙니다.
    answer: b
  - id: u2-l07-p02-q02
    kind: choice
    difficulty: medium
    prompt: 같은 LAN의 프린터로 프레임을 전달할 때 L2 스위치는 주로 무엇을 보고 보낼 곳을 찾나요?
    choices:
    - id: b
      text: 목적지 IP 주소만으로 인터넷 전체 경로
      feedback: 목적지 IP로 다른 네트워크 방향을 고르는 역할은 L3 라우팅입니다.
    - id: c
      text: 웹 브라우저에 표시된 페이지 제목
      feedback: 페이지 제목은 같은 LAN에서 프레임을 보낼 연결 지점을 찾는 기준이 아닙니다.
    - id: d
      text: 목적지 IP 주소를 보고 다른 네트워크로 나갈 길을 정합니다
      feedback: 목적지 IP를 보고 네트워크 사이의 경로를 고르는 일은 라우터의 역할입니다.
    - id: a
      text: 목적지 MAC 주소와 학습한 정보
      feedback: 맞아요. L2 스위치는 이를 이용해 프레임을 보낼 쪽을 찾습니다.
    - id: e
      text: 패킷의 출발지 프로그램 이름
      feedback: L2 전달의 기본 기준은 목적지 MAC 주소입니다.
    answer: a
  - id: u2-l07-p02-q03
    kind: short
    prompt: 다른 네트워크로 가는 패킷의 목적지 IP를 보고 다음 방향을 정하는 대표적인 L3 장치입니다. 이 개념은 무엇일까요? (영어 단어로 답해주세요)
    answers:
    - router
    feedback: 정답은 router입니다.
  animations:
  - file: l07-what-to-read.svg
    title: 무엇을 보고 출구를 고를까?
    alt: 노트북이 L2 스위치에 연결되어 있고, 스위치 아래에는 프린터, 오른쪽에는 라우터와 인터넷 너머의 웹 서버가 있습니다. 프린터로 가는 파란 데이터는 L2 스위치가 목적지 MAC을 확인해 아래로 보내고, 웹 서버로 가는 주황 데이터는 라우터가 목적지 IP를 확인해 인터넷 쪽으로 보냅니다. 마지막에 판단 정보, 다음 출구, 계층을 정리한 표가 나타납니다.
    caption: 같은 LAN의 프린터로 갈 때는 L2 스위치가 목적지 MAC을, 다른 네트워크의 서버로 갈 때는 라우터가 목적지 IP를 봅니다. 판단 정보, 다음 출구, 계층을 묶어 기억하세요.
  illustration_after_paragraph: [0]
- terms:
  - 스위치(Switch)
  - 인터페이스(Interface)
  - 포워딩(Forwarding)
  inline_questions_after: 1
  questions:
  - id: u2-l07-p03-q01
    kind: choice
    difficulty: easy
    prompt: 라우터가 패킷의 목적지와 경로 정보를 확인한 뒤 수행하는 포워딩(Forwarding) 동작은 무엇인가요?
    choices:
    - id: a
      text: 장치의 전원을 켜고 끄는 일
      feedback: 이 Lesson에서는 라우터가 경로 정보를 보고 패킷을 다음 연결로 전달하는 과정을 살펴봅니다.
    - id: c
      text: 패킷 내용을 항상 암호화하는 일
      feedback: 암호화는 패킷을 다음 연결로 전달하는 과정과 다른 기능입니다.
    - id: b
      text: 필요한 정보를 확인해 패킷을 다음 연결로 전달하는 일
      feedback: 맞아요. 라우터는 목적지와 경로 정보를 바탕으로 다음 연결로 패킷을 전달합니다.
    - id: d
      text: 모든 네트워크 경로를 한 장비에 저장하는 일
      feedback: 각 라우터는 자신이 가진 경로 정보를 참고해 다음 구간을 정합니다.
    - id: e
      text: 데이터의 크기를 바이트로 바꾸는 일
      feedback: 데이터 크기를 바꾸는 것이 아니라 다음 전달 방향을 정합니다.
    answer: b
  - id: u2-l07-p03-q02
    kind: choice
    difficulty: medium
    prompt: 라우터에 목적지 IP가 10.0.0.7인 패킷이 도착했습니다. 라우터는 다음 방향을 고르기 위해 무엇을 참고하나요?
    choices:
    - id: b
      text: 목적지와 관계없이 가장 가까운 케이블
      feedback: 라우터는 목적지와 경로 정보를 참고합니다.
    - id: c
      text: 패킷의 파일 이름
      feedback: 파일 이름은 일반적인 경로 선택 기준이 아닙니다.
    - id: d
      text: 임의로 고른 출력 인터페이스
      feedback: 라우터는 경로 정보를 바탕으로 출구를 선택합니다.
    - id: a
      text: 라우팅 테이블에서 목적지에 맞는 항목
      feedback: 맞아요. 목적지와 맞는 경로 항목을 찾아 다음 홉이나 인터페이스를 선택합니다.
    - id: e
      text: 출발 컴퓨터의 화면 크기
      feedback: 화면 크기는 네트워크 경로와 관계없습니다.
    answer: a
  - id: u2-l07-p03-q03
    kind: choice
    difficulty: medium
    prompt: 네트워크 케이블이나 무선 연결이 장치와 만나는 접점으로, 데이터를 주고받는 출구를 가리키는 말은 무엇인가요?
    choices:
    - id: b
      text: Protocol(프로토콜)
      feedback: 프로토콜은 통신할 때 따르는 규칙입니다.
    - id: c
      text: Routing table(라우팅 테이블)
      feedback: 라우팅 테이블은 라우터가 목적지에 맞는 경로를 찾을 때 참고합니다.
    - id: d
      text: Port number(포트 번호)
      feedback: 포트 번호는 장치 안에서 통신할 프로그램을 구분합니다.
    - id: e
      text: Subnet mask(서브넷 마스크)
      feedback: 서브넷 마스크는 IP 주소에서 네트워크 부분과 장치 부분을 구분하는 데 사용합니다.
    - id: a
      text: Interface(네트워크 인터페이스)
      feedback: 맞아요. Interface는 장치가 네트워크에 연결되어 데이터를 주고받는 접점입니다.
    answer: a
  animations:
  - file: l07-switching-steps.svg
    title: "라우터의 포워딩: 다음 출구 고르기"
    alt: 1번부터 4번까지 인터페이스가 있는 라우터 안에 라우팅 테이블이 들어 있습니다. 목적지 10.0.0.7 패킷이 1번 인터페이스로 들어오고, 라우터가 목적지 IP를 읽은 뒤 표의 10.0.0.x → 3번 줄이 강조되며, 패킷이 3번 인터페이스로 나가 10.0.0.x 쪽으로 향합니다.
    caption: 라우터의 포워딩은 목적지 정보를 읽고 경로 표를 참고해 다음 인터페이스로 패킷을 내보내는 과정입니다.
  illustration_after_paragraph: [0]
- terms:
  - 패킷(Packet)
  - 라우터(Router)
  - 라우팅 테이블(Routing Table)
  - 자료구조
  inline_questions_after: 1
  animations:
  - file: l07-packet-routing-table.svg
    title: 라우터가 표를 보고 패킷의 길을 고른다
    alt: 자동차 모양의 패킷이 목적지 10.0.0.7을 달고 교차로 모양 라우터에 도착합니다. 옆의 표에서 10.0.0.0 대역 줄이 강조되고, 패킷이 2번 출구 도로로 나갑니다.
    caption: 패킷은 목적지 주소를 들고 라우터에 도착하고, 라우터는 라우팅 테이블의 해당 줄을 찾아 알맞은 출구로 내보냅니다.
  questions:
  - id: u2-l07-p04-q01
    kind: choice
    difficulty: easy
    prompt: 라우터의 라우팅 테이블은 어떤 형태의 정보를 담나요?
    choices:
    - id: a
      text: 사용자 계정의 비밀번호 목록
      feedback: 라우팅 테이블은 네트워크 경로 정보를 담습니다.
    - id: c
      text: 웹 페이지의 색상과 글꼴
      feedback: 웹 디자인 정보는 라우팅 테이블에 들어가지 않습니다.
    - id: d
      text: 모든 패킷의 실제 내용을 영구 보관한 기록
      feedback: 라우팅 테이블은 경로를 결정하는 데 쓰입니다.
    - id: b
      text: 목적지와 다음 전달 방향을 연결한 경로 정보
      feedback: 맞아요. 목적지 범위와 다음 홉 또는 인터페이스 등을 기록합니다.
    - id: e
      text: 연결된 장치의 전원 사용량만 모은 표
      feedback: 전원 사용량 표가 아니라 목적지 경로 정보를 담습니다.
    answer: b
  - id: u2-l07-p04-q02
    kind: choice
    difficulty: medium
    prompt: 목적지 10.0.0.7로 가는 패킷을 처리할 때 라우터가 라우팅 테이블에서 먼저 하는 일은 무엇인가요?
    choices:
    - id: a
      text: 목적지와 맞는 항목을 찾기 전에 숫자부터 비교합니다
      feedback: 목적지에 적용되는 항목을 먼저 찾아야 합니다.
    - id: c
      text: 모든 라우터의 테이블을 합쳐 하나의 인터넷 표를 만듭니다
      feedback: 각 라우터는 자신이 가진 경로 정보를 이용합니다.
    - id: d
      text: IP 주소 대신 HTTP 본문을 항상 확인합니다
      feedback: 일반적인 라우팅은 목적지 IP와 경로 정보를 사용합니다.
    - id: e
      text: 표를 보지 않고 가장 왼쪽 포트로 보냅니다
      feedback: 라우터는 경로 정보를 바탕으로 출구를 정합니다.
    - id: b
      text: 목적지에 맞는 경로 항목을 찾고 다음 홉이나 인터페이스를 확인합니다
      feedback: 맞아요. 목적지 범위에 맞는 경로를 찾아 다음 방향을 결정합니다.
    answer: b
  - id: u2-l07-p04-q03
    kind: short
    prompt: 목적지 주소 범위와 다음 홉 또는 인터페이스 같은 경로 정보를 표 형태로 담아 두는 자료구조입니다. 이 개념은 무엇일까요? (영어 용어 또는 한글로 답해주세요)
    answers:
    - routing table
    - 라우팅 테이블
    - 라우팅테이블
    - 라우팅 표
    feedback: 정답은 routing table(라우팅 테이블)입니다.
  illustration_after_paragraph: [0]
- terms:
  - MAC 주소
  - 포트 번호
  - HTTP
  page_id: layer-forwarding-criteria
  term_exclude: [host, port]
  inline_questions_after: 1
  animations:
  - file: l07-switch-by-layer.svg
    title: 같은 패킷, 계층마다 다른 근거
    alt: 한 개의 패킷 위에 MAC 주소, IP 주소, 포트 번호, HTTP 내용 칸이 차례로 밝아지며, 각각 L2, L3, L4, L7 스위치 이름표와 연결됩니다.
    caption: 하나의 패킷에서 L2는 MAC, L3는 IP, L4는 포트 번호, L7은 HTTP 내용을 읽고 길을 고릅니다.
  questions:
  - id: u2-l07-p05-q01
    kind: choice
    difficulty: easy
    prompt: L2 스위치가 같은 LAN에서 프레임을 전달할 때 주로 보는 주소는 무엇인가요?
    choices:
    - id: b
      text: 목적지 IP 주소만
      feedback: 목적지 IP는 L3 경로 선택에서 중요합니다.
    - id: c
      text: TCP 포트 번호만
      feedback: 포트 번호는 L4 정보입니다.
    - id: a
      text: 목적지 MAC 주소
      feedback: 맞아요. L2 전달에서는 MAC 주소가 중요한 기준입니다.
    - id: d
      text: HTTP URL 경로
      feedback: URL 경로는 응용 계층 정보입니다.
    - id: e
      text: 라우터에서 다음에 사용할 네트워크 연결
      feedback: 인터페이스는 장치가 데이터를 내보내는 연결 지점입니다.
    answer: a
  - id: u2-l07-p05-q02
    kind: choice
    difficulty: medium
    prompt: 어떤 장비가 HTTP 요청의 호스트 이름이나 경로를 보고 서버로 요청을 나눈다면, 주로 어느 계층의 정보를 이용하나요?
    choices:
    - id: a
      text: L2의 MAC 주소
      feedback: MAC 주소는 L2 전달 정보입니다.
    - id: b
      text: L3의 IP 주소
      feedback: IP 주소는 L3 정보입니다.
    - id: c
      text: L4의 포트 번호
      feedback: 포트 번호는 L4 정보입니다.
    - id: d
      text: L7의 응용 계층 정보
      feedback: 맞아요. HTTP 호스트 이름과 경로는 L7에서 다루는 정보입니다.
    - id: e
      text: 전송 계층 아래의 전원 상태
      feedback: 전원 상태는 계층별 전달 기준이 아닙니다.
    answer: d
  - id: u2-l07-p05-q03
    kind: choice
    difficulty: medium
    prompt: Ethernet 프레임을 같은 네트워크 안에서 전달할 때 목적지를 구분하는 주소는 무엇인가요?
    choices:
    - id: b
      text: IP 주소
      feedback: IP 주소는 네트워크 사이에서 목적지를 찾는 데 사용합니다.
    - id: c
      text: 포트 번호
      feedback: 포트 번호는 장치 안에서 통신할 프로그램을 구분합니다.
    - id: a
      text: MAC 주소
      feedback: 맞아요. Ethernet 프레임은 같은 네트워크 안의 목적지 MAC 주소를 사용해 전달합니다.
    - id: d
      text: 호스트 이름
      feedback: 호스트 이름은 사람이 장치나 서비스를 알아보기 쉽게 부르는 이름입니다.
    - id: e
      text: 서브넷 마스크
      feedback: 서브넷 마스크는 IP 주소의 네트워크 부분과 장치 부분을 나누는 데 사용합니다.
    answer: a
  illustration_after_paragraph: [0]
- terms:
  - 메트릭(Metric)
  inline_questions_after: 1
  questions:
  - id: u2-l07-p06-q01
    kind: choice
    difficulty: easy
    prompt: Metric은 경로를 비교할 때 어떤 역할을 하나요?
    choices:
    - id: a
      text: 패킷의 파일 크기를 표시합니다
      feedback: Metric은 패킷 크기가 아니라 경로 비교에 쓰입니다.
    - id: b
      text: 네트워크 장비의 이름을 정합니다
      feedback: 장비 이름과는 다른 개념입니다.
    - id: c
      text: 후보 경로의 비용을 나타내는 비교 값입니다
      feedback: 맞아요. Metric은 경로를 비교하는 기준입니다.
    - id: d
      text: 모든 목적지까지의 시간을 정확히 보장합니다
      feedback: Metric이 실제 지연 시간을 항상 보장하는 것은 아닙니다.
    - id: e
      text: IP 주소를 MAC 주소로 바꾸는 표입니다
      feedback: 주소 대응 표와 Metric은 다른 개념입니다.
    answer: c
  - id: u2-l07-p06-q02
    kind: choice
    difficulty: medium
    prompt: 같은 목적지에 적용되는 두 경로 후보의 Metric이 10과 50일 때, 이 Lesson의 단순한 비용 비교에서는 무엇을 알 수 있나요?
    choices:
    - id: b
      text: Metric 50인 후보가 반드시 더 빠릅니다
      feedback: Metric 숫자만으로 실제 속도를 단정할 수 없습니다.
    - id: c
      text: 서로 다른 목적지의 경로까지 모두 비교해야 합니다
      feedback: 먼저 같은 목적지에 적용되는 후보인지 확인해야 합니다.
    - id: d
      text: 두 경로가 모두 사용할 수 없다는 뜻입니다
      feedback: 두 값만으로 사용 불가를 알 수는 없습니다.
    - id: e
      text: 목적지와 관계없이 모든 경로의 숫자를 한꺼번에 비교합니다
      feedback: 서로 다른 목적지에 적용되는 경로를 무조건 비교하면 안 됩니다.
    - id: a
      text: Metric 10인 후보가 더 낮은 비용입니다
      feedback: 맞아요. 이 비교에서는 10이 50보다 낮은 비용입니다.
    answer: a
  animations:
  - file: l07-metric-compare.svg
    title: 경로를 비교하는 값, Metric
    alt: 라우터에서 목적지 B망으로 가는 위쪽 길과 아래쪽 길이 있고, 각 길에 Metric 10과 Metric 50이 붙습니다. 10 < 50 비교 뒤 위쪽 길이 주황으로 켜지고 패킷이 그 길을 지나갑니다. 마지막에 다른 목적지 C망으로 가는 Metric 5 길이 나타나고, 목적지가 달라 비교하지 않는다는 문구가 붙습니다.
    caption: Metric은 같은 목적지로 가는 후보 경로를 비교하는 값입니다. 이 단순한 예에서는 10이 50보다 낮은 비용이지만, 목적지가 다른 경로의 숫자와는 비교하지 않습니다.
  illustration_after_paragraph: [0]
- terms:
  - route print
  - 네트워크 마스크
  inline_questions_after: 1
  questions:
  - id: u2-l07-p07-q01
    kind: choice
    difficulty: easy
    prompt: Windows에서 현재 컴퓨터의 라우팅 테이블을 확인할 때 사용하는 명령은 무엇인가요?
    choices:
    - id: b
      text: page show
      feedback: 라우팅 테이블을 보는 Windows 명령은 route print입니다.
    - id: c
      text: table open
      feedback: 라우팅 테이블 확인 명령이 아닙니다.
    - id: d
      text: packet start
      feedback: 라우팅 테이블 확인 명령이 아닙니다.
    - id: a
      text: route print
      feedback: 맞아요. route print는 Windows의 경로 정보를 표시합니다.
    - id: e
      text: network paint
      feedback: 라우팅 테이블 확인 명령이 아닙니다.
    answer: a
  - id: u2-l07-p07-q02
    kind: choice
    difficulty: medium
    prompt: route print에서 목적지에 맞는 경로 후보가 여러 개 보입니다. Metric을 비교할 때 지켜야 할 기준은 무엇인가요?
    choices:
    - id: a
      text: 표에 나온 모든 Metric 중 가장 작은 값을 바로 고릅니다
      feedback: 목적지 범위가 다른 행의 Metric을 무조건 비교하면 안 됩니다.
    - id: c
      text: Gateway 열은 무시하고 숫자만 더합니다
      feedback: 목적지 범위와 경로 항목을 먼저 살펴야 합니다.
    - id: d
      text: 컴퓨터를 다시 시작해 숫자를 초기화합니다
      feedback: 표를 읽는 데 재시작은 필요하지 않습니다.
    - id: e
      text: 모든 행의 Metric을 합산합니다
      feedback: 모든 행을 합산하는 것이 아니라 적용 가능한 후보를 비교합니다.
    - id: b
      text: 같은 목적지에 적용되는 후보끼리 비교합니다
      feedback: 맞아요. 먼저 목적지와 맞는 경로를 찾고, 그 후보끼리 Metric을 비교합니다.
    answer: b
  - id: u2-l07-p07-q03
    kind: choice
    difficulty: medium
    prompt: route print 결과에서 Gateway 열이 가리키는 대상은 무엇인가요?
    choices:
    - id: b
      text: 최종 목적지의 네트워크 주소
      feedback: 목적지 주소와 Gateway는 역할이 다릅니다. Gateway는 다음 전달 대상을 가리킵니다.
    - id: c
      text: 패킷을 내보낼 네트워크 인터페이스
      feedback: Interface 열은 이 컴퓨터에서 패킷이 나갈 연결 지점을 나타냅니다.
    - id: d
      text: 경로 후보를 비교하는 Metric 값
      feedback: Metric은 경로 후보를 비교할 때 쓰는 값입니다.
    - id: a
      text: 다음 라우터(다음 홉)
      feedback: 맞아요. Gateway는 패킷을 다음에 넘길 라우터를 가리킵니다.
    - id: e
      text: 목적지 장치의 애플리케이션
      feedback: Gateway는 애플리케이션이 아니라 다음 네트워크 전달 장치를 가리킵니다.
    answer: a
  animations:
  - file: l07-route-print.svg
    title: route print로 표 읽기
    alt: 명령 프롬프트 창에 route print가 입력되고, Network Destination, Netmask, Gateway, Interface, Metric 열과 세 줄의 경로가 나타납니다. 목적지가 0.0.0.0인 두 줄이 강조되고 그 둘의 Metric 35와 291을 비교해 35가 더 낮다고 표시됩니다. 마지막에 목적지가 127.0.0.0인 줄의 331은 비교하지 않는다는 문구가 나옵니다.
    caption: route print 표에서는 먼저 목적지와 맞는 행을 찾고, 같은 목적지 후보끼리 Metric을 비교합니다. 출력값은 컴퓨터마다 다릅니다.
  illustration_after_paragraph: [0]
- terms: []
  inline_questions_after: 2
  questions:
  - id: u2-l07-p08-q01
    kind: choice
    difficulty: easy
    prompt: 패킷이 라우터에 도착한 뒤 라우터가 먼저 확인하는 주소는 무엇인가요?
    choices:
    - id: b
      text: 사용자의 이메일 주소
      feedback: 이메일 주소는 라우팅의 기본 판단 정보가 아닙니다.
    - id: c
      text: 웹 페이지의 제목
      feedback: 일반적인 라우팅은 웹 페이지 제목을 기준으로 하지 않습니다.
    - id: a
      text: 목적지 IP 주소
      feedback: 맞아요. 목적지 IP를 확인해 경로 항목을 찾습니다.
    - id: d
      text: 컴퓨터의 화면 해상도
      feedback: 화면 해상도는 경로 선택과 관계없습니다.
    - id: e
      text: 키보드의 제조사
      feedback: 키보드 제조사는 경로 선택 정보가 아닙니다.
    answer: a
  - id: u2-l07-p08-q02
    kind: choice
    difficulty: medium
    prompt: 다음 전달 과정을 알맞은 순서로 고른 것은 무엇인가요?
    choices:
    - id: a
      text: Metric 선택 → 패킷 생성 → 목적지 확인 → 테이블 삭제
      feedback: 목적지와 경로를 확인한 다음 전달합니다.
    - id: c
      text: 인터페이스 선택 → 목적지 변경 → 출발 컴퓨터 검색
      feedback: 목적지 정보로 경로를 찾고 출력 인터페이스를 고릅니다.
    - id: d
      text: 라우팅 테이블 출력 → 패킷 내용을 삭제 → 전달 중단
      feedback: 테이블은 다음 방향을 찾는 데 사용됩니다.
    - id: e
      text: 모든 네트워크 장비의 표를 합침 → 한 번에 최종 목적지로 이동
      feedback: 각 라우터가 자기 표로 다음 한 구간을 정합니다.
    - id: b
      text: 목적지 IP 확인 → 라우팅 테이블에서 경로 찾기 → 다음 인터페이스로 전달
      feedback: 맞아요. 목적지를 확인하고 경로 정보를 찾아 다음 구간으로 보냅니다.
    answer: b
  animations:
  - file: l07-road-analogy.svg
    title: 도로로 정리하는 라우팅
    alt: 파란 자동차가 도로를 따라 교차로에 다가가고, 자동차에는 패킷, 교차로에는 라우터 꼬리표가 붙습니다. 갈림길 이정표에는 오른쪽 B망 Metric 10, 위쪽 B망 Metric 50이 적혀 있고 라우팅 테이블 꼬리표가 붙습니다. 10 < 50 비교 뒤 자동차가 오른쪽 길로 나가며 포워딩 꼬리표가 붙고, 다음 교차로에 다음 라우터 꼬리표가 나타납니다.
    caption: 자동차는 패킷, 교차로는 라우터, 이정표는 라우팅 테이블, 다음 출구로 전달하는 동작은 포워딩, 후보 경로를 비교하는 숫자는 Metric입니다. 다음 라우터에서도 같은 판단이 이어집니다.
  illustration_after_paragraph: [0]

animations_dir: units/02-internet-basics/lessons/03-스위치가-하는-일과-비용/assets/animations
---
핵심 개념을 주제별로 정리했다.


## 출발지에서 목적지까지
<!-- learn-page-id: packet-definition -->

네트워크(network)에서 데이터는 출발한 컴퓨터에서 목적지 컴퓨터까지 한 번에 이동하지 않습니다. 중간 네트워크 장비들이 연결된 길을 따라 여러 구간을 거칩니다. 서울에서 부산까지 자동차로 간다고 생각해 보세요. 운전자는 고속도로 진입로와 나들목, 도시의 교차로를 차례로 지납니다. 각 지점에서 다음 구간으로 넘어가야 목적지에 가까워집니다.

네트워크에서는 전달할 데이터를 패킷(Packet)이라는 단위로 다룹니다. 패킷에는 목적지 주소 정보가 들어 있고, 중간 장비는 패킷을 받아 다음 구간으로 내보냅니다. 한 장비가 패킷을 보낸 뒤에는 다음 장비가 이어서 판단합니다. 출발지 장비가 인터넷 전체의 모든 길을 한 번에 지정하는 것은 아닙니다.

이 비유에서 도로망은 네트워크, 자동차 한 대는 패킷, 갈림길은 장비가 다음 방향을 고르는 지점입니다. 실제 네트워크에서는 주소와 표를 이용한다는 점이 도로와 다릅니다. 각 장비는 목적지를 향해 다음 구간으로 데이터를 전달합니다.


웹 사이트에 접속하는 실제 예를 생각해 보겠습니다. 내 노트북이 웹 서버(Server)로 요청(request) 데이터를 보내면, 데이터는 집 안의 네트워크 장비와 인터넷의 여러 라우터(Router)를 지나 서버 쪽으로 이동합니다. 응답(response)도 여러 구간을 거쳐 돌아옵니다. 매번 동일한 장비를 통과하는 것은 아니며, 네트워크 상태와 경로에 따라 지나는 장비가 달라질 수 있습니다. 지금은 ‘여러 구간을 한 홉씩 이동한다’는 그림만 먼저 잡으면 됩니다.

### 이 Lesson에서 가져갈 것

- **기억하기 (Recall):** 패킷은 출발지에서 목적지까지 여러 네트워크 구간을 지나간다.
- **적용하기 (Apply):** 한 패킷이 여러 전달 장치를 통과하는 경로를 순서대로 짚는다.
- **찾아보기 (Lookup):** 패킷과 프레임이 구간마다 어떻게 바뀌는지는 캡슐화 Page에서 본다.

## 경로를 선택하는 근거

갈림길에서 방향을 고르려면 근거가 있어야 합니다. 운전자는 목적지 표지판을 읽거나 지도를 보고 우회전할지 직진할지 정합니다. 네트워크(network) 장비도 데이터에서 필요한 정보를 읽고, 연결된 출구 가운데 어디로 내보낼지 고릅니다. 어떤 정보를 읽는지는 장비가 어느 계층에서 동작하는지에 따라 달라집니다.

OSI(Open Systems Interconnection)는 통신 기능을 계층으로 나누어 설명하는 모델입니다. L2(Layer 2)와 L3(Layer 3)은 그 모델의 2번째와 3번째 계층을 뜻합니다. L2 스위치(Switch)는 같은 네트워크 안에서 Ethernet 프레임(Frame)의 목적지 MAC 주소(Media Access Control address)와 연결 정보를 이용해 보낼 곳을 찾습니다. 라우터(Router)는 L3에서 패킷(Packet)의 목적지 IP 주소(Internet Protocol address)와 라우팅 정보를 보고 다른 네트워크로 보낼 방향을 정합니다. 더 높은 계층의 정보를 이용하는 예는 뒤의 「계층마다 달라지는 전달 기준」 페이지에서 살펴봅니다.

그래서 전달 과정을 배울 때마다 “무엇을 보고 다음 출구를 고르는가?”라고 질문하면 장비가 참고하는 정보와 맡은 계층을 비교하기 쉽습니다.

집 안에서 프린터로 보내는 데이터와 인터넷의 웹 서버(Server)로 보내는 데이터는 같은 방식으로 다음 길을 찾지 않습니다. L2 스위치는 같은 LAN(Local Area Network)에서 목적지 MAC 주소를 보고 어느 연결 지점으로 전달할지 찾습니다. 라우터는 다른 네트워크로 나가는 패킷의 목적지 IP를 살핍니다. 즉 장비가 데이터를 전달한다는 큰 목적은 같아도, 판단에 사용하는 주소와 표는 계층마다 다릅니다. 이 차이가 뒤 페이지의 L2·L3 구분으로 이어집니다.

### 이 Lesson에서 가져갈 것

- **기억하기 (Recall):** 전달 장비는 자신이 읽는 정보와 연결 상태를 근거로 출구를 선택한다.
- **적용하기 (Apply):** 목적지 정보가 바뀌면 다음 연결 선택이 달라지는 이유를 설명한다.
- **찾아보기 (Lookup):** L2·L3 장비가 읽는 주소는 전달 기준 Page에서 확인한다.

## 패킷(Packet)을 다음 연결로 전달하기

받은 데이터(프레임(Frame)이나 패킷)를 다음 연결로 내보내는 과정을 포워딩(Forwarding, 전달)이라고 합니다. 인터페이스는 네트워크(network) 케이블이나 무선 연결이 장치와 만나는 접점, 쉽게 말해 데이터를 주고받는 출구입니다. 스위치(Switch)는 같은 네트워크 안에서 프레임을 전달하고, 라우터(Router)는 목적지와 경로 정보를 보고 패킷을 다음 네트워크로 전달합니다. 여기서는 이처럼 데이터를 다음 연결로 보내는 동작을 포워딩이라고 부르겠습니다.

예를 들어 목적지 IP 주소(Internet Protocol address)가 `10.0.0.7`인 패킷이 라우터에 도착했다고 합시다. 라우터는 패킷을 아무 출구로나 보내지 않습니다. 라우팅 테이블(routing table)에서 목적지에 맞는 항목을 찾고, 그 항목에 연결된 다음 홉이나 인터페이스를 선택합니다. 목적지 IP와 라우팅 테이블을 근거로 패킷의 다음 방향을 정하는 것은 L3(Layer 3) 포워딩입니다. IP 주소가 OSI(Open Systems Interconnection)의 L3 네트워크 계층 정보이기 때문입니다.

‘스위치’라는 이름은 장비를, ‘포워딩’은 데이터를 다음 연결로 보내는 동작을 가리킵니다.


한 패킷이 장치에 들어온 순간부터 차례로 보겠습니다. 먼저 패킷은 들어온 인터페이스에 도착합니다. 장치는 자기 역할에 필요한 목적지 정보를 읽습니다. 그 정보에 대응하는 경로 또는 연결 지점을 찾고, 내보낼 인터페이스를 고릅니다. 마지막으로 그 인터페이스로 데이터를 전달합니다. 이 과정을 교차로에서 자동차가 들어오고, 표지판을 읽고, 출구를 골라 나가는 장면으로 그려 보세요.

‘라우팅’과 ‘포워딩’을 구분해 봅시다. 라우팅은 목적지별 경로 정보를 정하고 관리하는 일이고, 포워딩은 도착한 패킷에 그 경로 정보를 적용해 다음 출구를 선택하는 일입니다. 실제 전달에서는 입력 인터페이스로 들어온 패킷의 주소를 읽고, 표에서 방향을 찾아 출력 인터페이스로 내보냅니다.

### 이 Lesson에서 가져갈 것

- **기억하기 (Recall):** 포워딩은 받은 프레임이나 패킷을 다음 연결로 내보내는 동작이다.
- **적용하기 (Apply):** 스위치의 프레임 전달과 라우터의 패킷 전달을 사례에 적용한다.
- **찾아보기 (Lookup):** 각 장비가 확인하는 헤더 필드는 계층별 전달 설명에서 찾아본다.

## 라우터(Router)와 라우팅 테이블(routing table)
<!-- learn-page-id: route-table-definition -->

패킷(Packet)은 목적지로 가는 동안 라우터 같은 L3(Layer 3) 장비를 만납니다. 라우터는 목적지 IP 주소(Internet Protocol address)를 확인하지만 인터넷에 있는 모든 장치의 위치를 하나씩 외우지는 않습니다. 대신 목적지 네트워크(network)와 다음 전달 방향을 연결해 둔 라우팅 테이블을 참고합니다. 라우팅 테이블은 경로를 결정할 때 사용하는 표 형태의 자료구조입니다.

도로 안내판에 ‘부산 방향은 이 고속도로’라고 적혀 있는 것처럼, 라우터의 표에도 목적지 주소 범위와 다음 홉(다음 라우터), 내보낼 인터페이스 같은 정보가 들어갈 수 있습니다. 예를 들어 `10.0.0.7`로 가는 패킷이 오면, 라우터는 그 주소와 맞는 경로 항목을 찾아 다음 방향으로 전달합니다. 다음 라우터에 도착하면 그 장비도 자기 표를 보고 이어서 판단합니다.

출발지 장비가 최종 목적지까지의 모든 이동을 한 번에 정하는 것이 아니라, 각 라우터가 라우팅 테이블을 참고해 다음 한 구간을 정합니다.


라우팅 테이블 항목을 간단히 읽어 보겠습니다. 목적지 주소 범위가 ‘어느 동네로 갈지’를 알려 주고, 게이트웨이 또는 다음 홉은 ‘다음에 어느 라우터에게 맡길지’를 나타내며, 인터페이스는 ‘어느 연결로 내보낼지’를 알려 줍니다. 이때 다음 홉으로 내보내는 연결 지점을 다음 홉 인터페이스(next-hop interface)라고 부릅니다. 실제 표에는 이 밖에도 마스크나 메트릭(Metric) 등 정보가 함께 표시됩니다.

실제 경로표는 목적지 범위를 네트워크 접두사와 마스크로 나타냅니다. Unit 5에서 그 범위를 계산하는 법을 배우므로, 여기서는 `10.0.0.*`처럼 앞의 세 숫자가 같은 주소를 묶어 부르는 설명용 표기를 사용합니다.

목적지 범위 `10.0.0.*`에 적용할 수 있는 두 경로가 있고, 다른 선택 조건은 같다고 가정해 봅시다.

목적지 범위: `10.0.0.*` · 다음 홉: `192.0.2.1` · 인터페이스: `eth0` · Metric: `10`

목적지 범위: `10.0.0.*` · 다음 홉: `192.0.2.2` · 인터페이스: `eth1` · Metric: `50`

목적지 범위: `192.168.1.*` · 다음 홉: 직접 연결 · 인터페이스: `eth2` · Metric: `1`

목적지 `10.0.0.7`은 앞의 두 행에 해당합니다. 같은 목적지 범위에 적용되는 두 경로 중 다른 조건이 같다면, 이 예에서는 Metric이 더 낮은 첫 번째 행을 고릅니다. 서로 다른 목적지 범위인 세 번째 행의 `1`과는 비교하지 않습니다. `*` 표기는 실제 라우팅 테이블의 접두사나 마스크를 대신하는 표준 표기가 아니라, 범위를 읽는 개념을 익히기 위한 약식입니다.

### 이 Lesson에서 가져갈 것

- **기억하기 (Recall):** 라우팅 테이블은 목적지 네트워크와 다음 전달 방향의 대응을 담는다.
- **적용하기 (Apply):** 테이블에 목적지 대역이 있을 때 라우터가 다음 홉을 선택하는 과정을 말한다.
- **찾아보기 (Lookup):** 경로 선택 우선순위와 프리픽스는 라우팅 참조 자료에서 확인한다.

## 계층마다 달라지는 전달 기준
<!-- learn-page-id: layer-forwarding-criteria -->

앞에서 본 OSI(Open Systems Interconnection) 계층 모델에서 L4(Layer 4)는 4번째, L7(Layer 7)은 7번째 계층입니다. 계층 번호는 장비가 어떤 정보를 보고 전달을 결정하는지 기억하게 해 줍니다. L2(Layer 2)에서는 Ethernet 프레임(Frame)의 MAC 주소(Media Access Control address)가 중요한 기준입니다. 같은 사무실 네트워크(network)에서 프린터로 프레임을 보낼 때, L2 스위치(Switch)는 목적지 MAC 주소와 학습한 정보를 이용해 어느 포트 쪽으로 전달할지 판단합니다.

L3(Layer 3)에서는 IP 주소(Internet Protocol address)를 기준으로 네트워크 사이의 방향을 선택합니다. 라우터(Router)가 대표적입니다. L4 정보를 다루는 장비는 TCP(Transmission Control Protocol)나 UDP(User Datagram Protocol)의 포트 번호를 이용해 서비스 흐름을 분배할 수 있습니다. L7 장비는 HTTP(Hypertext Transfer Protocol)의 호스트 이름이나 URL(Uniform Resource Locator) 경로처럼 응용 계층 정보를 읽어 웹 요청(request)을 다른 서버(Server)로 보낼 수 있습니다.

한 패킷(Packet)에 여러 계층의 정보가 들어 있어도 모든 장비가 모든 정보를 살펴보는 것은 아닙니다. 장비가 맡은 기능에 맞는 정보를 사용합니다.


브라우저가 웹 사이트를 요청하는 한 장면에도 여러 계층의 주소가 함께 쓰입니다. 같은 LAN(Local Area Network) 안에서 프레임을 전달할 때는 MAC 주소가 필요하고, 다른 네트워크에 있는 서버를 찾을 때는 IP 주소가 필요합니다. 서버 컴퓨터 안에서 어떤 웹 서비스에 데이터를 전달할지 정할 때는 포트 번호가 쓰일 수 있습니다. L7 장비는 요청의 호스트 이름이나 경로를 읽어 여러 웹 서버 중 어디로 보낼지 결정할 수 있습니다.

L2, L3, L4, L7은 통신 기능을 나눈 계층입니다. 계층마다 어떤 정보를 보고 무엇을 구분하는지가 다릅니다. 웹 요청이 전달되는 동안 서로 다른 장비가 자신이 맡은 계층의 정보를 읽습니다. **복습 질문:** 목적지 MAC을 보는 장비는 몇 계층일까요? 목적지 MAC 주소는 L2, IP 주소는 L3, 포트 번호는 L4, HTTP 정보는 L7에서 확인합니다.

### 이 Lesson에서 가져갈 것

- **기억하기 (Recall):** 전달 기준은 계층에 따라 MAC·IP·포트·응용 정보로 달라진다.
- **적용하기 (Apply):** 스위치와 라우터, 프록시가 각각 어떤 정보를 보고 처리하는지 구분한다.
- **찾아보기 (Lookup):** 각 계층 번호와 PDU 이름은 OSI 표에서 찾아본다.

## 메트릭(Metric) · 경로의 비용

같은 목적지로 이어지는 경로가 둘 이상이면 선택을 위한 비교 기준이 필요합니다. 라우팅에서 경로를 비교할 때 쓰는 값을 메트릭이라고 합니다. 비용이라고 부르지만 실제로 지불하는 돈은 아닙니다. 거리, 링크 속도, 관리자가 정한 우선순위처럼 라우팅 방식이 정한 기준을 숫자로 나타낸 값입니다.

처음 개념을 잡기 위해 낮은 메트릭을 낮은 비용으로 비유해 봅시다. 같은 목적지에 이르는 두 후보 경로의 메트릭이 10과 50이라면, 이 단순한 비교에서는 10인 경로가 더 낮은 비용입니다. 다만 실제 선택은 목적지 주소 범위와 경로 종류 등 다른 조건도 함께 따집니다. 서로 다른 목적지 범위의 행을 놓고 숫자만 비교하면 안 됩니다.

메트릭은 ‘항상 가장 작은 숫자를 고르면 된다’는 규칙이 아니라, 적용 가능한 후보 경로를 비교할 때 쓰는 값입니다. 어떤 기준으로 숫자를 계산하는지는 라우팅 방식에 따라 달라집니다.


지도 앱에서 목적지까지 가는 길을 비교할 때 거리만 볼 수도 있고, 도착 예상 시간이나 통행료를 함께 볼 수도 있습니다. 네트워크(network)의 메트릭도 경로를 비교하기 위한 점수라는 점에서는 비슷하지만, 실제 계산 방식은 라우팅 프로토콜(protocol)이나 운영체제의 규칙에 따라 다릅니다. 그래서 메트릭 숫자만 보고 ‘이 경로가 실제로 더 빠르다’고 단정할 수는 없습니다.

초보 단계에서는 같은 목적지로 향하는 적용 가능한 경로 후보가 있을 때 메트릭이 비교 기준으로 쓰인다는 정도를 잡으면 됩니다. 해당 경로 집합에서 낮은 메트릭이 더 선호되는 구성일 수 있습니다. 경로가 선택되는 전체 규칙을 배울 때는 먼저 목적지 범위가 맞는지, 그다음 어떤 기준으로 비교하는지 순서대로 살펴보세요.

### 이 Lesson에서 가져갈 것

- **기억하기 (Recall):** Metric은 경로 후보를 비교하는 수치 기준이며 돈을 뜻하지 않는다.
- **적용하기 (Apply):** 두 경로의 metric 값과 라우팅 방식의 기준을 보고 선택 결과를 해석한다.
- **찾아보기 (Lookup):** metric 산정 방식은 라우팅 프로토콜별 문서에서 확인한다.

## 라우팅 테이블(routing table) 확인
<!-- learn-page-id: route-print-definition -->

Windows에서 명령 프롬프트를 열고 `route print`를 입력하면 컴퓨터의 라우팅 테이블을 볼 수 있습니다. 표에는 목적지 네트워크(network), 네트워크 마스크(network mask), 게이트웨이, 인터페이스, 메트릭(Metric) 같은 열이 나옵니다. 네트워크 마스크는 뒤에서 자세히 배우므로, 지금은 목적지 범위를 구별하는 정보라고만 생각하면 됩니다.

macOS에서는 `netstat -rn`, Linux에서는 `ip route`로도 경로 정보를 확인할 수 있습니다. 확인은 선택 실습이며, 자기 컴퓨터의 출력값이 예시와 달라도 정상입니다.

화면에 메트릭 숫자가 여러 개 보여도 표의 모든 숫자를 한 줄로 세워 가장 낮은 값을 고르는 것은 아닙니다. 먼저 목적지 주소와 맞는 항목을 찾습니다. 같은 목적지에 적용되는 후보가 여럿이면 메트릭 등의 기준을 비교합니다. 예를 들어 같은 목적지에 적용되는 두 후보의 값이 35와 291이라면, 이 예에서는 35가 더 낮은 메트릭입니다. 서로 다른 네트워크 대상에 붙은 숫자는 직접 비교하지 않습니다.

이 명령은 현재 경로 정보를 읽어 보여 주는 진단 명령입니다. 출력값은 컴퓨터의 네트워크 상태에 따라 달라집니다. **확인 순서:** 목적지 범위 찾기 → 적용 가능한 후보 경로 찾기 → 후보들의 메트릭 비교하기.


명령을 실행한 뒤에는 숫자를 무작정 읽기보다 표의 열 이름부터 확인합니다. `Network Destination`이나 목적지 열은 어느 주소 범위에 적용되는 경로인지 보여 줍니다. `Gateway`는 다음 라우터(Router)를, `Interface`는 컴퓨터의 어느 네트워크 연결을 쓸지 나타냅니다. `메트릭`은 후보 경로를 비교할 때 참고하는 값입니다. 각 열의 이름을 옆에서 짚으며 읽으면 표가 숫자 나열이 아니라 경로 안내표로 보입니다.

출력에 35, 331, 291이 있어도 이 셋을 무조건 서로 비교하지 마세요. 먼저 내가 보내려는 목적지와 맞는 행을 찾아야 합니다. 그중 같은 목적지에 적용되는 후보끼리 비교합니다. 네트워크 마스크를 아직 배우기 전이라면 행마다 목적지 범위가 다를 수 있다는 사실만 기억해도 충분합니다.

### 이 Lesson에서 가져갈 것

- **기억하기 (Recall):** `route print`, `netstat -rn`, `ip route`로 장치의 경로 정보를 살핀다.
- **적용하기 (Apply):** 출력에서 목적지·게이트웨이·인터페이스 열을 골라 한 경로를 설명한다.
- **찾아보기 (Lookup):** 운영체제별 명령 옵션과 열 이름은 해당 도움말에서 찾아본다.

## 패킷(Packet)·라우터(Router)·이정표 정리

도로 비유를 실제 네트워크(network) 용어와 다시 연결해 보겠습니다. 목적지를 향해 이동하는 자동차는 패킷, 교차로는 다음 전달 방향을 정하는 라우터, 갈림길의 이정표는 라우팅 테이블(routing table)입니다. 라우터가 목적지와 표를 참고해 다음 구간으로 패킷을 보내는 과정이 포워딩이고, 경로 후보의 비용을 비교하는 숫자가 메트릭(Metric)입니다.

한 번의 전달을 순서대로 따라가면 이렇습니다. 패킷이 라우터에 도착합니다. 라우터는 목적지 IP 주소(Internet Protocol address)를 확인합니다. 목적지와 맞는 경로 정보를 라우팅 테이블에서 찾습니다. 후보가 여러 개면 해당 경로들의 조건과 메트릭을 비교합니다. 선택한 다음 홉으로 연결된 인터페이스를 통해 패킷을 내보냅니다. 다음 라우터에서도 같은 판단이 이어집니다.


마지막으로 새 사례에 적용해 보세요. 노트북에서 바깥 네트워크의 서버(Server)로 패킷을 보냅니다. 라우터는 목적지 IP를 확인하고, 라우팅 테이블에서 적용 가능한 경로를 찾습니다. 같은 목적지로 가는 후보 경로가 여럿이면 메트릭 등 비교 기준을 확인합니다. 그리고 다음 홉에 연결된 인터페이스로 패킷을 내보냅니다. 다음 라우터도 자신이 가진 표로 다음 구간을 결정합니다.

처음에는 이 흐름을 천천히 말로 읽고, 익숙해진 뒤에는 화살표로 그려 보세요. 패킷이 도착하고, 목적지를 확인하고, 테이블에서 다음 출구를 고른 뒤, 다음 라우터로 넘어가는 순서를 그리면 라우팅 테이블과 메트릭의 역할을 구분할 수 있습니다.

### 이 Lesson에서 가져갈 것

- **기억하기 (Recall):** 도로에 비유하면 패킷은 목적지로 가는 자동차, 라우터는 갈림길, 라우팅 테이블은 이정표에 해당한다.
- **적용하기 (Apply):** 패킷이 라우터에 도착한 뒤 경로와 metric을 참고해 전달되는 흐름을 말한다.
- **찾아보기 (Lookup):** 실제 명령으로 경로를 확인하려면 앞 Page의 OS별 예시를 참조한다.