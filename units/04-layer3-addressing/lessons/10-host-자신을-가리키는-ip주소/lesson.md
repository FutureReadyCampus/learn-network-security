---
id: u4-l20-host-자신을-가리키는-ip주소
title: "내 컴퓨터 안을 가리키는 IP 주소: 127.0.0.1"
anatomy:
  - page: 루프백 통신은 컴퓨터 안에서 끝난다
    device: loopback-path
    after_paragraph: 3
    replaces: [l20-loopback-uturn.svg]
source_wiki: https://github.com/physical-spark/course-network/blob/d1b650e39cb0fd01f4b67adb76926172dbd517c9/studio/wiki/oeweo-network/lesson-20.md
additional_sources:
- https://www.rfc-editor.org/rfc/rfc1122#section-3.2.1.3
- https://www.rfc-editor.org/rfc/rfc1812#section-5.2.4.3
  - https://studio.futurereadycampus.com/course-network/wiki/oeweo-network/lesson-20.html
  - https://www.rfc-editor.org/rfc/rfc1122.html
  - https://www.rfc-editor.org/rfc/rfc6761.html
  - https://www.rfc-editor.org/rfc/rfc2131.html
  - https://www.rfc-editor.org/rfc/rfc1812.html
wiki_diagram: units/04-layer3-addressing/lessons/10-host-자신을-가리키는-ip주소/assets/diagrams/lesson-20.svg
page_metadata:
- terms:
  - 원격지(Remote)
  - 호스트(Host)
  questions:
  - id: u5-l04-p01-q01
    kind: choice
    difficulty: easy
    prompt: IP 주소가 네트워크에서 주로 찾는 대상은 무엇인가요?
    choices:
    - id: a
      text: 실행 중인 프로그램 하나
      feedback: 본문에서 설명한 역할과 주소가 가리키는 범위를 다시 구분해 보세요.
    - id: c
      text: 웹 페이지의 파일 이름
      feedback: 본문에서 설명한 역할과 주소가 가리키는 범위를 다시 구분해 보세요.
    - id: b
      text: 네트워크에 연결된 호스트
      feedback: IP 주소는 네트워크에 연결된 호스트를 찾습니다.
    - id: d
      text: 키보드의 입력 장치
      feedback: 본문에서 설명한 역할과 주소가 가리키는 범위를 다시 구분해 보세요.
    - id: e
      text: 인터넷 서비스의 암호
      feedback: 본문에서 설명한 역할과 주소가 가리키는 범위를 다시 구분해 보세요.
    answer: b
  - id: u5-l04-p01-q02
    kind: choice
    difficulty: medium
    prompt: 한 노트북에서 웹 서버와 브라우저를 함께 실행했습니다. 두 프로그램은 각각 무엇으로 동작하나요?
    choices:
    - id: a
      text: 서로 다른 두 호스트
      feedback: 본문에서 설명한 역할과 주소가 가리키는 범위를 다시 구분해 보세요.
    - id: b
      text: 하나의 프로세스
      feedback: 본문에서 설명한 역할과 주소가 가리키는 범위를 다시 구분해 보세요.
    - id: d
      text: 두 개의 네트워크 인터페이스
      feedback: 본문에서 설명한 역할과 주소가 가리키는 범위를 다시 구분해 보세요.
    - id: e
      text: 라우터와 스위치
      feedback: 본문에서 설명한 역할과 주소가 가리키는 범위를 다시 구분해 보세요.
    - id: c
      text: 서버와 클라이언트 역할을 하는 두 프로세스
      feedback: 한 컴퓨터 안에서도 서버와 클라이언트 역할을 맡은 프로세스 두 개가 통신할 수 있습니다.
    answer: c
  - id: u5-l04-p01-q03
    kind: choice
    difficulty: medium
    prompt: 이 Lesson에서 “원격지”라고 부르는 대상은 무엇인가요?
    choices:
    - id: a
      text: 현재 컴퓨터 안의 다른 프로그램
      feedback: 본문에서 설명한 역할과 주소가 가리키는 범위를 다시 구분해 보세요.
    - id: c
      text: 현재 컴퓨터의 루프백 주소
      feedback: 본문에서 설명한 역할과 주소가 가리키는 범위를 다시 구분해 보세요.
    - id: b
      text: 현재 컴퓨터와 떨어져 있는 상대 컴퓨터
      feedback: 원격지는 현재 컴퓨터와 떨어져 있는 상대 컴퓨터를 가리킵니다.
    - id: d
      text: 컴퓨터의 포트 번호
      feedback: 본문에서 설명한 역할과 주소가 가리키는 범위를 다시 구분해 보세요.
    - id: e
      text: 브라우저가 저장한 웹 페이지
      feedback: 본문에서 설명한 역할과 주소가 가리키는 범위를 다시 구분해 보세요.
    answer: b
  question_placements:
  - question_id: u5-l04-p01-q01
    after_paragraph: 3
- terms:
  - 프로세스(Process)
  - 소켓(Socket)
  - 서버(Server)와 클라이언트(Client)
  animations:
  - file: l20-same-host-server-client.svg
    title: 한 컴퓨터 안의 서버와 클라이언트
    alt: 192.168.0.10이라는 이름표가 붙은 컴퓨터 안에 서버와 클라이언트 프로세스가 함께 있고, 클라이언트가 서버에 연결하는 장면입니다.
    caption: 서버와 클라이언트는 컴퓨터의 종류가 아니라 프로그램이 맡은 역할이므로, 한 컴퓨터 안에서도 서로 통신할 수 있습니다.
    after_paragraph: 2
  questions:
  - id: u5-l04-p02-q01
    kind: choice
    difficulty: easy
    prompt: 실행 중인 프로그램 하나하나를 무엇이라고 하나요?
    choices:
    - id: a
      text: 프로세스
      feedback: 실행 중인 프로그램 하나하나를 프로세스라고 합니다.
    - id: b
      text: 포트
      feedback: 본문에서 설명한 역할과 주소가 가리키는 범위를 다시 구분해 보세요.
    - id: c
      text: 호스트
      feedback: 본문에서 설명한 역할과 주소가 가리키는 범위를 다시 구분해 보세요.
    - id: d
      text: 패킷
      feedback: 본문에서 설명한 역할과 주소가 가리키는 범위를 다시 구분해 보세요.
    - id: e
      text: 인터페이스
      feedback: 본문에서 설명한 역할과 주소가 가리키는 범위를 다시 구분해 보세요.
    answer: a
  - id: u5-l04-p02-q02
    kind: choice
    difficulty: medium
    prompt: 서버와 클라이언트의 역할을 바르게 설명한 것은 무엇인가요?
    choices:
    - id: a
      text: 서버는 항상 별도 컴퓨터이고 클라이언트는 항상 휴대전화다
      feedback: 본문에서 설명한 역할과 주소가 가리키는 범위를 다시 구분해 보세요.
    - id: c
      text: 서버는 포트 번호이고 클라이언트는 IP 주소다
      feedback: 본문에서 설명한 역할과 주소가 가리키는 범위를 다시 구분해 보세요.
    - id: d
      text: 클라이언트만 데이터를 받을 수 있다
      feedback: 본문에서 설명한 역할과 주소가 가리키는 범위를 다시 구분해 보세요.
    - id: e
      text: 한 컴퓨터에는 서버와 클라이언트가 함께 있을 수 없다
      feedback: 본문에서 설명한 역할과 주소가 가리키는 범위를 다시 구분해 보세요.
    - id: b
      text: 연결을 기다리는 쪽은 서버, 먼저 연결을 요청하는 쪽은 클라이언트다
      feedback: 서버와 클라이언트는 장치 종류가 아니라 프로세스가 맡는 역할입니다.
    answer: b
  - id: u5-l04-p02-q03
    kind: choice
    difficulty: medium
    prompt: 프로세스가 네트워크 통신을 맡기고 데이터를 주고받는 통로는 무엇인가요?
    choices:
    - id: a
      text: 프레임
      feedback: 본문에서 설명한 역할과 주소가 가리키는 범위를 다시 구분해 보세요.
    - id: c
      text: 호스트
      feedback: 본문에서 설명한 역할과 주소가 가리키는 범위를 다시 구분해 보세요.
    - id: b
      text: 소켓
      feedback: 프로세스가 통신을 위해 사용하는 통로를 소켓이라고 합니다.
    - id: d
      text: 루프백
      feedback: 본문에서 설명한 역할과 주소가 가리키는 범위를 다시 구분해 보세요.
    - id: e
      text: 네트워크 인터페이스
      feedback: 본문에서 설명한 역할과 주소가 가리키는 범위를 다시 구분해 보세요.
    answer: b
  question_placements:
  - question_id: u5-l04-p02-q01
    after_paragraph: 2
- terms:
  - 루프백(Loopback) 주소
  - localhost
  - 네트워크 인터페이스(Network interface)
  questions:
  - id: u5-l04-p03-q01
    kind: choice
    difficulty: easy
    prompt: IPv4 주소 127.0.0.1은 무엇을 가리키나요?
    choices:
    - id: b
      text: 같은 Wi-Fi에 있는 모든 기기
      feedback: 본문에서 설명한 역할과 주소가 가리키는 범위를 다시 구분해 보세요.
    - id: c
      text: 인터넷의 기본 경로
      feedback: 본문에서 설명한 역할과 주소가 가리키는 범위를 다시 구분해 보세요.
    - id: d
      text: 항상 웹 서버가 실행 중인 컴퓨터
      feedback: 본문에서 설명한 역할과 주소가 가리키는 범위를 다시 구분해 보세요.
    - id: e
      text: 공유기의 주소
      feedback: 본문에서 설명한 역할과 주소가 가리키는 범위를 다시 구분해 보세요.
    - id: a
      text: 현재 컴퓨터 자신
      feedback: 127.0.0.1은 현재 호스트 자신을 가리키는 대표적인 IPv4 루프백 주소입니다.
    answer: a
  - id: u5-l04-p03-q02
    kind: choice
    difficulty: medium
    prompt: localhost에 대한 설명으로 맞는 것은 무엇인가요?
    choices:
    - id: a
      text: 항상 인터넷의 공용 서버를 뜻한다
      feedback: 본문에서 설명한 역할과 주소가 가리키는 범위를 다시 구분해 보세요.
    - id: c
      text: Wi-Fi 인터페이스에만 설정되는 이름이다
      feedback: 본문에서 설명한 역할과 주소가 가리키는 범위를 다시 구분해 보세요.
    - id: b
      text: 자기 컴퓨터를 가리킬 때 쓰는 이름이며, IPv6에서는 ::1 같은 주소가 쓰일 수 있다
      feedback: localhost는 자기 컴퓨터를 가리키는 이름이며, 환경에 따라 IPv4 또는 IPv6 루프백 주소로 연결됩니다.
    - id: d
      text: 127.0.0.1과 달리 반드시 원격 네트워크로 나간다
      feedback: 본문에서 설명한 역할과 주소가 가리키는 범위를 다시 구분해 보세요.
    - id: e
      text: 웹 서버가 없어도 웹 페이지를 자동으로 보여 준다
      feedback: 본문에서 설명한 역할과 주소가 가리키는 범위를 다시 구분해 보세요.
    answer: b
  - id: u5-l04-p03-q03
    kind: choice
    difficulty: medium
    prompt: 노트북이 집의 Wi-Fi에서 카페 Wi-Fi로 바뀌어도 자기 자신을 가리키는 데 쓸 수 있는 주소는 무엇인가요?
    choices:
    - id: a
      text: 카페 공유기의 주소
      feedback: 본문에서 설명한 역할과 주소가 가리키는 범위를 다시 구분해 보세요.
    - id: b
      text: 집에서 받았던 사설 IP 주소
      feedback: 본문에서 설명한 역할과 주소가 가리키는 범위를 다시 구분해 보세요.
    - id: d
      text: 인터넷 서비스 제공자의 주소
      feedback: 본문에서 설명한 역할과 주소가 가리키는 범위를 다시 구분해 보세요.
    - id: e
      text: 브로드캐스트 주소
      feedback: 본문에서 설명한 역할과 주소가 가리키는 범위를 다시 구분해 보세요.
    - id: c
      text: 127.0.0.1
      feedback: 127.0.0.1은 특정 Wi-Fi 주소가 아니라 현재 컴퓨터 자신을 가리킵니다.
    answer: c
  question_placements:
  - question_id: u5-l04-p03-q01
    after_paragraph: 1
- terms:
  - 패킷(Packet)
  - 물리 네트워크(Physical network)
  animations:
  - file: l20-loopback-uturn.svg
    title: 루프백 패킷은 컴퓨터 안에서 되돌아온다
    alt: 클라이언트 프로세스가 127.0.0.1로 보낸 패킷이 컴퓨터 안에서 방향을 바꾸어 서버 프로세스에 전달되고, 네트워크 카드와 케이블 쪽으로는 나가지 않는 장면입니다.
    caption: 운영체제의 네트워크 기능이 루프백 통신을 컴퓨터 안에서 처리하므로, 패킷은 물리 네트워크로 나가지 않습니다.
    after_paragraph: 2
  questions:
  - id: u5-l04-p04-q01
    kind: choice
    difficulty: easy
    prompt: 127.0.0.1로 보낸 패킷은 일반적으로 어디에서 처리되나요?
    choices:
    - id: a
      text: 인터넷의 모든 라우터를 거친 뒤
      feedback: 본문에서 설명한 역할과 주소가 가리키는 범위를 다시 구분해 보세요.
    - id: c
      text: Wi-Fi 공유기에서만 처리된다
      feedback: 본문에서 설명한 역할과 주소가 가리키는 범위를 다시 구분해 보세요.
    - id: d
      text: 다른 컴퓨터로 전송된 뒤 돌아온다
      feedback: 본문에서 설명한 역할과 주소가 가리키는 범위를 다시 구분해 보세요.
    - id: e
      text: 웹 서버가 실행 중일 때만 생성된다
      feedback: 본문에서 설명한 역할과 주소가 가리키는 범위를 다시 구분해 보세요.
    - id: b
      text: 현재 컴퓨터 안에서 처리되어 물리 네트워크로 나가지 않는다
      feedback: 루프백 통신은 운영체제가 현재 컴퓨터 안에서 처리하므로 물리 네트워크로 나가지 않습니다.
    answer: b
  - id: u5-l04-p04-q02
    kind: choice
    difficulty: medium
    prompt: IPC(프로세스 간 통신)에 대한 설명으로 맞는 것은 무엇인가요?
    choices:
    - id: a
      text: 항상 인터넷을 통해서만 일어난다
      feedback: 본문에서 설명한 역할과 주소가 가리키는 범위를 다시 구분해 보세요.
    - id: b
      text: 루프백만이 프로세스 간 통신을 하는 유일한 방법이다
      feedback: 본문에서 설명한 역할과 주소가 가리키는 범위를 다시 구분해 보세요.
    - id: c
      text: 같은 컴퓨터의 프로세스끼리 데이터를 주고받는 일이며, 공유 메모리 등 다른 방식도 있다
      feedback: IPC는 프로세스 사이의 데이터 교환을 말하며, 루프백 외에도 공유 메모리 같은 방법이 있습니다.
    - id: d
      text: 웹 서버와 브라우저 사이에서만 쓰는 말이다
      feedback: 본문에서 설명한 역할과 주소가 가리키는 범위를 다시 구분해 보세요.
    - id: e
      text: 물리 네트워크 케이블을 설치하는 과정이다
      feedback: 본문에서 설명한 역할과 주소가 가리키는 범위를 다시 구분해 보세요.
    answer: c
  - id: u5-l04-p04-q03
    kind: choice
    difficulty: medium
    prompt: ping 127.0.0.1이 응답했을 때 확인할 수 있는 것은 무엇인가요?
    choices:
    - id: a
      text: 인터넷에 연결되어 있다
      feedback: 본문에서 설명한 역할과 주소가 가리키는 범위를 다시 구분해 보세요.
    - id: b
      text: 특정 웹 서버가 실행 중이다
      feedback: 본문에서 설명한 역할과 주소가 가리키는 범위를 다시 구분해 보세요.
    - id: d
      text: 공유기의 Wi-Fi가 정상이다
      feedback: 본문에서 설명한 역할과 주소가 가리키는 범위를 다시 구분해 보세요.
    - id: c
      text: 현재 컴퓨터의 IP 통신 기능이 루프백 요청을 처리한다
      feedback: 이 확인은 현재 컴퓨터의 루프백 처리를 시험하며 인터넷이나 특정 웹 서버의 동작을 증명하지는 않습니다.
    - id: e
      text: 원격 컴퓨터가 켜져 있다
      feedback: 본문에서 설명한 역할과 주소가 가리키는 범위를 다시 구분해 보세요.
    answer: c
  question_placements:
  - question_id: u5-l04-p04-q01
    after_paragraph: 1
- terms:
  - IPC(Inter Process Communication)
animations_dir: units/04-layer3-addressing/lessons/10-host-자신을-가리키는-ip주소/assets/animations
---

## 자기 컴퓨터 안에 접속한다는 것은?

브라우저에서 `http://127.0.0.1:8000`을 열었더니 내 컴퓨터에서 실행 중인 웹 페이지가 나타나는 상황을 떠올려 보자. 이 주소로 접속할 때 데이터가 인터넷 너머 다른 컴퓨터로 가는 것은 아니다. `127.0.0.1`은 지금 브라우저를 실행 중인 컴퓨터 자신을 가리킨다. 물론 그 주소와 포트에서 웹 서버 프로그램이 실제로 실행 중이어야 페이지가 열린다.

네트워크를 배울 때는 보통 내 컴퓨터에서 다른 컴퓨터로 데이터를 보낸다. 나와 떨어져 있는 상대 컴퓨터를 **원격지(Remote)**라고 부른다. 그런데 같은 컴퓨터 안에 있는 프로그램끼리 데이터를 주고받는 일도 있다. 개발할 때 브라우저로 내 컴퓨터의 웹 서버를 확인하거나, 한 프로그램이 같은 컴퓨터에서 실행 중인 다른 프로그램에 요청을 보낼 때다.

IP 주소는 네트워크에 연결된 컴퓨터, 즉 **호스트(Host)**를 찾는 주소다. 다만 데이터를 실제로 보내고 받는 일은 컴퓨터 안에서 실행 중인 프로그램들이 한다. 그러므로 “내 컴퓨터가 자기 자신에게 접속한다”는 말을 정확히 풀면, **한 호스트 안에서 실행 중인 프로그램 하나가 같은 호스트의 다른 프로그램에 접속한다**는 뜻이다.

이 Lesson에서는 먼저 같은 컴퓨터 안에서도 프로그램끼리 통신할 수 있음을 살펴본다. 이어서 `127.0.0.1`과 `localhost`가 어떤 주소인지, 그 통신이 실제 네트워크 밖으로 나가는지 확인한다.

### 이 Lesson에서 가져갈 것

- **기억하기 (Recall):** `127.0.0.1`은 현재 Host 자신을 가리키는 IPv4 루프백 주소다.
- **적용하기 (Apply):** 로컬 웹 서버가 실행 중일 때만 `127.0.0.1:port` 접속이 응답함을 설명한다.
- **찾아보기 (Lookup):** `localhost` 해석과 포트 사용 상태는 OS 이름 설정·서버 상태를 확인한다.

## 한 컴퓨터 안에서도 두 프로세스가 통신한다

컴퓨터에서 실행 중인 프로그램 하나하나를 **프로세스(Process)**라고 한다. 예를 들어 브라우저를 켜면 브라우저 프로세스가 실행되고, 로컬 웹 서버를 켜면 서버 프로세스가 실행된다. 저장된 프로그램 파일과 지금 실행되어 작업하는 프로세스는 구별할 수 있다. 같은 앱을 두 번 실행하면 같은 프로그램에서 프로세스 두 개가 생길 수도 있다.

서버와 클라이언트도 컴퓨터의 종류가 아니라 프로세스가 맡는 역할이다. 연결을 기다리는 쪽이 서버이고, 먼저 연결을 요청하는 쪽이 클라이언트다. 그래서 한 대의 노트북에서 웹 서버를 실행하고 브라우저를 열면, 서버 역할을 하는 프로세스와 클라이언트 역할을 하는 프로세스가 같은 컴퓨터 안에 함께 있을 수 있다.

프로세스가 네트워크 통신을 맡기고 데이터를 주고받는 통로를 **소켓(Socket)**이라고 한다. IP 주소가 어느 호스트를 찾을지 알려 준다면, 포트 번호는 그 호스트 안에서 어느 통신 서비스로 데이터를 전달할지 구별하는 데 쓰인다. 같은 호스트에서 실행되는 브라우저와 서버도 소켓을 통해 연결된다. 포트의 자세한 역할은 앞서 배운 내용을 떠올리면 된다.

예를 들어 컴퓨터의 네트워크 인터페이스에 `192.168.0.10`이 설정되어 있고, 서버가 이 주소의 `8000`번 포트에서 요청을 기다린다고 하자. 같은 컴퓨터의 클라이언트는 `192.168.0.10:8000`으로 접속할 수 있다. 서버는 반드시 먼 인터넷에 있는 컴퓨터일 필요가 없다. 다만 이 주소는 네트워크 설정에 따라 바뀔 수 있어, 같은 컴퓨터 안을 가리키는 더 분명한 주소가 유용하다.

아래 그림처럼 상자 하나가 컴퓨터 한 대이고, 그 안의 두 칸이 실행 중인 프로세스라고 생각해 보자. 클라이언트와 서버가 서로 다른 호스트에 있어야만 통신하는 것이 아니다. 한 호스트 안에서도 클라이언트가 서버에 연결할 수 있다.

### 이 Lesson에서 가져갈 것

- **기억하기 (Recall):** 같은 컴퓨터에서 실행되는 브라우저와 서버는 서로 다른 Process일 수 있다.
- **적용하기 (Apply):** 한 장치에서 Client와 Server 프로세스가 통신하는 상황을 설명한다.
- **찾아보기 (Lookup):** Process 목록과 PID는 운영체제 작업 도구에서 찾아본다.

## 127.0.0.1과 localhost는 내 컴퓨터를 가리킨다

IPv4에서 `127.0.0.1`은 자기 호스트를 가리키는 대표적인 **루프백(Loopback) 주소**다. 루프(loop)는 고리처럼 돌아온다는 뜻이다. 내 컴퓨터에서 이 주소로 보낸 데이터는 다른 컴퓨터의 주소를 찾으러 인터넷으로 나가는 대신, 현재 컴퓨터 안의 네트워크 통신 경로로 되돌아온다.

`localhost`는 주소 숫자 대신 자기 컴퓨터를 부를 때 자주 사용하는 이름이다. 흔한 IPv4 환경에서는 `127.0.0.1`로 이어지며, IPv6 환경에서는 `::1` 같은 루프백 주소가 함께 사용될 수 있다. 따라서 `localhost`는 사람이 기억하기 쉬운 이름이고 `127.0.0.1`은 대표적인 IPv4 주소라고 구분하면 좋다. 브라우저 주소창에서 `http://localhost:8000`을 열어 로컬 서버에 접속하는 것도 같은 예다.

`192.168.0.10` 같은 주소는 네트워크 인터페이스에 설정된 주소다. 네트워크 인터페이스는 Wi-Fi나 유선 랜처럼 컴퓨터가 네트워크에 연결되는 지점이다. 집에서 카페로 이동하면 공유기가 주는 주소가 달라질 수 있지만, `127.0.0.1`은 특정 Wi-Fi나 랜 주소를 가리키지 않고 언제나 현재 컴퓨터 자신을 가리킨다.

주소를 비유로 구분해 보자. `192.168.0.10`은 집이나 건물에 붙은 주소처럼 네트워크에서 이 컴퓨터를 찾게 한다. 반면 `127.0.0.1`은 “이 컴퓨터 안으로”라는 약속된 표시다. 컴퓨터가 네트워크에 연결되어 있는지와 관계없이 자기 컴퓨터에서 실행 중인 프로그램을 시험할 때 쓸 수 있다.

### 이 Lesson에서 가져갈 것

- **기억하기 (Recall):** `localhost`는 현재 컴퓨터를 부르는 이름이고 `127.0.0.1`은 IPv4 주소다.
- **적용하기 (Apply):** 두 표기 모두 로컬 서비스에 접속할 수 있지만 이름 해석을 구별한다.
- **찾아보기 (Lookup):** IPv6 loopback `::1`의 처리 차이는 OS 설정에서 확인한다.

## 루프백 통신은 컴퓨터 안에서 끝난다
<!-- learn-page-id: loopback-address -->

일반적인 통신에서는 데이터가 운영체제의 네트워크 기능을 거쳐 네트워크 카드와 케이블 또는 Wi-Fi 전파를 통해 다른 호스트로 이동한다. 루프백 주소로 보낸 패킷은 그 물리 네트워크로 나가지 않는다. 운영체제가 컴퓨터 내부에서 패킷을 처리해 같은 호스트의 대상 프로그램에 전달한다. ‘기존 그림 보기’에서 패킷이 복도를 따라가다 방향을 바꾸는 모습은 운영체제가 데이터를 내부에서 전달하는 과정을 표현한 비유다.

이런 식으로 같은 컴퓨터에서 실행 중인 프로세스끼리 데이터를 주고받는 일을 **프로세스 간 통신(IPC, Inter Process Communication)**이라고 한다. 루프백과 소켓은 IPC를 구현하는 한 방법이다. 같은 컴퓨터 안의 프로세스는 공유 메모리처럼 다른 방식으로도 데이터를 주고받을 수 있으므로, IPC가 모두 루프백 통신이라는 뜻은 아니다.

직접 확인하려면 Windows 검색에서 ‘명령 프롬프트’를 열고 `ping 127.0.0.1`을 실행한다. macOS에서는 `Command+Space`를 눌러 Spotlight를 열고 ‘터미널’을 찾아 실행한 뒤 `ping -c 4 127.0.0.1`을 입력한다. 응답이 돌아오면 인터넷 연결을 시험한 것이 아니라, 현재 컴퓨터의 IP 통신 기능이 루프백 요청을 처리했음을 확인한 것이다. 이 결과만으로 특정 웹 서버 프로그램이 실행 중인지까지 확인할 수는 없다.

개발자는 브라우저에서 로컬 웹 서버를 시험하거나, 한 컴퓨터의 웹 프로그램과 데이터베이스 프로그램을 연결할 때 루프백 주소를 자주 쓴다. 브라우저에서 페이지를 열 때에는 서버 프로세스가 요청을 기다리고 있어야 한다. 주소만 입력한다고 서버가 저절로 생기는 것은 아니다.


### 찾아보기: 0.0.0.0은 어디에 적혔는지 보자

`127.0.0.1`은 자기 컴퓨터를 가리키지만, `0.0.0.0`은 쓰인 자리와 함께 읽어야 한다. 아직 IPv4 주소를 받지 못한 컴퓨터는 주소를 요청하는 DHCP 메시지의 **출발지 IP**에 `0.0.0.0`을 쓸 수 있다. 이때는 “아직 내 주소를 정하지 못했다”는 뜻이다. 실제 메시지는 [Unit 6 Lesson 2 Page 4 「Discover 브로드캐스트로 DHCP 서버를 찾는다」](https://futurereadycampus.github.io/learn-network-security/m2-network/unit/6/lesson/2/page/4)에서 다시 본다.

반면 **라우팅 표의 목적지**에 쓰인 `0.0.0.0/0`은 모든 IPv4 목적지를 포함하는 기본 경로다. `/0`은 비교할 네트워크 비트가 0개라는 뜻이므로 어느 목적지와도 일치한다. 더 구체적으로 맞는 경로가 없을 때 이 경로를 사용한다. 여기서 `0.0.0.0`은 실제로 접속할 서버 한 대의 주소가 아니다. 같은 숫자라도 DHCP의 출발지 주소인지, 라우팅 표의 목적지와 마스크인지부터 확인하자.

이제 같은 호스트 안의 프로그램 통신과 루프백 주소를 살펴보았다. 다음 Unit 6에서는 새 컴퓨터가 IP 설정을 얻는 방법과, 같은 네트워크의 상대를 찾는 과정을 이어서 배운다.

### 이 Lesson에서 가져갈 것

- **기억하기 (Recall):** Loopback 패킷은 물리 NIC를 통해 다른 호스트로 나가지 않고 로컬에서 처리된다.
- **적용하기 (Apply):** `ping 127.0.0.1` 성공을 인터넷 연결이나 서버 실행 증거와 구분한다.
- **찾아보기 (Lookup):** loopback 전체 `127.0.0.0/8` 범위와 진단 명령 옵션은 공식 문서에서 본다.
