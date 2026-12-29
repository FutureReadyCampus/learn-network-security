---
id: u1-user-kernel
title: User mode와 Kernel mode
anatomy:
  - page: 하드웨어·소프트웨어와 NIC·드라이버
    device: driver
    after_paragraph: 11
  - page: 애플리케이션·커널과 소켓
    device: socket
    after_paragraph: 10
    replaces: [l04-socket-handset.svg]
source:
  repository: course-network
  lesson_path: studio/wiki/oeweo-network/lesson-04.md
  guide_path: studio/wiki/oeweo-network/newbie/specs/lesson-04.json
concepts:
  - id: concept-basic-04-01
    terms:
      - term: 하드웨어(Hardware)
        plain: CPU, 메모리, 네트워크 카드처럼 눈에 보이고 만질 수 있는 부품입니다.
      - term: 소프트웨어(Software)
        plain: 하드웨어를 움직이는 명령의 묶음입니다. 크게 User mode 애플리케이션과 Kernel mode 소프트웨어로 나뉩니다.
      - term: User mode / Kernel mode
        plain: 프로그램이 실행되는 두 구역입니다. 일반 애플리케이션은 User mode에서, 운영체제의 핵심부는 Kernel mode에서 움직입니다. ‘user’는 사람이 아니라 구역 이름입니다.
      - term: NIC(Network Interface Card)
        plain: 컴퓨터를 네트워크에 연결해 주는 하드웨어로, 흔히 LAN 카드라고 부릅니다.
    anim: null
  - id: concept-basic-04-02
    terms:
      - term: 장치 드라이버(Device driver)
        plain: 특정 하드웨어를 운영체제가 다룰 수 있도록 중간에서 통역해 주는 소프트웨어입니다. 하드웨어를 ‘운전한다(drive)’는 뜻에서 나온 이름입니다.
      - term: 범용 운영체제
        plain: Windows처럼 여러 종류의 컴퓨터와 다양한 장치에서 두루 쓰도록 만든 운영체제입니다.
    tryit:
      - title: 내 컴퓨터의 NIC와 드라이버 찾아보기
        steps:
          - Windows는 시작 버튼을 마우스 오른쪽으로 눌러 ‘장치 관리자’를 열고 ‘네트워크 어댑터’ 항목을 펼칩니다.
          - 목록에서 Wi-Fi 또는 Ethernet(이더넷)이 들어간 이름을 더블클릭하고 ‘드라이버’ 탭을 눌러 공급자와 버전을 확인합니다.
          - Mac은 터미널(Spotlight에서 ‘터미널’ 검색)을 열고 networksetup -listallhardwareports 를 입력합니다. 또는 Option 키를 누른 채 Apple
            메뉴의 ‘시스템 정보’를 열어 ‘네트워크’ 항목을 봅니다.
        expect: 'Windows에서는 제조사 이름이 들어간 네트워크 장치 이름과 드라이버 버전이, Mac에서는 Hardware Port: Wi-Fi 같은 줄이 보이면 성공입니다. 이름과 숫자는
          컴퓨터마다 다릅니다.'
    anim:
      file: assets/l04-nic-driver-stack.svg
      title: NIC 위에 드라이버와 TCP/IP가 쌓이는 모습
      caption: NIC 혼자서는 쓸 수 없고, 드라이버가 끼워지고 그 위에 TCP/IP 소프트웨어가 얹혀야 운영체제 수준의 네트워크가 완성됩니다.
      alt: 맨 아래 NIC 상자 위에 드라이버 블록이 끼워지고, 그 위에 TCP와 IP 블록이 차례로 쌓이는 장면입니다. 마지막에 위에서 내려온 데이터가 NIC를 통해 선으로 나갑니다.
      storyboard: '0~2초: 화면 아래쪽에 NIC 상자만 덩그러니 놓여 있고 위에 회색 물음표가 깜박이며 ‘NIC만으로는 말이 안 통함’ 표시. / 2~5초: 위에서 ‘드라이버’ 블록이
        내려와 NIC 위에 딱 끼워지고, 두 블록 사이에 말풍선 두 개(공통 말 → NIC의 말)가 오가며 통역을 보여 줌. / 5~8초: 드라이버 위로 IP 블록, 그 위로 TCP 블록이 차례로
        쌓이고 왼쪽에 ‘운영체제 수준’ 괄호가 위에서 아래로 그려짐. / 8~10초: 맨 위에서 작은 데이터 상자가 아래로 내려오며 각 블록을 지나 NIC에 닿고 NIC 옆 선으로 신호가 빠져나가며
        ‘전체가 한 세트’ 자막이 뜸.'
      intended_takeaway: NIC는 드라이버라는 통역사가 있어야 움직이고, 그 위에 TCP와 IP를 구현한 커널 소프트웨어가 층층이 쌓여 있다.
  - id: concept-basic-04-03
    terms:
      - term: 인터페이스(Interface)
        plain: 서로 다른 두 쪽이 만나는 정해진 접점입니다. 여기서는 프로그램이 커널에 요청하는 정해진 창구를 뜻합니다.
      - term: 시스템 콜(System call)
        plain: User mode의 프로그램이 커널의 기능을 쓰기 위해 하는 정해진 방식의 요청입니다.
    anim: null
  - id: concept-basic-04-04
    terms:
      - term: 소켓(Socket)
        plain: 프로그램이 네트워크를 쓰기 위해 여는, 파일 모양의 인터페이스입니다. 열고, 쓰고, 읽고, 닫는 식으로 다룹니다.
      - term: 추상화(Abstraction)
        plain: 복잡한 내부 동작은 감추고 쓰기 쉬운 겉모습만 보여 주는 것입니다.
    tryit:
      - title: 지금 열려 있는 네트워크 연결 구경하기
        steps:
          - Chrome 같은 브라우저를 켜고 아무 사이트나 열어 둡니다.
          - Windows는 cmd(명령 프롬프트)를 열어 netstat -ano | findstr ESTABLISHED 를 입력하고 Enter를 누릅니다.
          - Mac은 터미널을 열어 netstat -an | grep ESTABLISHED 를 입력하고 Enter를 누릅니다.
        expect: 줄마다 내 주소와 상대 주소, 그리고 ESTABLISHED라는 글자가 한 줄씩 나오면 성공입니다. 대략 이 한 줄 한 줄이 지금 열려 있는 소켓에 해당합니다. 줄 수와 주소는
          컴퓨터마다 다릅니다.
    anim:
      file: assets/l04-socket-handset.svg
      title: 소켓이라는 수화기로 요청이 커널에 전해지는 모습
      caption: Chrome은 소켓을 열고 글자를 써 넣기만 하고, TCP/IP 포장과 전송은 커널이 맡습니다.
      alt: 위쪽 User mode의 Chrome과 아래쪽 Kernel mode 사이 경계에 수화기 모양 소켓이 생기고, Chrome이 쓴 글자가 소켓을 지나 커널의 TCP/IP를 거쳐 NIC로
        나가는 장면입니다.
      storyboard: '0~2초: 화면을 위아래로 나눠 위는 ‘User mode’ 구역에 Chrome 아이콘, 아래는 ‘Kernel mode’ 구역에 TCP/IP 블록과 NIC가 보이고 가운데
        가로 경계선이 그어져 있음. / 2~5초: 경계선 한가운데에 수화기 모양 ‘소켓’이 켜지듯 나타나고 Chrome에서 선이 이어지며 ‘open’ 글자가 뜸. / 5~8초: Chrome 안의
        ‘안녕’ 글자 상자가 ‘write’ 표시와 함께 소켓을 통과해 아래로 내려가 TCP, IP 블록을 지날 때마다 껍데기가 한 겹씩 입혀짐. / 8~10초: 포장된 상자가 NIC 밖으로 빠져나가고,
        소켓 부분이 깜박이며 ‘소켓 = 앱과 커널 사이의 단순한 창구’ 자막이 나타남.'
      intended_takeaway: 소켓은 앱이 복잡한 TCP/IP 내부를 몰라도 열고, 쓰고, 닫기만 하면 되게 해 주는 커널의 단순한 창구다.
  - id: concept-basic-04-05
    terms:
      - term: OSI 7계층
        plain: 통신 과정을 일곱 개 층으로 나누어 설명하는 개념 모델입니다. 아래부터 물리, 데이터 링크, 네트워크, 전송, 세션, 표현, 응용 계층입니다.
      - term: 구현 위치
        plain: 개념으로 나눈 계층을 실제 컴퓨터의 어느 부분이 맡는지를 가리키는 말입니다.
    anim: null
  - id: concept-basic-04-06
    terms:
      - term: TCP
        plain: L4 전송 계층의 프로토콜로, ‘전송’의 문제를 다룹니다. 자세한 동작은 뒤에서 배웁니다.
      - term: IP
        plain: L3 네트워크 계층의 프로토콜로, 주소를 바탕으로 목적지 쪽으로 보내는 일을 다룹니다.
      - term: TCP/IP 표기
        plain: 슬래시로 묶어 적지만 두 프로토콜은 서로 다른 계층에 있고, 그림에서는 TCP가 위, IP가 아래에 놓입니다.
    anim:
      file: assets/l04-layer-map.svg
      title: OSI 계층이 실제 구성 요소에 자리 잡는 모습
      caption: 개념으로 나눈 계층(L1~L7)을 앱, TCP, IP, 드라이버, NIC라는 실제 위치에 하나씩 놓아 봅니다.
      alt: 왼쪽의 OSI 층 사다리가 오른쪽의 Chrome, TCP, IP, 드라이버, NIC 칸과 선으로 이어지고, User mode와 Kernel mode와 하드웨어 영역이 색으로 구분되는
        장면입니다.
      storyboard: '0~2초: 왼쪽에 L7부터 L1까지 층 라벨이 세로로 쌓인 사다리가 나타나고, 오른쪽에는 Chrome, TCP, IP, 드라이버, NIC가 위에서 아래로 빈 칸으로 놓여
        있음. / 2~5초: L5~L7 묶음이 Chrome 칸으로, L4가 TCP 칸으로, L3가 IP 칸으로 선이 이어지며 각각 색이 켜짐. / 5~8초: L2와 L1에서 선이 나와 드라이버와
        NIC 칸에 걸쳐 이어지고 ‘걸쳐 있음’ 괄호가 표시됨. / 8~10초: 오른쪽 칸 위에 ‘User mode’, ‘Kernel mode’, ‘하드웨어’ 영역 띠가 차례로 칠해지며 ‘개념의
        층 = 실제 위치’ 자막이 뜸.'
      intended_takeaway: OSI 계층은 개념일 뿐이며, 앱은 L5 이상, TCP는 L4, IP는 L3, 데이터 링크·물리는 드라이버와 NIC 쪽에 연결해 이해한다.
  - id: concept-basic-04-07
    terms:
      - term: 펌웨어(Firmware)
        plain: 하드웨어 장치 안에 내장되어 그 장치를 직접 제어하는 작은 소프트웨어입니다.
      - term: 프로세스(Process)
        plain: 실행 중인 프로그램입니다. 소켓을 열고 닫는 주체가 프로세스입니다.
    anim: null
illustrated_concepts:
  - concept-basic-04-02
  - concept-basic-04-04
  - concept-basic-04-06
pages:
  - concepts:
      - concept-basic-04-01
      - concept-basic-04-02
    illustration_after_paragraph:
      - 12
    illustrations:
      - file: assets/l04-daily-hotel-floors.svg
        title: "호텔로 보는 컴퓨터"
        alt: "호텔 건물이 세 층으로 나뉘어 있습니다. 맨 아래 기계 설비 층의 보일러는 가운데 층 직원이 켜야 돌아가고, 맨 위 객실에는 Chrome과 메모장 손님이 머뭅니다. 손님이 설비실로 내려가려다 막혀 직원에게 부탁하고, 마지막에 아래층 출입구가 NIC로 표시되며 바깥 세상과 이어집니다."
        caption: "하드웨어는 기계 설비, 커널은 설비를 다루는 직원, 애플리케이션은 객실 손님입니다. 손님은 설비를 직접 만지지 않고 커널을 거치며, 바깥과 이어지는 출입구가 NIC입니다."
        after_paragraph: 6
    questions:
    - id: u1-04-user-and-kernel-mode-p01-q01
      kind: choice
      difficulty: easy
      prompt: 컴퓨터에서 NIC는 무엇인가요?
      choices:
      - id: d
        text: 인터넷 주소의 한 종류입니다
        feedback: 다시 확인해 보세요. 컴퓨터를 네트워크에 연결해 주는 하드웨어입니다
      - id: a
        text: 컴퓨터를 네트워크에 연결해 주는 하드웨어입니다
        feedback: 맞아요. 컴퓨터를 네트워크에 연결해 주는 하드웨어입니다
      - id: b
        text: 실행 중인 네트워크 프로그램입니다
        feedback: 다시 확인해 보세요. 컴퓨터를 네트워크에 연결해 주는 하드웨어입니다
      - id: e
        text: 화면을 그리는 운영체제 메뉴입니다
        feedback: 다시 확인해 보세요. 컴퓨터를 네트워크에 연결해 주는 하드웨어입니다
      - id: c
        text: 파일을 압축하는 소프트웨어입니다
        feedback: 다시 확인해 보세요. 컴퓨터를 네트워크에 연결해 주는 하드웨어입니다
      answer: a
    - id: u1-04-user-and-kernel-mode-p01-q02
      kind: choice
      difficulty: medium
      prompt: NIC가 운영체제와 협력할 수 있도록 장치별 명령을 다루는 소프트웨어는 무엇인가요?
      choices:
      - id: c
        text: 웹 브라우저입니다
        feedback: 다시 확인해 보세요. 장치 드라이버입니다
      - id: e
        text: 바이트 변환기입니다
        feedback: 다시 확인해 보세요. 장치 드라이버입니다
      - id: a
        text: 장치 드라이버입니다
        feedback: 맞아요. 장치 드라이버입니다
      - id: b
        text: 프로세스 스케줄러만을 뜻합니다
        feedback: 다시 확인해 보세요. 장치 드라이버입니다
      - id: d
        text: OSI 모델입니다
        feedback: 다시 확인해 보세요. 장치 드라이버입니다
      answer: a
    - id: u1-04-user-and-kernel-mode-p01-q03
      kind: short
      prompt: 컴퓨터가 유선 또는 무선 네트워크에 접속할 수 있게 하는 하드웨어 장치입니다. 어떤 장치일까요? (영어 약어 또는 풀어 쓴 영어 이름으로 답해주세요)
      answers:
      - NIC
      - network interface card
      feedback: 정답은 NIC(Network Interface Card)입니다.
  - concepts:
      - concept-basic-04-03
      - concept-basic-04-04
    illustration_after_paragraph:
      - 8
    illustrations:
      - file: assets/l04-nic-driver-stack.svg
        title: 커널에서 네트워크 장치까지
        alt: 맨 아래 NIC 상자 위에 드라이버 블록이 끼워지고, 그 위에 TCP와 IP 블록이 차례로 쌓이는 장면입니다. User mode의 애플리케이션 요청이 Kernel mode를 거쳐
          장치에 닿습니다.
        caption: 애플리케이션의 요청은 커널과 드라이버를 거쳐 네트워크 장치에 도착합니다.
        after_paragraph: 5
      - file: assets/l04-daily-front-desk.svg
        title: "프런트 창구로 부탁하기"
        alt: "왼쪽은 손님이 있는 객실(User mode), 오른쪽은 직원과 수건 선반이 있는 설비 구역(Kernel mode)이고 그 사이 벽에 창구가 하나 나 있습니다. 손님이 잠긴 문으로 직접 들어가려다 막히고, 창구로 '수건 2장' 쪽지를 건네자 직원이 수건을 꺼내 창구로 돌려줍니다. 마지막에 손님은 Chrome, 창구는 시스템 콜, 직원은 커널로 표시됩니다."
        caption: "애플리케이션은 커널 구역에 직접 들어가지 않고, 커널이 정해 둔 창구인 시스템 콜로만 요청합니다. 실제 일은 커널이 처리해 결과를 돌려줍니다."
        after_paragraph: 4
    questions:
    - id: u1-04-user-and-kernel-mode-p02-q01
      kind: choice
      difficulty: easy
      prompt: 일반 애플리케이션은 보통 어느 실행 구역에서 동작하나요?
      choices:
      - id: c
        text: NIC mode입니다
        feedback: 다시 확인해 보세요. User mode입니다
      - id: e
        text: OSI mode입니다
        feedback: 다시 확인해 보세요. User mode입니다
      - id: a
        text: User mode입니다
        feedback: 맞아요. User mode입니다
      - id: b
        text: Kernel mode입니다
        feedback: 다시 확인해 보세요. User mode입니다
      - id: d
        text: Firmware mode입니다
        feedback: 다시 확인해 보세요. User mode입니다
      answer: a
    - id: u1-04-user-and-kernel-mode-p02-q02
      kind: choice
      difficulty: medium
      prompt: 프로그램이 커널 기능을 정해진 방식으로 요청하는 것을 무엇이라고 하나요?
      choices:
      - id: d
        text: 프로토콜 계층화입니다
        feedback: 다시 확인해 보세요. 시스템 콜입니다
      - id: b
        text: 네트워크 주소 변환입니다
        feedback: 다시 확인해 보세요. 시스템 콜입니다
      - id: e
        text: 비트 마스킹입니다
        feedback: 다시 확인해 보세요. 시스템 콜입니다
      - id: a
        text: 시스템 콜입니다
        feedback: 맞아요. 시스템 콜입니다
      - id: c
        text: 드라이버 설치입니다
        feedback: 다시 확인해 보세요. 시스템 콜입니다
      answer: a
  - concepts:
      - concept-basic-04-05
      - concept-basic-04-06
      - concept-basic-04-07
    illustration_after_paragraph:
      - 9
    illustrations:
      - file: assets/l04-nic-driver-stack.svg
        title: TCP/IP 아래의 드라이버와 NIC
        alt: 맨 아래 NIC 상자 위에 드라이버 블록이 끼워지고, 그 위에 TCP와 IP 블록이 차례로 쌓이는 장면입니다. 마지막에 위에서 내려온 데이터가 NIC를 통해 선으로 나갑니다.
        caption: OSI를 실제 구성 요소에 연결한 뒤, 장치 쪽의 드라이버와 NIC를 다시 확인합니다.
        after_paragraph: 18
      - file: assets/l04-daily-elevator-guest.svg
        title: "엘리베이터와 507호 손님"
        alt: "왼쪽에서는 손님이 버튼을 누르자 관리실의 명령 없이 엘리베이터가 올라가고, 칸 안의 제어 보드가 펌웨어로, 관리실이 드라이버로 표시되며 L2의 일을 둘이 나눠 맡는다고 알려 줍니다. 오른쪽 507호에서는 수화기가 들리고, 그것을 든 것이 객실이 아니라 손님이었다는 것이 드러나며 손님은 프로세스, 수화기는 소켓으로 표시됩니다."
        caption: "NIC 같은 장치 안에도 펌웨어라는 작은 소프트웨어가 있어 데이터 링크 계층의 일을 드라이버와 나눠 맡습니다. 소켓을 열고 닫는 주체는 실행 중인 프로그램, 곧 프로세스입니다."
        after_paragraph: 20
    questions:
    - id: u1-04-user-and-kernel-mode-p03-q01
      kind: choice
      difficulty: easy
      prompt: OSI의 L4 전송 계층 프로토콜은 무엇인가요?
      choices:
      - id: a
        text: TCP입니다
        feedback: 맞아요. TCP입니다
      - id: d
        text: 드라이버입니다
        feedback: 다시 확인해 보세요. TCP입니다
      - id: b
        text: IP입니다
        feedback: 다시 확인해 보세요. TCP입니다
      - id: e
        text: 소켓입니다
        feedback: 다시 확인해 보세요. TCP입니다
      - id: c
        text: NIC입니다
        feedback: 다시 확인해 보세요. TCP입니다
      answer: a
    - id: u1-04-user-and-kernel-mode-p03-q02
      kind: choice
      difficulty: medium
      prompt: TCP와 IP의 계층과 역할을 바르게 연결한 것은 무엇인가요?
      choices:
      - id: c
        text: 둘 다 하드웨어 장치입니다
        feedback: 다시 확인해 보세요. TCP는 L4 전송, IP는 L3 네트워크 계층에서 주소 기반 전달을 다룹니다
      - id: e
        text: 둘은 같은 프로토콜의 다른 이름입니다
        feedback: 다시 확인해 보세요. TCP는 L4 전송, IP는 L3 네트워크 계층에서 주소 기반 전달을 다룹니다
      - id: b
        text: TCP는 L3, IP는 L4입니다
        feedback: 다시 확인해 보세요. TCP는 L4 전송, IP는 L3 네트워크 계층에서 주소 기반 전달을 다룹니다
      - id: d
        text: TCP는 NIC 드라이버이고 IP는 애플리케이션입니다
        feedback: 다시 확인해 보세요. TCP는 L4 전송, IP는 L3 네트워크 계층에서 주소 기반 전달을 다룹니다
      - id: a
        text: TCP는 L4 전송, IP는 L3 네트워크 계층에서 주소 기반 전달을 다룹니다
        feedback: 맞아요. TCP는 L4 전송, IP는 L3 네트워크 계층에서 주소 기반 전달을 다룹니다
      answer: a
    - id: u1-04-user-and-kernel-mode-p03-q03
      kind: short
      prompt: 네트워크 계층에서 목적지 주소를 기준으로 패킷을 전달하는 인터넷 프로토콜의 약어입니다. 어떤 개념일까요? (영어 약어 또는 풀어 쓴 영어 이름으로 답해주세요)
      answers:
      - IP
      - Internet Protocol
      feedback: 정답은 IP(Internet Protocol)입니다.
animations_dir: units/01-before-networking/lessons/04-user-and-kernel-mode/assets/animations
---

## 하드웨어·소프트웨어와 NIC·드라이버
<!-- learn-page-id: nic-kernel-mode -->

### 하드웨어와 소프트웨어의 역할

호텔 객실에서 따뜻한 물로 샤워할 때 보일러가 어떻게 작동하는지 알 필요는 없습니다. 엘리베이터를 탈 때도 모터를 직접 조작할 일은 없지요. 호텔 직원이 이런 설비를 관리해 주기 때문입니다.

CPU, 메모리, 저장 장치, 네트워크 카드처럼 컴퓨터를 구성하는 부품을 하드웨어(hardware)라고 합니다. 이 부품들이 어떤 일을 할지 지시하는 명령의 묶음이 소프트웨어(software)입니다.

호텔에서 손님이 객실을 이용하고 직원이 설비를 관리하듯, 컴퓨터에서도 프로그램에 따라 허용되는 일이 다릅니다. Chrome, 메모장, 카카오톡 같은 앱은 보통 User mode(유저 모드)에서 실행됩니다. 앱이 하드웨어를 사용하려면 운영체제의 핵심 부분인 커널(Kernel)에 요청합니다. 커널은 하드웨어를 제어할 권한이 있는 Kernel mode(커널 모드)에서 실행됩니다.

#### 네트워크 연결을 맡는 NIC

컴퓨터를 네트워크에 연결하는 부품을 NIC(Network Interface Card)라고 합니다. 흔히 LAN 카드라고도 부르지요. 호텔에 비유하면 건물 안과 밖을 잇는 출입구에 해당합니다.

호텔에서는 벽과 문이 객실과 설비실을 구분합니다. 컴퓨터에서는 CPU와 운영체제가 프로그램의 실행 권한을 구분합니다. User mode의 ‘User’는 일반 앱에 허용되는 권한을 가리킨다고 이해하면 됩니다.

### NIC와 드라이버가 협력하는 방식

운영체제는 NIC에 어떻게 데이터를 보내라고 지시할까요?

새 프린터를 컴퓨터에 꽂았더니 ‘드라이버를 설치하는 중입니다’라는 안내가 뜨는 장면을 본 적이 있을 것입니다. 마우스는 꽂자마자 움직이는데 어떤 장치는 왜 이런 절차를 거칠까요? 네트워크 카드, 곧 NIC도 마찬가지입니다. 메인보드에 장착하든 USB 단자에 꽂든, 드라이버가 준비되어야 비로소 쓸 수 있습니다.

#### 드라이버가 장치별 명령을 번역하기

장치 드라이버(device driver)는 운영체제와 장치 사이에서 통역사 역할을 합니다. 운영체제가 데이터를 보내 달라고 요청하면 드라이버는 그 요청을 해당 NIC가 처리할 수 있는 명령으로 바꿉니다. NIC마다 제조사나 모델에 따라 신호를 보내는 방법이 다르기 때문입니다.

커널에는 TCP와 IP 같은 통신 규칙을 구현한 소프트웨어도 있습니다. 그림을 아래에서 위로 읽으면 NIC, 장치 드라이버, TCP와 IP를 처리하는 커널의 구성 요소가 차례로 보입니다.

NIC와 드라이버의 차이는 컴퓨터에 무엇을 장착하고 무엇을 설치하는지 떠올려 보면 쉽습니다. NIC는 컴퓨터에 장착하는 하드웨어이고, 드라이버는 운영체제가 NIC를 제어할 때 쓰는 소프트웨어입니다.

### 이 Lesson에서 가져갈 것

- **기억하기 (Recall):** 하드웨어는 물리 부품, 소프트웨어는 그 부품을 사용하는 프로그램이다.
- **적용하기 (Apply):** NIC가 네트워크 신호를 주고받고 드라이버가 운영체제와 장치를 이어 줌을 설명한다.
- **찾아보기 (Lookup):** NIC 모델별 기능과 드라이버 설정은 장치 설명서에서 확인한다.

## 애플리케이션·커널과 소켓
<!-- learn-page-id: socket-definition -->

### 애플리케이션은 커널에 요청한다

호텔 객실에서 수건이 더 필요해졌다고 해 보겠습니다. 손님이 직접 세탁실에 들어가 꺼내 오지는 않습니다. 객실 전화로 프런트에 ‘수건 두 장 부탁합니다’라고 전하면 직원이 가져다줍니다. 그렇다면 컴퓨터의 프로그램은 어떻게 네트워크 기능을 쓸까요? 우리는 Chrome을 켜서 동영상을 보고 네이버나 구글에 접속하지만, Chrome이 NIC를 직접 만지지는 않습니다.

Chrome 같은 애플리케이션이 주소창에 naver.com을 입력받으면 ‘이 주소로 연결해 주고 내 글자를 보내 달라’고 커널에 요청합니다. 그러면 설비실에 해당하는 커널이 TCP와 IP를 처리하고 드라이버와 NIC를 거쳐 실제로 내보냅니다. 손님은 요청만 하고, 설비는 직원이 다루는 구조입니다.

#### 요청을 주고받는 인터페이스

이때 요청은 아무렇게나 하지 않고 커널이 정해 둔 접점, 곧 커널 인터페이스(kernel interface)를 통해서만 합니다. 호텔에서도 프런트 내선 번호와 요청하는 순서가 정해져 있는 것과 같습니다. 이는 서로 다른 영역 사이에서 정해진 방식으로 메시지를 주고받는 것과 같습니다. 이렇게 막아 두는 까닭은 일반 프로그램 하나가 실수하거나 나쁜 뜻을 품어도 건물 전체의 설비가 멈추지 않게 하려는 것입니다. 이런 정해진 요청 방식을 흔히 시스템 콜(system call)이라고 부릅니다.

헷갈리는 점은 ‘인터페이스’라는 말이 여러 곳에 쓰인다는 사실입니다. NIC의 이름 Network Interface Card에도 들어 있지만, 여기서는 ‘프로그램과 커널이 만나는 정해진 창구’라는 뜻입니다. 또 실제 컴퓨터에서의 요청은 전화 통화가 아니라 정해진 호출 절차라는 점에서 비유와 다릅니다.

한 줄로 되짚으면, 애플리케이션은 커널이 열어 둔 창구를 통해 네트워크 기능을 부탁합니다.

### 소켓으로 네트워크 기능 사용하기

애플리케이션은 네트워크 기능을 쓰기 위해 커널에 요청합니다. 그 요청을 주고받는 정해진 창구가 소켓입니다. 앞의 두 역할을 연결해 요청이 어디를 지나는지 따라가 보겠습니다.

여러분은 컴퓨터에서 메모장 파일을 열고, 글자를 쓰고, 저장하고 닫아 본 적이 있을 것입니다. 열기, 쓰기, 닫기는 누구에게나 익숙한 동작이지요. 그렇다면 네트워크 통신도 이처럼 익숙한 방식으로 다룰 수는 없을까요? 앞에서 본 커널의 창구 가운데 네트워크를 맡은 것이 바로 소켓(socket)이고, 이 강의는 그것을 ‘특별한 파일’처럼 생각해 보자고 말합니다.

호텔의 내선 전화기를 생각하면 쉽습니다. 손님은 수화기를 들고 말하기만 하면 되고, 신호가 어떤 교환기를 거쳐 프런트에 닿는지는 알 필요가 없습니다. 소켓이 바로 그 수화기입니다. 프로그램은 소켓을 하나 열고(open), 보낼 내용을 쓰고(write), 받은 내용을 읽고(read), 끝나면 닫습니다(close). 그 사이에 TCP와 IP가 어떻게 일하는지는 커널이 알아서 처리합니다.

#### 소켓이 내부 동작을 감추는 추상화

이처럼 복잡한 내부를 가리고 단순한 겉모습만 보여 주는 것을 추상화(abstraction)라고 합니다. 자동차에서 운전자가 핸들과 페달만 다루고 엔진 속은 몰라도 되는 것과 같습니다. 가령 Chrome이 소켓 하나를 열고 naver.com을 향해 글자를 쓰면, 커널이 그것을 TCP와 IP 규칙에 맞게 포장해 내보냅니다. 소켓의 구체적인 동작은 뒤에서 다시 다루니, 지금은 ‘네트워크로 가는 파일 모양의 수화기’로 기억하면 충분합니다.

헷갈리는 점은 이름입니다. socket은 영어로 전기 콘센트처럼 ‘끼우는 구멍’을 뜻하지만 전기와는 관계가 없고, 이 과정 뒤에서 배울 포트(port)와도 다른 말입니다. 또 호텔 내선 전화는 한 번에 한 통화만 하지만, 컴퓨터에서는 소켓을 여러 개 동시에 열 수 있다는 점에서 비유가 끝납니다.

한 줄로 되짚으면, 소켓은 TCP/IP라는 복잡한 일을 파일처럼 열고 쓰고 닫는 단순한 동작으로 바꿔 준 창구입니다.

### 이 Lesson에서 가져갈 것

- **기억하기 (Recall):** 소켓은 애플리케이션이 운영체제 네트워크 기능을 요청하는 통신 창구다.
- **적용하기 (Apply):** 브라우저가 소켓을 통해 데이터를 보내고 받는 흐름을 따라간다.
- **찾아보기 (Lookup):** 소켓 API별 함수와 옵션은 사용하는 운영체제 문서를 찾아본다.

## OSI에서 TCP/IP·장치까지
<!-- learn-page-id: layer-numbers -->

### OSI의 층과 실제 구현 위치

건물 설계도에는 ‘1층은 로비, 2층은 사무실, 3층은 회의실’이라고 층마다 역할이 적혀 있습니다. 하지만 설계도만 보고서는 지금 이 건물에서 어느 회사가 어느 층을 실제로 쓰는지 알 수 없습니다. 그렇다면 OSI 7계층도 마찬가지로 ‘개념으로만’ 알고 있으면 부족하지 않을까요? 이 강의가 강조하는 것이 바로 이 점입니다. 계층이라는 설계도를 실제 컴퓨터의 어느 부분이 맡는지 연결해 보자는 것입니다.

OSI의 층을 아래에서 위로 다시 적어 보겠습니다. L1은 물리 계층(Physical), L2는 데이터 링크 계층(Data Link), L3는 네트워크 계층(Network), L4는 전송 계층(Transport)이고, 그 위에 Session, Presentation, Application 계층이 있습니다. 이 층들은 한 건물의 층수일 뿐이어서 위층이 아래층의 도움을 받아 일한다고 이해하시면 됩니다.

#### OSI 계층을 실제 구성 요소와 연결하기

이 강의의 그림에서는 L5 이상(Session·Presentation·Application)의 기능을 브라우저 같은 애플리케이션과, L4 전송 계층의 기능을 운영체제 안의 TCP와 연결해 살펴봅니다. 이는 역할을 이해하기 위한 대응이며, 실제 프로그램과 계층이 항상 일대일로 맞는다는 뜻은 아닙니다.

### TCP와 IP의 역할 구분하기

앞에서 본 OSI의 역할을 이제 실제 컴퓨터의 구성 요소와 연결합니다. 설계도의 L4와 L3에는 TCP와 IP가 이어지고, 더 아래에서는 데이터 링크와 물리 계층이 드라이버와 NIC로 이어집니다.

택배를 보내는 장면을 생각해 보겠습니다. 내가 상자에 물건을 담으면 택배 회사가 송장을 붙이고, 배송 기사가 주소를 보고 목적지 쪽으로 옮기며, 마지막에 받는 사람이 물건을 잘 받았는지까지 챙깁니다. 네트워크도 한 번에 한 가지 일만 하는 역할이 층층이 나뉘어 있습니다. 그렇다면 TCP와 IP는 이 택배에서 각각 어디쯤 있을까요?

#### L4 TCP와 L3 IP

IP는 L3 네트워크 계층에 해당하고, 송장에 주소를 적어 목적지 쪽으로 보내는 일에 가깝습니다. 가령 내 컴퓨터가 192.168.0.10이라는 주소를 가졌다면, 그런 주소가 쓰이는 곳이 바로 IP의 영역입니다. TCP는 L4 전송 계층에 해당하고, 데이터를 목적지까지 전송하는 과정의 문제를 다룹니다. 택배로 치면 보낸 물건이 제대로 전해지는지를 신경 쓰는 쪽이며, 자세한 방식은 뒤에서 배웁니다.

‘TCP/IP’라고 한 줄로 적으니 같은 층의 짝처럼 보이지만, 계층 그림에서는 TCP가 위에, IP가 아래에 놓입니다. 두 프로토콜이 서로 다른 층에 있고 위층이 아래층의 도움을 받는다는 관계를 함께 기억해야 합니다. 한 번의 요청이 위에서 아래로 내려가는 길을 따라가 보면 Chrome의 글자는 TCP를 거치고, IP를 거치고, 드라이버를 지나 NIC에 닿습니다.

그 아래의 데이터 링크 계층과 물리 계층은 실제 구성 요소와 이어집니다. NIC는 하드웨어이고, 데이터 링크 계층의 기능은 그림에서 드라이버와 하드웨어에 걸쳐 표현됩니다. 한 층이 꼭 한 가지 부품에만 대응하지는 않는다는 점이 헷갈릴 수 있으니, ‘걸쳐 있다’는 표현을 그대로 받아들이시면 됩니다.

택배 비유는 이쯤에서 끝납니다. 실제 네트워크에서는 사람이 아니라 소프트웨어와 장치가 일을 나누어 맡습니다. 한 줄로 되짚으면 TCP는 L4, IP는 L3이고, 그 아래 L2·L1은 드라이버와 NIC 쪽으로 이어집니다.

### 드라이버·NIC·프로세스까지 이어 보기

TCP와 IP의 역할을 구분한 다음, 아래 계층이 드라이버와 NIC에 어떻게 나뉘어 구현되는지 확인합니다. 마지막으로 NIC 안의 펌웨어와 소켓을 여는 프로세스까지 살펴보며 한 번의 요청이 지나는 길을 마무리합니다.

호텔 엘리베이터에는 제어 보드가 내장되어 있어서 관리실이 일일이 명령하지 않아도 층 버튼에 반응합니다. 마찬가지로 NIC 같은 하드웨어 안에도 장치 자체에 내장된 작은 소프트웨어가 들어 있는데, 이를 펌웨어(firmware)라고 부릅니다. 앞에서 데이터 링크 계층이 ‘드라이버와 하드웨어에 걸쳐 있다’고 한 것은, 이 계층의 일이 커널의 드라이버 영역과 하드웨어 안의 펌웨어에 나뉘어 있기 때문입니다.

User mode와 Kernel mode의 역할은 앞 Page에서 살펴봤습니다. 여기서는 OSI의 역할을 TCP, IP, 드라이버, NIC의 실제 위치와 연결합니다.

#### 소켓을 열고 닫는 주체는 프로세스

소켓에 대해서는 한 가지를 분명히 해 두어야 합니다. 소켓은 네트워크를 추상화한, 파일 모양의 인터페이스이고, 이것을 열고 닫는 주체는 프로세스(process)입니다. 프로세스란 실행 중인 프로그램을 말합니다. 하드디스크에 설치만 되어 있을 때는 ‘프로그램’이고, 더블클릭해서 실제로 움직이는 순간 ‘프로세스’가 됩니다. 호텔에 빗대면 수화기를 드는 것은 객실이 아니라 그 객실에 머무는 손님이므로, ‘507호 손님이 프런트 수화기를 들었다’는 식으로 누가 무엇을 열었는지가 정해집니다.

그래서 ‘어떤 프로세스가 어떤 소켓을 열었다’는 관계를 분명히 알아야 합니다. 예를 들어 번호 4321인 Chrome 프로세스가 소켓 하나를 열었다면, 그 통신의 주인은 4321번 Chrome 프로세스입니다(번호는 예시입니다). 네트워크가 이상할 때 ‘누가 통신하고 있는가’를 찾아가는 출발점이 바로 이 관계입니다.

헷갈리는 점은 애플리케이션, 프로그램, 프로세스가 비슷하게 쓰인다는 것입니다. 일상에서는 같은 말처럼 쓰지만 여기서는 실행 중인 상태를 가리킬 때 프로세스라고 합니다. 한 줄로 되짚으면, 소켓은 파일 모양의 네트워크 창구이고 그것을 열고 닫는 주체는 프로세스입니다.

### 이 Lesson에서 가져갈 것

- **기억하기 (Recall):** OSI는 설명 모델이고 TCP/IP 프로토콜은 실제 통신에 쓰이는 규칙 모음이다.
- **적용하기 (Apply):** 애플리케이션에서 커널·드라이버·NIC까지 데이터 흐름을 연결해 설명한다.
- **찾아보기 (Lookup):** 프로토콜과 장치 기능의 계층 배치는 본문 그림을 다시 확인한다.
