const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const AUCTION_DURATION = 30;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const clients = new Set();

const auction = {
  item: {
    title: '빈티지 크로노그래프 시계',
  },
  startingPrice: 100000,
  currentBid: 100000,
  highestBidder: null,
  status: 'live',
  endsAt: Date.now() + AUCTION_DURATION * 1000,
  lastUpdate: new Date().toISOString(),
};

function money(value) {
  return `${new Intl.NumberFormat('ko-KR').format(value)}원`;
}

function getRemainingSeconds() {
  if (auction.status !== 'live') {
    return 0;
  }

  const remaining = Math.ceil((auction.endsAt - Date.now()) / 1000);
  return Math.max(0, remaining);
}

function snapshot() {
  const remainingSeconds = getRemainingSeconds();
  return {
    item: {
      title: auction.item.title,
    },
    startingPrice: auction.startingPrice,
    currentBid: auction.currentBid,
    highestBidder: auction.highestBidder,
    status: auction.status,
    remainingSeconds,
    lastUpdate: auction.lastUpdate,
    formattedStartingPrice: money(auction.startingPrice),
    formattedCurrentBid: money(auction.currentBid),
    formattedRemainingTime: `${remainingSeconds}초`,
  };
}

function writeEvent(res, event, data) {
  res.write(`event: ${event}\n`);
  res.write(`data: ${JSON.stringify(data)}\n\n`);
}

function broadcast(event, data) {
  for (const res of clients) {
    if (res.writableEnded) {
      clients.delete(res);
      continue;
    }
    writeEvent(res, event, data);
  }
}

function startAuction(reason = 'reset') {
  auction.currentBid = auction.startingPrice;
  auction.highestBidder = null;
  auction.status = 'live';
  auction.endsAt = Date.now() + AUCTION_DURATION * 1000;
  auction.lastUpdate = new Date().toISOString();

  const current = snapshot();
  broadcast('state', current);
  broadcast('notice', {
    type: reason,
    message: '경매 시간이 30초로 초기화되었습니다.',
    timestamp: auction.lastUpdate,
  });
}

function endAuction() {
  if (auction.status !== 'live') {
    return;
  }

  auction.status = 'ended';
  auction.lastUpdate = new Date().toISOString();

  const current = snapshot();
  broadcast('auction-ended', {
    ...current,
    winner: auction.highestBidder,
  });
  broadcast('state', current);
}

setInterval(() => {
  if (auction.status !== 'live') {
    return;
  }

  const remaining = getRemainingSeconds();
  if (remaining <= 0) {
    endAuction();
    return;
  }

  auction.lastUpdate = new Date().toISOString();
  broadcast('state', snapshot());
}, 1000);

app.get('/events', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders?.();

  clients.add(res);

  res.write('retry: 2000\n\n');
  writeEvent(res, 'state', snapshot());
  writeEvent(res, 'notice', {
    type: 'connect',
    message: 'SSE 연결이 열렸습니다.',
    timestamp: new Date().toISOString(),
  });

  const heartbeat = setInterval(() => {
    res.write(': ping\n\n');
  }, 15000);

  req.on('close', () => {
    clearInterval(heartbeat);
    clients.delete(res);
  });
});

app.post('/bid', (req, res) => {
  const name = String(req.body?.name || '').trim();
  const amount = Number(req.body?.amount);

  if (!name) {
    return res.status(400).json({
      ok: false,
      message: '입찰자 이름을 입력하세요.',
    });
  }

  if (!Number.isFinite(amount) || amount <= auction.currentBid) {
    return res.status(400).json({
      ok: false,
      message: `현재가보다 높은 금액을 입력하세요. (${money(auction.currentBid)} 초과)`,
      state: snapshot(),
    });
  }

  auction.currentBid = Math.floor(amount);
  auction.highestBidder = name;
  auction.status = 'live';
  auction.endsAt = Date.now() + AUCTION_DURATION * 1000;
  auction.lastUpdate = new Date().toISOString();

  const current = snapshot();
  broadcast('state', current);
  broadcast('notice', {
    type: 'bid',
    message: `${name}님이 ${current.formattedCurrentBid}에 입찰했습니다. 시간이 30초로 리셋됩니다.`,
    timestamp: auction.lastUpdate,
  });

  return res.json({
    ok: true,
    message: '입찰이 반영되었습니다.',
    state: current,
  });
});

app.post('/restart', (req, res) => {
  startAuction('manual-reset');
  return res.json({
    ok: true,
    message: '경매를 다시 시작했습니다.',
    state: snapshot(),
  });
});

app.post('/item', (req, res) => {
  const title = String(req.body?.title || '').trim();

  if (!title) {
    return res.status(400).json({
      ok: false,
      message: '물품명을 입력하세요.',
    });
  }

  auction.item.title = title;
  auction.lastUpdate = new Date().toISOString();

  const current = snapshot();
  broadcast('state', current);
  broadcast('notice', {
    type: 'item',
    message: `물품명이 "${title}"로 변경되었습니다.`,
    timestamp: auction.lastUpdate,
  });

  return res.json({
    ok: true,
    message: '물품명이 변경되었습니다.',
    state: current,
  });
});

app.get('/api/state', (req, res) => {
  res.json(snapshot());
});

app.listen(PORT, () => {
  console.log(`SSE 서버가 http://localhost:${PORT} 에서 실행 중입니다.`);
});
