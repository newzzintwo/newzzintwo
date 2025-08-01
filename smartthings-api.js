const axios = require('axios');
const config = require('./config');

class SmartThingsAPI {
    constructor() {
        this.baseURL = 'https://api.smartthings.com/v1';
        this.token = config.getToken();
    }

    // 헤더 설정
    getHeaders() {
        return {
            'Authorization': `Bearer ${this.token}`,
            'Content-Type': 'application/json'
        };
    }

    // 조명 상태 조회
    async getDeviceStatus(deviceId) {
        try {
            const response = await axios.get(
                `${this.baseURL}/devices/${deviceId}/status`,
                { headers: this.getHeaders() }
            );
            return response.data;
        } catch (error) {
            if (error.response?.status === 429) {
                console.warn(`API 요청 제한 도달 (${deviceId}): 잠시 후 재시도`);
                // 429 오류 시 5초 대기 후 재시도
                await new Promise(resolve => setTimeout(resolve, 5000));
                return this.getDeviceStatus(deviceId);
            }
            console.error(`조명 상태 조회 오류 (${deviceId}):`, error.response?.data || error.message);
            throw error;
        }
    }

    // 조명 제어
    async controlDevice(deviceId, commands) {
        try {
            const response = await axios.post(
                `${this.baseURL}/devices/${deviceId}/commands`,
                { commands },
                { headers: this.getHeaders() }
            );
            return response.data;
        } catch (error) {
            if (error.response?.status === 429) {
                console.warn(`API 요청 제한 도달 (${deviceId}): 잠시 후 재시도`);
                // 429 오류 시 5초 대기 후 재시도
                await new Promise(resolve => setTimeout(resolve, 5000));
                return this.controlDevice(deviceId, commands);
            }
            console.error(`조명 제어 오류 (${deviceId}):`, error.response?.data || error.message);
            throw error;
        }
    }

    // 전원 On/Off
    async setPower(deviceId, power) {
        const command = {
            component: 'main',
            capability: 'switch',
            command: power ? 'on' : 'off'
        };
        return await this.controlDevice(deviceId, [command]);
    }

    // 밝기 설정 (0-100)
    async setBrightness(deviceId, brightness) {
        const command = {
            component: 'main',
            capability: 'switchLevel',
            command: 'setLevel',
            arguments: [Math.round(brightness)]
        };
        return await this.controlDevice(deviceId, [command]);
    }

    // 색온도 설정 (1-6500K)
    async setColorTemperature(deviceId, temperature) {
        const command = {
            component: 'main',
            capability: 'colorTemperature',
            command: 'setColorTemperature',
            arguments: [Math.round(temperature)]
        };
        return await this.controlDevice(deviceId, [command]);
    }

    // 모든 조명 상태 조회
    async getAllDevicesStatus() {
        const deviceIds = config.getDeviceIds();
        const statuses = {};

        for (const deviceId of deviceIds) {
            try {
                const status = await this.getDeviceStatus(deviceId);
                statuses[deviceId] = this.parseDeviceStatus(status);
            } catch (error) {
                statuses[deviceId] = { error: error.message };
            }
        }

        return statuses;
    }

    // 조명 상태 파싱
    parseDeviceStatus(status) {
        try {
            const main = status.components?.main;
            if (!main) return { error: '상태 정보 없음' };

            return {
                power: main.switch?.switch?.value === 'on',
                brightness: main.switchLevel?.level?.value || 0,
                colorTemperature: main.colorTemperature?.colorTemperature?.value || 2700,
                name: status.name || 'Unknown Device'
            };
        } catch (error) {
            return { error: '상태 파싱 오류' };
        }
    }
}

module.exports = new SmartThingsAPI(); 