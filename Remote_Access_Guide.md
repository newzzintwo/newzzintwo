# 원격 접근 설정 가이드

## 🌐 개요

이 가이드는 SmartThings 스마트조명 제어 API를 다른 기기에서 원격으로 접근할 수 있도록 설정하는 방법을 설명합니다.

## 📋 사전 준비사항

1. **서버 실행 확인**: `npm start`로 서버가 정상 실행 중인지 확인
2. **네트워크 정보**: 서버 컴퓨터의 IP 주소 확인
3. **방화벽 설정**: 포트 3000 접근 허용

## 🔍 서버 IP 주소 확인

### Windows
```cmd
ipconfig
```
- `IPv4 주소` 항목에서 로컬 IP 확인 (예: 192.168.1.100)

### macOS/Linux
```bash
ifconfig
# 또는
ip addr show
```
- `inet` 항목에서 로컬 IP 확인

## 🔧 방화벽 설정

### Windows 방화벽
1. **Windows 방화벽 고급 설정** 열기
2. **인바운드 규칙** → **새 규칙**
3. **포트** 선택 → **TCP** → **특정 로컬 포트: 3000**
4. **연결 허용** 선택
5. **도메인, 개인, 공용** 모두 체크
6. 이름: "SmartThings API" 입력

### macOS 방화벽
1. **시스템 환경설정** → **보안 및 개인 정보 보호** → **방화벽**
2. **방화벽 옵션** 클릭
3. **+** 버튼으로 Node.js 추가
4. **연결 허용** 선택

## 🌍 원격 접근 테스트

### 1. 로컬 네트워크 내 접근

서버 IP가 `192.168.1.100`인 경우:

```bash
# 조명 상태 조회
curl http://192.168.1.100:3000/api/devices/status

# 조명 켜기
curl -X POST http://192.168.1.100:3000/api/devices/d3fae1c0-ee12-4f94-98da-22fb0fcc9bf6/power \
  -H "Content-Type: application/json" \
  -d '{"power": true}'
```

### 2. 웹 브라우저 접근

```
http://192.168.1.100:3000
```

## 📱 모바일 앱 예시

### Android (Tasker)
```javascript
// HTTP Request 액션
URL: http://192.168.1.100:3000/api/devices/d3fae1c0-ee12-4f94-98da-22fb0fcc9bf6/power
Method: POST
Headers: Content-Type: application/json
Body: {"power": true}
```

### iOS (Shortcuts)
1. **URL** 액션 추가: `http://192.168.1.100:3000/api/devices/status`
2. **Get Contents of URL** 액션 추가
3. **Show Result** 액션으로 결과 표시

## 🏠 홈 오토메이션 연동

### Home Assistant
```yaml
# configuration.yaml
rest_command:
  light_on:
    url: "http://192.168.1.100:3000/api/devices/d3fae1c0-ee12-4f94-98da-22fb0fcc9bf6/power"
    method: POST
    headers:
      Content-Type: application/json
    payload: '{"power": true}'
  
  light_off:
    url: "http://192.168.1.100:3000/api/devices/d3fae1c0-ee12-4f94-98da-22fb0fcc9bf6/power"
    method: POST
    headers:
      Content-Type: application/json
    payload: '{"power": false}'
```

### Node-RED
```javascript
// HTTP Request 노드 설정
Method: POST
URL: http://192.168.1.100:3000/api/devices/d3fae1c0-ee12-4f94-98da-22fb0fcc9bf6/power
Headers: {"Content-Type": "application/json"}
Payload: {"power": true}
```

## 🔐 보안 강화 (선택사항)

### 1. API 키 인증 추가

`server.js`에 API 키 검증 미들웨어 추가:

```javascript
// API 키 검증 미들웨어
const API_KEY = 'your-secret-api-key';

app.use('/api', (req, res, next) => {
  const apiKey = req.headers['x-api-key'];
  if (!apiKey || apiKey !== API_KEY) {
    return res.status(401).json({
      success: false,
      error: '인증 실패'
    });
  }
  next();
});
```

### 2. 요청 제한 설정

```javascript
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15분
  max: 100 // 최대 100개 요청
});

app.use('/api', limiter);
```

## 🌐 인터넷 접근 (고급)

### 1. 포트 포워딩
라우터 설정에서 포트 3000을 서버 IP로 포워딩

### 2. DDNS 설정
동적 IP 주소를 고정 도메인으로 연결

### 3. HTTPS 설정
```javascript
const https = require('https');
const fs = require('fs');

const options = {
  key: fs.readFileSync('key.pem'),
  cert: fs.readFileSync('cert.pem')
};

https.createServer(options, app).listen(3000);
```

## 📊 모니터링 및 로깅

### 로그 파일 설정
```javascript
const winston = require('winston');

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.File({ filename: 'api.log' })
  ]
});

// API 요청 로깅
app.use('/api', (req, res, next) => {
  logger.info({
    method: req.method,
    url: req.url,
    ip: req.ip,
    timestamp: new Date().toISOString()
  });
  next();
});
```

## 🚨 문제 해결

### 연결 실패
1. **서버 실행 확인**: `npm start` 상태 확인
2. **IP 주소 확인**: 올바른 IP 주소 사용
3. **방화벽 설정**: 포트 3000 허용 확인
4. **네트워크 연결**: 같은 네트워크에 연결되어 있는지 확인

### 429 오류 (요청 제한)
1. 요청 간격 늘리기
2. 불필요한 요청 줄이기
3. 자동 재시도 로직 구현

### 보안 경고
- 로컬 네트워크에서만 사용 권장
- 인터넷 접근 시 HTTPS 필수
- API 키 인증 추가 권장

## 📞 지원

원격 접근 설정 중 문제가 발생하면:

1. 서버 로그 확인
2. 네트워크 연결 상태 확인
3. 방화벽 설정 재확인
4. IP 주소 정확성 확인

---

**주의**: 원격 접근 시 보안에 주의하세요. 프로덕션 환경에서는 반드시 HTTPS와 인증을 사용하세요. 