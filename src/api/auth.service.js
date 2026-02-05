"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthApiService = void 0;
class AuthApiService {
    api;
    constructor(api) {
        this.api = api;
    }
    async signUp(email, password, username) {
        const response = await this.api.post("/auth/signup", {
            email,
            password,
            username,
        });
        return response;
    }
    async verifyEmail(email, code) {
        const response = await this.api.post("/auth/verify-email", {
            email,
            code,
        });
        return response;
    }
    async signIn(email, password, username) {
        const response = await this.api.post("/auth/signin", {
            email,
            password,
            username,
        });
        return response;
    }
    async refreshToken(refreshToken) {
        const response = await this.api.post("/auth/refresh", {
            refresh_token: refreshToken,
        });
        return response;
    }
    async logout() {
        try {
            await this.api.post("/auth/logout");
        }
        catch (error) {
            // Logout error is not critical
            console.error("Logout error:", error);
        }
    }
    async getDevices() {
        return this.api.post("/auth/devices");
    }
    async revokeDevice(deviceId) {
        return this.api.post(`/auth/devices/${deviceId}/revoke`, { deviceId });
    }
}
exports.AuthApiService = AuthApiService;
//# sourceMappingURL=auth.service.js.map