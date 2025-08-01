const express = require('express');
const cors = require('cors');
const path = require('path');
const config = require('./config');
const smartThingsAPI = require('./smartthings-api');

const app = express();
const PORT = process.env.PORT || 3000;

// 미들웨어 설정
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// 설정 리로드 API
app.post('/api/reload-config', (req, res) => {
    try {
        config.reloadConfig();
        res.json({ 
            success: true, 
            message: '설정이 다시 로드되었습니다.',
            deviceCount: config.getDeviceIds().length 
        });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            error: error.message 
        });
    }
});

// 모든 조명 상태 조회
app.get('/api/devices/status', async (req, res) => {
    try {
        const statuses = await smartThingsAPI.getAllDevicesStatus();
        res.json({ 
            success: true, 
            devices: statuses 
        });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            error: error.message 
        });
    }
});

// 특정 조명 상태 조회
app.get('/api/devices/:deviceId/status', async (req, res) => {
    try {
        const { deviceId } = req.params;
        const status = await smartThingsAPI.getDeviceStatus(deviceId);
        const parsedStatus = smartThingsAPI.parseDeviceStatus(status);
        res.json({ 
            success: true, 
            device: parsedStatus 
        });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            error: error.message 
        });
    }
});

// 조명 전원 제어
app.post('/api/devices/:deviceId/power', async (req, res) => {
    try {
        const { deviceId } = req.params;
        const { power } = req.body;
        
        if (typeof power !== 'boolean') {
            return res.status(400).json({ 
                success: false, 
                error: 'power는 boolean 값이어야 합니다.' 
            });
        }

        await smartThingsAPI.setPower(deviceId, power);
        res.json({ 
            success: true, 
            message: `조명이 ${power ? '켜졌습니다' : '꺼졌습니다'}.` 
        });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            error: error.message 
        });
    }
});

// 조명 밝기 제어
app.post('/api/devices/:deviceId/brightness', async (req, res) => {
    try {
        const { deviceId } = req.params;
        const { brightness } = req.body;
        
        if (typeof brightness !== 'number' || brightness < 0 || brightness > 100) {
            return res.status(400).json({ 
                success: false, 
                error: 'brightness는 0-100 사이의 숫자여야 합니다.' 
            });
        }

        await smartThingsAPI.setBrightness(deviceId, brightness);
        res.json({ 
            success: true, 
            message: `밝기가 ${brightness}%로 설정되었습니다.` 
        });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            error: error.message 
        });
    }
});

// 조명 색온도 제어
app.post('/api/devices/:deviceId/color-temperature', async (req, res) => {
    try {
        const { deviceId } = req.params;
        const { temperature } = req.body;
        
        if (typeof temperature !== 'number' || temperature < 1 || temperature > 6500) {
            return res.status(400).json({ 
                success: false, 
                error: 'temperature는 1-6500K 사이의 숫자여야 합니다.' 
            });
        }

        await smartThingsAPI.setColorTemperature(deviceId, temperature);
        res.json({ 
            success: true, 
            message: `색온도가 ${temperature}K로 설정되었습니다.` 
        });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            error: error.message 
        });
    }
});

// 새로운 조명 ID 추가
app.post('/api/devices/add', (req, res) => {
    try {
        const { deviceId } = req.body;
        
        if (!deviceId || typeof deviceId !== 'string') {
            return res.status(400).json({ 
                success: false, 
                error: 'deviceId는 문자열이어야 합니다.' 
            });
        }

        config.addDeviceId(deviceId);
        res.json({ 
            success: true, 
            message: '새로운 조명이 추가되었습니다.',
            deviceCount: config.getDeviceIds().length 
        });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            error: error.message 
        });
    }
});

// 조명 목록 조회
app.get('/api/devices', (req, res) => {
    try {
        const deviceIds = config.getDeviceIds();
        res.json({ 
            success: true, 
            devices: deviceIds.map(id => ({ id, name: `조명 ${id.slice(0, 8)}...` }))
        });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            error: error.message 
        });
    }
});

// 메인 페이지
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// 서버 시작
app.listen(PORT, () => {
    console.log(`🚀 스마트조명 제어 서버가 포트 ${PORT}에서 실행 중입니다.`);
    console.log(`📱 웹 인터페이스: http://localhost:${PORT}`);
    console.log(`🔧 API 문서: http://localhost:${PORT}/api`);
    
    // 초기 설정 로드
    console.log('\n📋 현재 설정:');
    console.log(`- 토큰: ${config.getToken() ? '설정됨' : '설정되지 않음'}`);
    console.log(`- 조명 개수: ${config.getDeviceIds().length}개`);
    config.getDeviceIds().forEach((id, index) => {
        console.log(`  ${index + 1}. ${id}`);
    });
}); 