# kmnode-exam

Node.js 실습 예제 모음입니다. 이 저장소는 다음 3개 데모로 구성되어 있습니다.

- `mongoose`: MongoDB CRUD 예제
- `sse`: Server-Sent Events 기반 경매 데모
- `ws-chat`: WebSocket 채팅 데모

## SSE 데모 실행

```bash
cd sse
npm install
npm start
```

브라우저에서 `http://localhost:3000`을 열면 됩니다.

## 프로젝트 구성

- `sse/sse.js`: SSE 스트림, 입찰 API, 물품명 변경 API
- `sse/public/index.html`: 경매 UI
- `ws-chat/server.js`: WebSocket 서버
- `mongoose/app.js`: Express + MongoDB CRUD 서버
