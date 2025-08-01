# SmartThings 조명 제어 API 가이드

## 개요

SmartThings는 REST API를 통해 스마트 조명을 제어할 수 있는 플랫폼입니다. 이 문서는 SmartThings API를 사용하여 조명을 제어하는 방법을 상세히 설명합니다.

## 기본 정보

- **Base URL**: `https://api.smartthings.com/v1/`
- **Protocol**: HTTPS
- **Authentication**: Bearer Token (Personal Access Token)
- **Content-Type**: `application/json`

## 인증 (Authentication)

### Personal Access Token (PAT) 생성

1. [SmartThings Developer Console](https://developer.smartthings.com)에 접속
2. Personal Access Token 생성
3. 필요한 권한 설정:
   - `devices:read` - 디바이스 정보 조회
   - `devices:write` - 디바이스 제어

### Authorization 헤더 설정
```
Authorization: Bearer YOUR_ACCESS_TOKEN
```

⚠️ **주의사항**: PAT 토큰의 TTL이 24시간으로 제한되어 있어 주기적인 갱신이 필요합니다.

## 주요 API 엔드포인트

### 1. 디바이스 목록 조회
```http
GET /devices
```

**응답 예시:**
```json
{
  "items": [
    {
      "deviceId": "12345678-1234-1234-1234-123456789012",
      "name": "거실 조명",
      "label": "Living Room Light",
      "deviceTypeName": "Switch"
    }
  ]
}
```

### 2. 디바이스 상태 조회
```http
GET /devices/{deviceId}/status
```

**응답 예시:**
```json
{
  "components": {
    "main": {
      "switch": {
        "switch": {
          "value": "on"
        }
      },
      "switchLevel": {
        "level": {
          "value": 75
        }
      }
    }
  }
}
```

### 3. 디바이스 명령 실행
```http
POST /devices/{deviceId}/commands
```

## 조명 제어 명령

### 기본 스위치 제어

#### 조명 켜기
```json
{
  "commands": [
    {
      "component": "main",
      "capability": "switch",
      "command": "on"
    }
  ]
}
```

#### 조명 끄기
```json
{
  "commands": [
    {
      "component": "main",
      "capability": "switch",
      "command": "off"
    }
  ]
}
```

### 밝기 조절 (Dimmer Control)

#### 밝기 설정 (0-100%)
```json
{
  "commands": [
    {
      "component": "main",
      "capability": "switchLevel",
      "command": "setLevel",
      "arguments": [75]
    }
  ]
}
```

#### 밝기 증가/감소
```json
{
  "commands": [
    {
      "component": "main",
      "capability": "switchLevel",
      "command": "setLevel",
      "arguments": [50, 3]
    }
  ]
}
```
*두 번째 인수는 변경 시간(초)입니다.*

### 색상 조절 (Color Control)

#### HSV 색상 설정
```json
{
  "commands": [
    {
      "component": "main",
      "capability": "colorControl",
      "command": "setColor",
      "arguments": [
        {
          "hue": 50,
          "saturation": 100
        }
      ]
    }
  ]
}
```

#### 색조(Hue) 설정
```json
{
  "commands": [
    {
      "component": "main",
      "capability": "colorControl",
      "command": "setHue",
      "arguments": [25]
    }
  ]
}
```

#### 채도(Saturation) 설정
```json
{
  "commands": [
    {
      "component": "main",
      "capability": "colorControl",
      "command": "setSaturation",
      "arguments": [80]
    }
  ]
}
```

### 색온도 조절 (Color Temperature)

#### 색온도 설정 (Kelvin)
```json
{
  "commands": [
    {
      "component": "main",
      "capability": "colorTemperature",
      "command": "setColorTemperature",
      "arguments": [3000]
    }
  ]
}
```

## cURL 사용 예시

### 조명 켜기
```bash
curl -X POST \
  https://api.smartthings.com/v1/devices/YOUR_DEVICE_ID/commands \
  -H 'Authorization: Bearer YOUR_ACCESS_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
    "commands": [
      {
        "component": "main",
        "capability": "switch",
        "command": "on"
      }
    ]
  }'
```

### 밝기 조절
```bash
curl -X POST \
  https://api.smartthings.com/v1/devices/YOUR_DEVICE_ID/commands \
  -H 'Authorization: Bearer YOUR_ACCESS_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
    "commands": [
      {
        "component": "main",
        "capability": "switchLevel",
        "command": "setLevel",
        "arguments": [50]
      }
    ]
  }'
```

### 색상 변경
```bash
curl -X POST \
  https://api.smartthings.com/v1/devices/YOUR_DEVICE_ID/commands \
  -H 'Authorization: Bearer YOUR_ACCESS_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
    "commands": [
      {
        "component": "main",
        "capability": "colorControl",
        "command": "setColor",
        "arguments": [
          {
            "hue": 25,
            "saturation": 75
          }
        ]
      }
    ]
  }'
```

## JavaScript/Node.js 예시

### 기본 설정
```javascript
const axios = require('axios');

const SMARTTHINGS_API_BASE = 'https://api.smartthings.com/v1';
const ACCESS_TOKEN = 'YOUR_ACCESS_TOKEN';
const DEVICE_ID = 'YOUR_DEVICE_ID';

const headers = {
  'Authorization': `Bearer ${ACCESS_TOKEN}`,
  'Content-Type': 'application/json'
};
```

### 조명 제어 함수
```javascript
// 조명 켜기/끄기
async function toggleLight(deviceId, state) {
  try {
    const response = await axios.post(
      `${SMARTTHINGS_API_BASE}/devices/${deviceId}/commands`,
      {
        commands: [
          {
            component: 'main',
            capability: 'switch',
            command: state // 'on' or 'off'
          }
        ]
      },
      { headers }
    );
    
    console.log('명령 실행 완료:', response.data);
    return response.data;
  } catch (error) {
    console.error('오류 발생:', error.response?.data || error.message);
    throw error;
  }
}

// 밝기 조절
async function setBrightness(deviceId, level) {
  try {
    const response = await axios.post(
      `${SMARTTHINGS_API_BASE}/devices/${deviceId}/commands`,
      {
        commands: [
          {
            component: 'main',
            capability: 'switchLevel',
            command: 'setLevel',
            arguments: [level] // 0-100
          }
        ]
      },
      { headers }
    );
    
    console.log('밝기 설정 완료:', response.data);
    return response.data;
  } catch (error) {
    console.error('오류 발생:', error.response?.data || error.message);
    throw error;
  }
}

// 색상 설정
async function setColor(deviceId, hue, saturation) {
  try {
    const response = await axios.post(
      `${SMARTTHINGS_API_BASE}/devices/${deviceId}/commands`,
      {
        commands: [
          {
            component: 'main',
            capability: 'colorControl',
            command: 'setColor',
            arguments: [
              {
                hue: hue,        // 0-100
                saturation: saturation // 0-100
              }
            ]
          }
        ]
      },
      { headers }
    );
    
    console.log('색상 설정 완료:', response.data);
    return response.data;
  } catch (error) {
    console.error('오류 발생:', error.response?.data || error.message);
    throw error;
  }
}

// 사용 예시
async function main() {
  try {
    // 조명 켜기
    await toggleLight(DEVICE_ID, 'on');
    
    // 밝기 75%로 설정
    await setBrightness(DEVICE_ID, 75);
    
    // 빨간색으로 설정 (Hue: 0, Saturation: 100)
    await setColor(DEVICE_ID, 0, 100);
    
    // 2초 후 조명 끄기
    setTimeout(async () => {
      await toggleLight(DEVICE_ID, 'off');
    }, 2000);
    
  } catch (error) {
    console.error('실행 중 오류:', error);
  }
}

main();
```

## Python 예시

### 기본 설정
```python
import requests
import json
import time

SMARTTHINGS_API_BASE = 'https://api.smartthings.com/v1'
ACCESS_TOKEN = 'YOUR_ACCESS_TOKEN'
DEVICE_ID = 'YOUR_DEVICE_ID'

headers = {
    'Authorization': f'Bearer {ACCESS_TOKEN}',
    'Content-Type': 'application/json'
}
```

### 조명 제어 클래스
```python
class SmartThingsLight:
    def __init__(self, access_token, device_id):
        self.access_token = access_token
        self.device_id = device_id
        self.base_url = 'https://api.smartthings.com/v1'
        self.headers = {
            'Authorization': f'Bearer {access_token}',
            'Content-Type': 'application/json'
        }
    
    def send_command(self, commands):
        """명령을 SmartThings API로 전송"""
        url = f'{self.base_url}/devices/{self.device_id}/commands'
        payload = {'commands': commands}
        
        try:
            response = requests.post(url, headers=self.headers, json=payload)
            response.raise_for_status()
            return response.json()
        except requests.exceptions.RequestException as e:
            print(f'API 요청 오류: {e}')
            if hasattr(e, 'response') and e.response is not None:
                print(f'응답 내용: {e.response.text}')
            raise
    
    def turn_on(self):
        """조명 켜기"""
        commands = [{
            'component': 'main',
            'capability': 'switch',
            'command': 'on'
        }]
        return self.send_command(commands)
    
    def turn_off(self):
        """조명 끄기"""
        commands = [{
            'component': 'main',
            'capability': 'switch',
            'command': 'off'
        }]
        return self.send_command(commands)
    
    def set_brightness(self, level):
        """밝기 설정 (0-100)"""
        if not 0 <= level <= 100:
            raise ValueError('밝기는 0-100 사이의 값이어야 합니다')
        
        commands = [{
            'component': 'main',
            'capability': 'switchLevel',
            'command': 'setLevel',
            'arguments': [level]
        }]
        return self.send_command(commands)
    
    def set_color(self, hue, saturation):
        """색상 설정 (hue: 0-100, saturation: 0-100)"""
        if not 0 <= hue <= 100:
            raise ValueError('색조는 0-100 사이의 값이어야 합니다')
        if not 0 <= saturation <= 100:
            raise ValueError('채도는 0-100 사이의 값이어야 합니다')
        
        commands = [{
            'component': 'main',
            'capability': 'colorControl',
            'command': 'setColor',
            'arguments': [{
                'hue': hue,
                'saturation': saturation
            }]
        }]
        return self.send_command(commands)
    
    def set_color_temperature(self, temperature):
        """색온도 설정 (Kelvin)"""
        commands = [{
            'component': 'main',
            'capability': 'colorTemperature',
            'command': 'setColorTemperature',
            'arguments': [temperature]
        }]
        return self.send_command(commands)
    
    def get_status(self):
        """디바이스 상태 조회"""
        url = f'{self.base_url}/devices/{self.device_id}/status'
        
        try:
            response = requests.get(url, headers=self.headers)
            response.raise_for_status()
            return response.json()
        except requests.exceptions.RequestException as e:
            print(f'상태 조회 오류: {e}')
            raise

# 사용 예시
if __name__ == '__main__':
    # 조명 객체 생성
    light = SmartThingsLight(ACCESS_TOKEN, DEVICE_ID)
    
    try:
        # 조명 켜기
        print('조명을 켭니다...')
        light.turn_on()
        time.sleep(1)
        
        # 밝기 50%로 설정
        print('밝기를 50%로 설정합니다...')
        light.set_brightness(50)
        time.sleep(1)
        
        # 파란색으로 설정
        print('파란색으로 설정합니다...')
        light.set_color(67, 100)  # 파란색
        time.sleep(2)
        
        # 현재 상태 확인
        print('현재 상태를 확인합니다...')
        status = light.get_status()
        print(json.dumps(status, indent=2, ensure_ascii=False))
        
        # 조명 끄기
        print('조명을 끕니다...')
        light.turn_off()
        
    except Exception as e:
        print(f'오류 발생: {e}')
```

## 주요 Capabilities 참조

### Switch
- **Commands**: `on`, `off`
- **Attributes**: `switch` (값: "on" 또는 "off")

### Switch Level
- **Commands**: `setLevel`
- **Arguments**: level (0-100)
- **Attributes**: `level` (값: 0-100)

### Color Control
- **Commands**: `setColor`, `setHue`, `setSaturation`
- **Arguments**: 
  - `setColor`: `{hue: 0-100, saturation: 0-100}`
  - `setHue`: hue (0-100)
  - `setSaturation`: saturation (0-100)
- **Attributes**: `hue`, `saturation`

### Color Temperature
- **Commands**: `setColorTemperature`
- **Arguments**: temperature (Kelvin, 일반적으로 2700-6500)
- **Attributes**: `colorTemperature`

## 응답 형식

### 성공 응답
```json
{
  "results": [
    {
      "id": "device-id",
      "status": "ACCEPTED"
    }
  ]
}
```

### 오류 응답
```json
{
  "requestId": "12345678-1234-1234-1234-123456789012",
  "error": {
    "code": "ConstraintViolationError",
    "message": "The request is malformed, invalid, or violates constraints",
    "details": [
      {
        "code": "InvalidArgumentValue",
        "target": "commands[0].arguments[0]",
        "message": "Invalid argument value",
        "details": []
      }
    ]
  }
}
```

## Rules API를 통한 자동화

SmartThings Rules API를 사용하여 조건에 따른 자동화 규칙을 생성할 수 있습니다.

### 예시: 위치 모드에 따른 조명 제어
```json
{
  "name": "위치 모드에 따른 조명 제어",
  "actions": [
    {
      "if": {
        "equals": {
          "left": {
            "location": {
              "attribute": "Mode"
            }
          },
          "right": {
            "string": "Night"
          }
        },
        "then": [
          {
            "command": {
              "devices": ["YOUR_DEVICE_ID"],
              "commands": [
                {
                  "component": "main",
                  "capability": "switch",
                  "command": "off"
                }
              ]
            }
          }
        ],
        "else": [
          {
            "command": {
              "devices": ["YOUR_DEVICE_ID"],
              "commands": [
                {
                  "component": "main",
                  "capability": "switch",
                  "command": "on"
                }
              ]
            }
          }
        ]
      }
    }
  ]
}
```

## 모범 사례 (Best Practices)

### 1. 에러 처리
- 모든 API 호출에 적절한 에러 처리 구현
- Rate limiting 고려하여 재시도 로직 구현
- 네트워크 타임아웃 설정

### 2. 성능 최적화
- 불필요한 API 호출 최소화
- 배치 처리 가능한 경우 여러 명령을 하나의 요청으로 결합
- 캐싱을 통한 상태 정보 관리

### 3. 보안
- Access Token을 안전하게 저장 및 관리
- HTTPS를 통한 모든 통신
- 최소 권한 원칙 적용

### 4. 디버깅
- 요청/응답 로깅 구현
- 디바이스 상태 확인을 통한 명령 실행 검증
- 적절한 에러 메시지 제공

## 제한사항 및 주의사항

1. **Rate Limiting**: API 호출 빈도 제한이 있으므로 과도한 요청 방지
2. **Token 만료**: PAT 토큰이 24시간마다 갱신 필요
3. **디바이스 호환성**: 모든 디바이스가 모든 capability를 지원하지 않음
4. **네트워크 의존성**: 인터넷 연결이 필요한 클라우드 기반 서비스
5. **지연 시간**: 명령 실행에 약간의 지연이 있을 수 있음

## 추가 리소스

### 공식 문서
- [SmartThings API 문서](https://developer.smartthings.com/docs/api/public)
- [SmartThings CLI](https://github.com/SmartThingsCommunity/smartthings-cli)
- [Rules API 샘플](https://github.com/SmartThingsDevelopers/Sample-RulesAPI)

### 커뮤니티
- [SmartThings Community Forum](https://community.smartthings.com/)
- [SmartThings GitHub](https://github.com/SmartThingsCommunity)

### 개발 도구
- [SmartThings CLI](https://github.com/SmartThingsCommunity/smartthings-cli)
- [Edge Device Builder](https://developer.smartthings.com/edge-device-builder)
- [Certification Console](https://developer.smartthings.com/certification)

---

이 문서는 SmartThings 조명 제어 API의 기본적인 사용법부터 고급 기능까지 포괄적으로 다루고 있습니다. 추가적인 질문이나 특정 사용 사례에 대한 도움이 필요하시면 언제든지 문의해 주세요.