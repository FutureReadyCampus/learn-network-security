# User mode와 Kernel mode

[이슈 #514](https://github.com/FutureReadyCampus/learn-network-security/issues/514) · [이 Mac에서 체험](http://127.0.0.1:18748/review.html#0/1/4/1)

카드와 드라이버의 호환 여부를 확인하고 글자가 소켓을 거치는 과정을 따라갑니다. 3쪽에서는 기존 그림으로 실제 구성과 계층을 연결합니다.

## 기술 검수

NIC 두 모델과 드라이버 상태 세 가지의 조합 6개, 메시지 두 종류의 전송·응답·닫기, 이전 단계 복귀, 초기화를 확인했습니다.

## 교육 검수

불일치 안내에서 ‘NIC A을’을 ‘NIC A를’로 고쳤습니다. 원고에서 아래부터 읽는 그림은 새 장치와 역할이 달라 본문에 그대로 두었습니다.

![driver](driver.png)

![socket](socket.png)
