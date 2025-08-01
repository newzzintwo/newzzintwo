class SmartLightController {
    constructor() {
        this.currentDevice = null;
        this.devices = {};
        this.isUpdating = false;
        
        this.init();
    }

    init() {
        this.bindEvents();
        this.loadDevices();
        this.startAutoRefresh();
    }

    bindEvents() {
        // 모달 닫기
        document.getElementById('closeModal').addEventListener('click', () => {
            this.closeModal();
        });

        // 모달 외부 클릭 시 닫기
        document.getElementById('controlModal').addEventListener('click', (e) => {
            if (e.target.id === 'controlModal') {
                this.closeModal();
            }
        });

        // 전원 토글
        document.getElementById('powerToggle').addEventListener('change', (e) => {
            if (this.currentDevice && !this.isUpdating) {
                this.setPower(this.currentDevice, e.target.checked);
            }
        });

        // 색온도 슬라이더
        document.getElementById('temperatureSlider').addEventListener('input', (e) => {
            if (this.currentDevice && !this.isUpdating) {
                const value = parseInt(e.target.value);
                document.getElementById('temperatureStatus').textContent = `${value} K`;
                this.updateSliderCaret(e.target);
            }
        });

        document.getElementById('temperatureSlider').addEventListener('change', (e) => {
            if (this.currentDevice && !this.isUpdating) {
                const value = parseInt(e.target.value);
                this.setColorTemperature(this.currentDevice, value);
            }
        });

        // 밝기 슬라이더
        document.getElementById('brightnessSlider').addEventListener('input', (e) => {
            if (this.currentDevice && !this.isUpdating) {
                const value = parseInt(e.target.value);
                document.getElementById('brightnessStatus').textContent = `${value}%`;
                this.updateSliderCaret(e.target);
            }
        });

        document.getElementById('brightnessSlider').addEventListener('change', (e) => {
            if (this.currentDevice && !this.isUpdating) {
                const value = parseInt(e.target.value);
                this.setBrightness(this.currentDevice, value);
            }
        });
    }

    async loadDevices() {
        try {
            this.showLoading(true);
            const response = await fetch('/api/devices/status');
            const data = await response.json();
            
            if (data.success) {
                this.devices = data.devices;
                this.renderDevices();
            } else {
                this.showNotification('조명 상태 로드 실패', 'error');
            }
        } catch (error) {
            console.error('조명 로드 오류:', error);
            this.showNotification('조명 상태 로드 중 오류가 발생했습니다.', 'error');
        } finally {
            this.showLoading(false);
        }
    }

    renderDevices() {
        const deviceGrid = document.getElementById('deviceGrid');
        deviceGrid.innerHTML = '';

        Object.entries(this.devices).forEach(([deviceId, device]) => {
            const card = this.createDeviceCard(deviceId, device);
            deviceGrid.appendChild(card);
        });
    }

    createDeviceCard(deviceId, device) {
        const card = document.createElement('div');
        card.className = 'device-card';
        
        if (device.error) {
            card.classList.add('error');
        }

        const isOn = device.power;
        const statusText = device.error ? '오류' : (isOn ? '켜짐' : '꺼짐');
        const statusClass = device.error ? 'error' : (isOn ? 'on' : 'off');
        const iconClass = device.error ? 'smartthings' : 'light';
        const iconSubClass = device.error ? '' : (isOn ? '' : ' off');

        card.innerHTML = `
            <div class="device-header">
                <div class="device-icon ${iconClass}${iconSubClass}">
                    <i class="fas ${device.error ? 'fa-exclamation-triangle' : 'fa-lightbulb'}"></i>
                </div>
                <button class="power-button" data-device-id="${deviceId}">
                    <i class="fas fa-power-off"></i>
                </button>
            </div>
            <div class="device-info">
                <div class="device-name">${device.name || `조명 ${deviceId.slice(0, 8)}...`}</div>
                <div class="device-status ${statusClass}">${statusText}</div>
            </div>
        `;

        // 카드 클릭 이벤트
        card.addEventListener('click', (e) => {
            if (!e.target.closest('.power-button')) {
                this.openControlModal(deviceId, device);
            }
        });

        // 전원 버튼 클릭 이벤트
        const powerButton = card.querySelector('.power-button');
        powerButton.addEventListener('click', (e) => {
            e.stopPropagation();
            this.togglePower(deviceId, !isOn);
        });

        return card;
    }

    openControlModal(deviceId, device) {
        this.currentDevice = deviceId;
        this.isUpdating = true;

        // 모달 제목 설정
        document.getElementById('modalTitle').textContent = device.name || `조명 ${deviceId.slice(0, 8)}...`;

        // 전원 상태 설정
        const powerToggle = document.getElementById('powerToggle');
        const powerStatus = document.getElementById('powerStatus');
        powerToggle.checked = device.power;
        powerStatus.textContent = device.power ? 'On' : 'Off';
        powerStatus.style.color = device.power ? '#4CAF50' : '#f44336';

        // 색온도 설정
        const temperatureSlider = document.getElementById('temperatureSlider');
        const temperatureStatus = document.getElementById('temperatureStatus');
        const temperature = device.colorTemperature || 3800;
        temperatureSlider.value = temperature;
        temperatureStatus.textContent = `${temperature} K`;
        this.updateSliderCaret(temperatureSlider);

        // 밝기 설정
        const brightnessSlider = document.getElementById('brightnessSlider');
        const brightnessStatus = document.getElementById('brightnessStatus');
        const brightness = device.brightness || 0;
        brightnessSlider.value = brightness;
        brightnessStatus.textContent = `${brightness}%`;
        this.updateSliderCaret(brightnessSlider);

        this.isUpdating = false;
        document.getElementById('controlModal').classList.add('show');
    }

    closeModal() {
        document.getElementById('controlModal').classList.remove('show');
        this.currentDevice = null;
    }

    updateSliderCaret(slider) {
        const track = slider.parentElement;
        const caret = track.querySelector('.slider-caret');
        const percentage = (slider.value - slider.min) / (slider.max - slider.min) * 100;
        caret.style.left = `${percentage}%`;
    }

    async togglePower(deviceId, power) {
        try {
            this.showLoading(true);
            const response = await fetch(`/api/devices/${deviceId}/power`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ power })
            });

            const data = await response.json();
            
            if (data.success) {
                this.showNotification(data.message, 'success');
                // 상태 새로고침을 지연시켜 API 제한 방지
                setTimeout(() => {
                    this.loadDevices();
                }, 2000);
            } else {
                this.showNotification(data.error || '전원 제어 실패', 'error');
            }
        } catch (error) {
            console.error('전원 제어 오류:', error);
            this.showNotification('전원 제어 중 오류가 발생했습니다.', 'error');
        } finally {
            this.showLoading(false);
        }
    }

    async setPower(deviceId, power) {
        try {
            const response = await fetch(`/api/devices/${deviceId}/power`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ power })
            });

            const data = await response.json();
            
            if (data.success) {
                this.showNotification(data.message, 'success');
                // 상태 새로고침을 지연시켜 API 제한 방지
                setTimeout(() => {
                    this.loadDevices();
                }, 2000);
            } else {
                this.showNotification(data.error || '전원 제어 실패', 'error');
            }
        } catch (error) {
            console.error('전원 제어 오류:', error);
            this.showNotification('전원 제어 중 오류가 발생했습니다.', 'error');
        }
    }

    async setBrightness(deviceId, brightness) {
        try {
            const response = await fetch(`/api/devices/${deviceId}/brightness`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ brightness })
            });

            const data = await response.json();
            
            if (data.success) {
                this.showNotification(data.message, 'success');
                // 상태 새로고침을 지연시켜 API 제한 방지
                setTimeout(() => {
                    this.loadDevices();
                }, 2000);
            } else {
                this.showNotification(data.error || '밝기 제어 실패', 'error');
            }
        } catch (error) {
            console.error('밝기 제어 오류:', error);
            this.showNotification('밝기 제어 중 오류가 발생했습니다.', 'error');
        }
    }

    async setColorTemperature(deviceId, temperature) {
        try {
            const response = await fetch(`/api/devices/${deviceId}/color-temperature`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ temperature })
            });

            const data = await response.json();
            
            if (data.success) {
                this.showNotification(data.message, 'success');
                // 상태 새로고침을 지연시켜 API 제한 방지
                setTimeout(() => {
                    this.loadDevices();
                }, 2000);
            } else {
                this.showNotification(data.error || '색온도 제어 실패', 'error');
            }
        } catch (error) {
            console.error('색온도 제어 오류:', error);
            this.showNotification('색온도 제어 중 오류가 발생했습니다.', 'error');
        }
    }

    showLoading(show) {
        const overlay = document.getElementById('loadingOverlay');
        if (show) {
            overlay.classList.add('show');
        } else {
            overlay.classList.remove('show');
        }
    }

    showNotification(message, type = 'info') {
        const notification = document.getElementById('notification');
        notification.textContent = message;
        notification.className = `notification ${type}`;
        notification.classList.add('show');

        setTimeout(() => {
            notification.classList.remove('show');
        }, 3000);
    }

    startAutoRefresh() {
        // 60초마다 자동으로 상태 새로고침 (API 제한 고려)
        setInterval(() => {
            this.loadDevices();
        }, 60000);
    }
}

// 페이지 로드 시 컨트롤러 초기화
document.addEventListener('DOMContentLoaded', () => {
    new SmartLightController();
}); 