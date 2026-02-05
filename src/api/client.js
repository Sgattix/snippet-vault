"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ApiClient = void 0;
const axios_1 = __importDefault(require("axios"));
class ApiClient {
    client;
    accessToken = null;
    refreshToken = null;
    tokenRefreshPromise = null;
    constructor(config) {
        this.client = axios_1.default.create({
            baseURL: config.baseUrl,
            timeout: config.timeout || 10000,
        });
        // Response interceptor for handling token refresh
        this.client.interceptors.response.use((response) => response, async (error) => {
            const originalRequest = error.config;
            if (error.response?.status === 401 && !originalRequest._retry) {
                originalRequest._retry = true;
                if (!this.tokenRefreshPromise && this.refreshToken) {
                    this.tokenRefreshPromise = this.refreshAccessToken();
                }
                if (this.tokenRefreshPromise) {
                    try {
                        const tokens = await this.tokenRefreshPromise;
                        this.setTokens(tokens);
                        originalRequest.headers.Authorization = `Bearer ${tokens.access_token}`;
                        this.tokenRefreshPromise = null;
                        return this.client(originalRequest);
                    }
                    catch (refreshError) {
                        this.tokenRefreshPromise = null;
                        throw refreshError;
                    }
                }
            }
            return Promise.reject(error);
        });
    }
    setTokens(tokens) {
        this.accessToken = tokens.access_token;
        this.refreshToken = tokens.refresh_token;
        this.client.defaults.headers.common["Authorization"] =
            `Bearer ${tokens.access_token}`;
    }
    getTokens() {
        if (!this.accessToken || !this.refreshToken) {
            return null;
        }
        return {
            access_token: this.accessToken,
            refresh_token: this.refreshToken,
        };
    }
    clearTokens() {
        this.accessToken = null;
        this.refreshToken = null;
        delete this.client.defaults.headers.common["Authorization"];
    }
    async refreshAccessToken() {
        const response = await axios_1.default.post(`${this.client.defaults.baseURL}/auth/refresh`, {
            refresh_token: this.refreshToken,
        });
        return response.data;
    }
    async post(url, data) {
        console.log(`[API] POST ${url}`, data);
        try {
            const response = await this.client.post(url, data);
            console.log(`[API] POST ${url} SUCCESS`, response.data);
            return response.data;
        }
        catch (error) {
            console.error(`[API] POST ${url} ERROR`, error.response?.data || error.message);
            throw error;
        }
    }
    async get(url, params) {
        console.log(`[API] GET ${url}`, { params });
        try {
            const response = await this.client.get(url, {
                params,
            });
            console.log(`[API] GET ${url} SUCCESS`, response.data);
            return response.data;
        }
        catch (error) {
            console.error(`[API] GET ${url} ERROR`, error.response?.data || error.message);
            throw error;
        }
    }
    async put(url, data) {
        const response = await this.client.put(url, data);
        return response.data;
    }
    async patch(url, data) {
        const response = await this.client.patch(url, data);
        return response.data;
    }
    async delete(url) {
        const response = await this.client.delete(url);
        return response.data;
    }
}
exports.ApiClient = ApiClient;
//# sourceMappingURL=client.js.map