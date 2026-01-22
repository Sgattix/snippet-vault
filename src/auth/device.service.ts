import { Injectable } from '@nestjs/common';import { createHash } from 'crypto';

export interface DeviceInfo {
  name: string;
  deviceHash: string;
  ipAddress?: string;
  userAgent?: string;
}

@Injectable()
export class DeviceService {
  /**
   * Generate a hash from device fingerprint data
   */
  generateDeviceHash(userAgent: string, ipAddress?: string): string {
    const fingerprint = `${userAgent || 'unknown'}-${ipAddress || 'unknown'}`;
    return createHash('sha256').update(fingerprint).digest('hex');
  }

  /**
   * Parse device info from user agent string
   */
  getDeviceNameFromUserAgent(userAgent?: string): string {
    if (!userAgent) return 'Unknown Device';

    // Simple parsing - can be extended with more sophisticated parsing
    if (userAgent.includes('Chrome')) {
      if (userAgent.includes('Mobile')) return 'Chrome Mobile';
      return 'Chrome';
    }
    if (userAgent.includes('Safari')) {
      if (userAgent.includes('Mobile')) return 'Safari Mobile';
      return 'Safari';
    }
    if (userAgent.includes('Firefox')) return 'Firefox';
    if (userAgent.includes('Edge')) return 'Edge';
    if (userAgent.includes('Windows')) return 'Windows Device';
    if (userAgent.includes('Mac')) return 'Mac Device';
    if (userAgent.includes('Linux')) return 'Linux Device';

    return 'Unknown Device';
  }

  /**
   * Hash refresh token for storage (never store plain token)
   */
  hashToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }
}
