# SmartThings 스마트조명 제어 API 문서

## 📋 개요

SmartThings 스마트조명을 원격으로 제어할 수 있는 REST API 서비스입니다. 이 API를 통해 조명의 전원, 밝기, 색온도를 제어하고 상태를 모니터링할 수 있습니다.

## 🚀 서버 정보

- **기본 URL**: `http://localhost:3000`
- **API 베이스 경로**: `/api`
- **웹 인터페이스**: `http://localhost:3000`

## 🔧 인증

현재 버전에서는 SmartThings Personal Access Token을 서버 설정 파일(`my_token.txt`)에 저장하여 사용합니다.

## 📡 API 엔드포인트

### 1. 조명 상태 조회

#### 1.1 모든 조명 상태 조회
```http
GET /api/devices/status
```

**응답 예시:**
```json
{
  "success": true,
  "devices": {
    "d3fae1c0-ee12-4f94-98da-22fb0fcc9bf6": {
      "power": true,
      "brightness": 75,
      "colorTemperature": 3800,
      "name": "거실 조명"
    },
    "b915748a-db36-4536-8c0a-e3e3c5532ee4": {
      "power": false,
      "brightness": 0,
      "colorTemperature": 2700,
      "name": "Unknown Device"
    }
  }
}
```

#### 1.2 특정 조명 상태 조회
```http
GET /api/devices/{deviceId}/status
```

**경로 매개변수:**
- `deviceId` (string, 필수): 조명의 고유 ID

**응답 예시:**
```json
{
  "success": true,
  "device": {
    "power": true,
    "brightness": 75,
    "colorTemperature": 3800,
    "name": "거실 조명"
  }
}
```

### 2. 조명 제어

#### 2.1 조명 전원 제어
```http
POST /api/devices/{deviceId}/power
```

**경로 매개변수:**
- `deviceId` (string, 필수): 조명의 고유 ID

**요청 본문:**
```json
{
  "power": true
}
```

**매개변수:**
- `power` (boolean, 필수): `true` = 켜기, `false` = 끄기

**응답 예시:**
```json
{
  "success": true,
  "message": "조명이 켜졌습니다."
}
```

#### 2.2 조명 밝기 제어
```http
POST /api/devices/{deviceId}/brightness
```

**경로 매개변수:**
- `deviceId` (string, 필수): 조명의 고유 ID

**요청 본문:**
```json
{
  "brightness": 50
}
```

**매개변수:**
- `brightness` (integer, 필수): 0-100 사이의 값 (0% = 완전히 어두움, 100% = 최대 밝기)

**응답 예시:**
```json
{
  "success": true,
  "message": "밝기가 50%로 설정되었습니다."
}
```

#### 2.3 조명 색온도 제어
```http
POST /api/devices/{deviceId}/color-temperature
```

**경로 매개변수:**
- `deviceId` (string, 필수): 조명의 고유 ID

**요청 본문:**
```json
{
  "temperature": 5000
}
```

**매개변수:**
- `temperature` (integer, 필수): 1000-6500 사이의 값 (켈빈 단위, 1000K = 따뜻한 빛, 6500K = 차가운 빛)

**응답 예시:**
```json
{
  "success": true,
  "message": "색온도가 5000K로 설정되었습니다."
}
```

### 3. 설정 관리

#### 3.1 설정 리로드
```http
POST /api/reload-config
```

설정 파일(`my_token.txt`, `smart_light_ID.txt`)을 다시 로드합니다.

**응답 예시:**
```json
{
  "success": true,
  "message": "설정이 다시 로드되었습니다.",
  "deviceCount": 3
}
```

#### 3.2 새로운 조명 추가
```http
POST /api/devices/add
```

**요청 본문:**
```json
{
  "deviceId": "new-device-id-here"
}
```

**매개변수:**
- `deviceId` (string, 필수): 추가할 조명의 고유 ID

**응답 예시:**
```json
{
  "success": true,
  "message": "새로운 조명이 추가되었습니다.",
  "deviceCount": 4
}
```

#### 3.3 조명 목록 조회
```http
GET /api/devices
```

현재 설정된 모든 조명의 목록을 반환합니다.

**응답 예시:**
```json
{
  "success": true,
  "devices": [
    {
      "id": "d3fae1c0-ee12-4f94-98da-22fb0fcc9bf6",
      "name": "조명 d3fae1c0..."
    },
    {
      "id": "b915748a-db36-4536-8c0a-e3e3c5532ee4",
      "name": "조명 b915748a..."
    }
  ]
}
```

## 📝 사용 예시

### cURL 예시

#### 조명 켜기
```bash
curl -X POST http://localhost:3000/api/devices/d3fae1c0-ee12-4f94-98da-22fb0fcc9bf6/power \
  -H "Content-Type: application/json" \
  -d '{"power": true}'
```

#### 밝기 설정
```bash
curl -X POST http://localhost:3000/api/devices/d3fae1c0-ee12-4f94-98da-22fb0fcc9bf6/brightness \
  -H "Content-Type: application/json" \
  -d '{"brightness": 75}'
```

#### 색온도 설정
```bash
curl -X POST http://localhost:3000/api/devices/d3fae1c0-ee12-4f94-98da-22fb0fcc9bf6/color-temperature \
  -H "Content-Type: application/json" \
  -d '{"temperature": 4000}'
```

#### 상태 조회
```bash
curl -X GET http://localhost:3000/api/devices/status
```

### JavaScript (Fetch API) 예시

#### 조명 제어 함수
```javascript
async function controlLight(deviceId, command, value) {
  const response = await fetch(`http://localhost:3000/api/devices/${deviceId}/${command}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(value)
  });
  
  return await response.json();
}

// 사용 예시
controlLight('d3fae1c0-ee12-4f94-98da-22fb0fcc9bf6', 'power', { power: true });
controlLight('d3fae1c0-ee12-4f94-98da-22fb0fcc9bf6', 'brightness', { brightness: 50 });
controlLight('d3fae1c0-ee12-4f94-98da-22fb0fcc9bf6', 'color-temperature', { temperature: 5000 });
```

### Python 예시

```python
import requests
import json

BASE_URL = "http://localhost:3000/api"

def control_light(device_id, command, data):
    url = f"{BASE_URL}/devices/{device_id}/{command}"
    response = requests.post(url, json=data, headers={'Content-Type': 'application/json'})
    return response.json()

# 사용 예시
result = control_light("d3fae1c0-ee12-4f94-98da-22fb0fcc9bf6", "power", {"power": True})
print(result)
```

## ⚠️ 오류 처리

### 일반적인 오류 응답

```json
{
  "success": false,
  "error": "오류 메시지"
}
```

### 주요 오류 코드

| HTTP 상태 코드 | 설명 | 해결 방법 |
|---------------|------|----------|
| 400 | 잘못된 요청 | 요청 본문과 매개변수를 확인하세요 |
| 404 | 조명을 찾을 수 없음 | 조명 ID가 올바른지 확인하세요 |
| 429 | 요청 제한 초과 | 잠시 기다린 후 재시도하세요 |
| 500 | 서버 내부 오류 | 서버 로그를 확인하세요 |

### SmartThings API 제한

SmartThings API는 요청 제한이 있습니다. 연속으로 많은 요청을 보내면 429 오류가 발생할 수 있습니다. 이 경우:

1. 요청 간격을 늘리세요
2. 불필요한 요청을 줄이세요
3. 자동 재시도 로직을 구현하세요

## 🔒 보안 고려사항

### 현재 버전 (로컬 네트워크)
- 서버는 로컬 네트워크에서만 접근 가능
- SmartThings 토큰은 서버 설정 파일에 저장
- 추가 인증 없이 API 접근 가능

### 프로덕션 환경 권장사항
- HTTPS 사용
- API 키 또는 JWT 토큰 인증 추가
- 요청 제한 (Rate Limiting) 구현
- CORS 설정 제한
- 환경 변수를 통한 토큰 관리

## 📊 상태 코드 및 응답 형식

### 성공 응답
모든 성공적인 API 호출은 다음과 같은 형식을 따릅니다:

```json
{
  "success": true,
  "message": "작업이 성공적으로 완료되었습니다.",
  "data": { /* 추가 데이터 (있는 경우) */ }
}
```

### 오류 응답
오류가 발생한 경우:

```json
{
  "success": false,
  "error": "오류 설명",
  "details": { /* 추가 오류 정보 (있는 경우) */ }
}
```

## 🚀 배포 가이드

### 로컬 실행
```bash
# 의존성 설치
npm install

# 서버 시작
npm start
```

### 원격 접근 설정

다른 기기에서 접근하려면:

1. **방화벽 설정**: 포트 3000을 열어주세요
2. **IP 주소 확인**: `ipconfig` (Windows) 또는 `ifconfig` (Linux/Mac)로 서버 IP 확인
3. **URL 변경**: `http://localhost:3000` 대신 `http://[서버IP]:3000` 사용

### Docker 배포 (선택사항)
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

## 📞 지원 및 문의

API 사용 중 문제가 발생하면:

1. 서버 로그 확인
2. SmartThings 토큰 유효성 검증
3. 네트워크 연결 상태 확인
4. 조명 ID가 올바른지 확인

## 📈 버전 정보

- **현재 버전**: 1.1.0
- **최종 업데이트**: 2024년 12월
- **호환성**: Node.js 16+, SmartThings API v1

---

**참고**: 이 API는 SmartThings 플랫폼의 제한사항을 따릅니다. 과도한 요청은 제한될 수 있으니 적절한 간격을 두고 사용하세요. 