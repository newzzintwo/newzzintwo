const fs = require('fs');
const path = require('path');

class Config {
    constructor() {
        this.token = '';
        this.deviceIds = [];
        this.loadConfig();
    }

    loadConfig() {
        try {
            // 토큰 로드
            const tokenPath = path.join(__dirname, 'my_token.txt');
            if (fs.existsSync(tokenPath)) {
                this.token = fs.readFileSync(tokenPath, 'utf8').trim();
            }

            // 조명 ID 로드
            const deviceIdPath = path.join(__dirname, 'smart_light_ID.txt');
            if (fs.existsSync(deviceIdPath)) {
                const content = fs.readFileSync(deviceIdPath, 'utf8');
                this.deviceIds = content
                    .split('\n')
                    .map(line => line.trim())
                    .filter(line => line.length > 0);
            }

            console.log('설정 로드 완료:');
            console.log(`- 토큰: ${this.token ? '로드됨' : '없음'}`);
            console.log(`- 조명 ID 개수: ${this.deviceIds.length}개`);
        } catch (error) {
            console.error('설정 로드 중 오류:', error);
        }
    }

    reloadConfig() {
        this.loadConfig();
    }

    getToken() {
        return this.token;
    }

    getDeviceIds() {
        return this.deviceIds;
    }

    addDeviceId(deviceId) {
        if (!this.deviceIds.includes(deviceId)) {
            this.deviceIds.push(deviceId);
            this.saveDeviceIds();
        }
    }

    saveDeviceIds() {
        try {
            const deviceIdPath = path.join(__dirname, 'smart_light_ID.txt');
            fs.writeFileSync(deviceIdPath, this.deviceIds.join('\n'));
            console.log('조명 ID 저장 완료');
        } catch (error) {
            console.error('조명 ID 저장 중 오류:', error);
        }
    }
}

module.exports = new Config(); 