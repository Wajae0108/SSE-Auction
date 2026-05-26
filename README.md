# kmnode-exam

Node.js 학습용 예제 3개를 모아둔 저장소입니다. 각 폴더는 독립적인 프로젝트이며, 다루는 주제가 서로 다릅니다.

## 프로젝트 구성

| 폴더 | 주제 | 주요 기술 | 기본 포트 |
| --- | --- | --- | --- |
| `mongoose` | MongoDB 연동 CRUD | Express, Mongoose, Nunjucks, Axios | `3002` |
| `sse` | 서버에서 클라이언트로 실시간 이벤트 전송 | Express, Server-Sent Events | `3000` |
| `ws-chat` | 양방향 실시간 채팅 | Express, WebSocket, ws | `4001` |

## 1. mongoose

`mongoose`는 Express 서버에서 MongoDB를 Mongoose로 연결하고, 사용자 데이터를 CRUD하는 예제입니다.

### 주요 파일

- `app.js`: Express 앱 설정, 라우터 등록, 에러 처리, 서버 실행
- `schemas/index.js`: MongoDB 연결 설정
- `schemas/user.js`: `User` Mongoose 스키마와 모델 정의
- `routes/index.js`: 메인 페이지 렌더링
- `routes/users.js`: 사용자 CRUD API
- `views/index.html`: 사용자 목록과 등록 폼 화면
- `public/mongoose.js`: 브라우저에서 Axios로 API를 호출하는 클라이언트 코드

### 기능

- 사용자 목록 조회: `GET /users`
- 사용자 단건 조회: `GET /users/:id`
- 사용자 등록: `POST /users`
- 사용자 수정: `PUT /users/:id`, `PATCH /users/:id`
- 사용자 삭제: `DELETE /users/:id`

### 데이터 구조

`User` 모델은 다음 필드를 사용합니다.

| 필드 | 타입 | 설명 |
| --- | --- | --- |
| `name` | String | 사용자 이름 |
| `age` | Number | 나이 |
| `married` | Boolean | 결혼 여부 |
| `createdAt` | Date | 생성일 |

### 실행

MongoDB가 먼저 실행되어 있어야 합니다. 현재 연결 문자열은 `schemas/index.js`에 정의되어 있습니다.

```bash
cd mongoose
npm install
npm start
```

브라우저에서 `http://localhost:3002`로 접속합니다.

## 2. sse

`sse`는 Server-Sent Events를 이용해 서버가 브라우저로 실시간 데이터를 보내는 예제입니다.

SSE는 서버에서 클라이언트로만 데이터를 보내는 단방향 통신입니다. 브라우저는 `EventSource` 객체로 서버의 이벤트 스트림에 연결하고, 서버는 연결을 유지한 상태로 이벤트를 계속 전송합니다.

### 주요 파일

- `sse.js`: Express 서버와 `/events` SSE 엔드포인트 정의
- `public/index.html`: `EventSource`로 서버 이벤트를 수신하는 화면

### 동작 흐름

1. 브라우저가 `http://localhost:3000`에 접속합니다.
2. 클라이언트 코드가 `new EventSource('/events')`로 서버에 연결합니다.
3. 서버는 `Content-Type: text/event-stream` 응답을 열어둡니다.
4. 서버는 1초마다 현재 시간을 `update` 이벤트로 전송합니다.
5. 브라우저는 받은 이벤트를 화면에 계속 추가합니다.

### 실행

```bash
cd sse
npm install
node sse.js
```

브라우저에서 `http://localhost:3000`으로 접속합니다.

## 3. ws-chat

`ws-chat`은 WebSocket을 이용한 실시간 채팅 예제입니다.

WebSocket은 클라이언트와 서버가 하나의 연결을 유지하면서 서로 데이터를 주고받는 양방향 통신입니다. 채팅처럼 클라이언트도 서버에 메시지를 보내고, 서버도 여러 클라이언트에게 즉시 메시지를 전달해야 하는 경우에 적합합니다.

### 주요 파일

- `server.js`: Express 서버, HTTP 서버, WebSocket 서버 설정
- `public/index.html`: 채팅 UI와 WebSocket 클라이언트 코드

### 동작 흐름

1. Express가 `public/index.html`을 제공합니다.
2. 브라우저가 현재 호스트로 WebSocket 연결을 생성합니다.
3. 서버는 접속한 클라이언트를 `Set`에 저장합니다.
4. 클라이언트가 메시지를 보내면 서버가 모든 접속자에게 브로드캐스트합니다.
5. 사용자가 접속하거나 종료하면 현재 접속자 수를 다시 브로드캐스트합니다.

### 메시지 종류

| 타입 | 설명 |
| --- | --- |
| `system` | 접속, 종료, 오류 같은 시스템 메시지 |
| `chat` | 사용자가 입력한 채팅 메시지 |
| `userCount` | 현재 접속자 수 |

### 실행

```bash
cd ws-chat
npm install
npm start
```

브라우저에서 `http://localhost:4001`로 접속합니다. 여러 브라우저 창을 열면 채팅 브로드캐스트 동작을 확인할 수 있습니다.

## 통신 방식 비교

| 항목 | SSE | WebSocket |
| --- | --- | --- |
| 통신 방향 | 서버에서 클라이언트로 단방향 | 클라이언트와 서버 양방향 |
| 브라우저 API | `EventSource` | `WebSocket` |
| 적합한 예 | 알림, 로그, 진행률, 실시간 상태 표시 | 채팅, 게임, 협업 편집, 양방향 제어 |
| 연결 방식 | HTTP 기반 이벤트 스트림 | WebSocket 프로토콜 |

## 참고 사항

- 각 프로젝트는 독립적으로 `npm install` 후 실행합니다.
- `mongoose` 예제는 MongoDB 연결 정보가 로컬 환경과 맞아야 정상 동작합니다.
- 일부 파일의 한글 주석과 문자열은 인코딩이 깨져 보일 수 있습니다.
