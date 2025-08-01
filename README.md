# 스마트조명 스마트싱즈 제어 시스템

## 📋 개요

SmartThings API를 활용한 스마트조명 제어 시스템입니다. 웹 인터페이스를 통해 조명의 전원, 밝기, 색온도를 실시간으로 제어할 수 있습니다.

## 🚀 주요 기능

- **실시간 조명 상태 모니터링**: 모든 조명의 현재 상태를 실시간으로 확인
- **전원 제어**: On/Off 토글 스위치로 조명 전원 제어
- **밝기 제어**: 0%~100% 슬라이더로 조명 밝기 조절
- **색온도 제어**: 1K~6500K 슬라이더로 색온도 조절
- **자동 설정 로드**: 메모장 파일에서 토큰과 조명 ID 자동 로드
- **반응형 웹 디자인**: 모바일과 데스크톱에서 모두 사용 가능
- **실시간 상태 업데이트**: 30초마다 자동으로 상태 새로고침

## 🛠️ 기술 스택

### 백엔드
- **Node.js**: 서버 런타임
- **Express.js**: 웹 프레임워크
- **Axios**: HTTP 클라이언트 (SmartThings API 연동)
- **CORS**: 크로스 오리진 리소스 공유

### 프론트엔드
- **HTML5**: 웹 페이지 구조
- **CSS3**: 스타일링 및 반응형 디자인
- **JavaScript (ES6+)**: 클라이언트 사이드 로직
- **Font Awesome**: 아이콘 라이브러리

## 📁 프로젝트 구조

```
smart_light3/
├── package.json              # 프로젝트 설정 및 의존성
├── server.js                 # Express 서버 메인 파일
├── config.js                 # 설정 파일 관리
├── smartthings-api.js        # SmartThings API 연동 모듈
├── my_token.txt             # SmartThings 토큰 파일
├── smart_light_ID.txt       # 조명 ID 목록 파일
├── public/                  # 웹 프론트엔드 파일들
│   ├── index.html           # 메인 HTML 페이지
│   ├── styles.css           # CSS 스타일시트
│   └── script.js            # JavaScript 로직
└── README.md                # 프로젝트 문서
```

## 🔧 설치 및 실행

### 1. 의존성 설치

```bash
npm install
```

### 2. 설정 파일 준비

#### 토큰 설정
`my_token.txt` 파일에 SmartThings Personal Access Token을 입력:

```
4f5cdf2f-f761-4c8e-b301-dc26fee27580
```

#### 조명 ID 설정
`smart_light_ID.txt` 파일에 조명 디바이스 ID들을 한 줄씩 입력:

```
d3fae1c0-ee12-4f94-98da-22fb0fcc9bf6
b915748a-db36-4536-8c0a-e3e3c5532ee4
cb51e123-cae0-44bf-b7ce-b4f4c98ed84a
```

### 3. 서버 실행

```bash
# 개발 모드 (자동 재시작)
npm run dev

# 프로덕션 모드
npm start
```

### 4. 웹 인터페이스 접속

브라우저에서 `http://localhost:3000` 접속

## 📖 API 문서

### 조명 상태 조회

#### 모든 조명 상태 조회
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
    }
  }
}
```

#### 특정 조명 상태 조회
```http
GET /api/devices/{deviceId}/status
```

### 조명 제어

#### 전원 제어
```http
POST /api/devices/{deviceId}/power
Content-Type: application/json

{
  "power": true
}
```

#### 밝기 제어
```http
POST /api/devices/{deviceId}/brightness
Content-Type: application/json

{
  "brightness": 75
}
```

#### 색온도 제어
```http
POST /api/devices/{deviceId}/color-temperature
Content-Type: application/json

{
  "temperature": 3800
}
```

### 설정 관리

#### 설정 리로드
```http
POST /api/reload-config
```

#### 새로운 조명 추가
```http
POST /api/devices/add
Content-Type: application/json

{
  "deviceId": "new-device-id"
}
```

#### 조명 목록 조회
```http
GET /api/devices
```

## 🎨 웹 인터페이스 사용법

### 메인 화면
- **헤더**: "거실" 제목과 메뉴 아이콘
- **Favorite 섹션**: 등록된 조명들의 카드 형태 표시
- **조명 카드**: 각 조명의 상태와 전원 버튼 표시

### 조명 카드 기능
- **카드 클릭**: 상세 제어 모달 열기
- **전원 버튼**: 빠른 On/Off 토글
- **상태 표시**: 
  - 🟢 "켜짐" (초록색): 조명이 켜진 상태
  - 🔴 "꺼짐" (빨간색): 조명이 꺼진 상태
  - ⚠️ "오류": 연결 오류 상태

### 상세 제어 모달
- **전원 토글**: On/Off 스위치
- **색온도 슬라이더**: 1K~6500K 범위 조절
- **밝기 슬라이더**: 0%~100% 범위 조절
- **실시간 값 표시**: 현재 설정값을 실시간으로 표시

## 🔄 자동화 기능

### 자동 설정 로드
- 서버 시작 시 `my_token.txt`와 `smart_light_ID.txt` 자동 로드
- 설정 파일 변경 시 `/api/reload-config` API로 수동 리로드 가능

### 실시간 상태 업데이트
- 30초마다 자동으로 모든 조명 상태 새로고침
- 웹 인터페이스에서 실시간 상태 반영

### 새로운 조명 추가
- `smart_light_ID.txt`에 새 조명 ID 추가 시 자동으로 웹 인터페이스에 반영
- API를 통한 동적 조명 추가도 지원

## 🛡️ 보안 고려사항

### 토큰 관리
- SmartThings Personal Access Token을 `my_token.txt`에 저장
- 프로덕션 환경에서는 환경 변수 사용 권장
- 토큰 파일을 Git에 커밋하지 않도록 주의

### API 보안
- CORS 설정으로 허용된 도메인에서만 접근 가능
- 입력값 검증으로 잘못된 요청 차단
- 에러 메시지에서 민감한 정보 노출 방지

## 🐛 문제 해결

### 일반적인 문제들

#### 1. 조명이 표시되지 않음
- `smart_light_ID.txt` 파일에 올바른 조명 ID가 있는지 확인
- SmartThings 토큰이 유효한지 확인
- 네트워크 연결 상태 확인

#### 2. 조명 제어가 작동하지 않음
- SmartThings 앱에서 조명이 정상적으로 연결되어 있는지 확인
- 조명이 지원하는 기능(밝기, 색온도)인지 확인
- 토큰 권한이 충분한지 확인

#### 3. 웹 인터페이스가 로드되지 않음
- 서버가 정상적으로 실행되고 있는지 확인
- 포트 3000이 다른 프로세스에 의해 사용되고 있지 않은지 확인
- 브라우저 캐시 삭제 후 재시도

### 로그 확인
서버 콘솔에서 다음 정보를 확인할 수 있습니다:
- 설정 로드 상태
- API 요청/응답 로그
- 오류 메시지

## 🔧 개발 가이드

### 새로운 기능 추가

#### 1. 새로운 API 엔드포인트 추가
`server.js`에 새로운 라우트 추가:

```javascript
app.post('/api/devices/:deviceId/new-feature', async (req, res) => {
    // 새로운 기능 구현
});
```

#### 2. 프론트엔드 기능 추가
`public/script.js`에 새로운 메서드 추가:

```javascript
async newFeature(deviceId, value) {
    // 새로운 기능 구현
}
```

### 스타일 수정
`public/styles.css`에서 UI 스타일 수정 가능

### 설정 확장
`config.js`에서 새로운 설정 항목 추가 가능

## 📞 지원

문제가 발생하거나 개선 사항이 있으시면 이슈를 등록해 주세요.

## 📄 라이선스

MIT License

---

**버전**: 1.0.0  
**최종 업데이트**: 2024년 12월  
**개발자**: Smart Light Control System 