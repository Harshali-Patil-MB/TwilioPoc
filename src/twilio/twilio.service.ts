import { BadRequestException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import twilio from 'twilio';

const AccessToken = twilio.jwt.AccessToken;
const VoiceGrant = AccessToken.VoiceGrant;
const VoiceResponse = twilio.twiml.VoiceResponse;

const VOICE_IDENTITY = 'physician-poc';

@Injectable()
export class TwilioService {
  constructor(private configService: ConfigService) {}

  getTwilioConfig() {
    const accountSid = this.configService.get<string>('TWILIO_ACCOUNT_SID');
    const apiKeySid = this.configService.get<string>('TWILIO_API_KEY_SID');

    return {
      accountSid,
      apiKeySid,
    };
  }

  generateVoiceAccessToken() {
    const accountSid = this.configService.get<string>('TWILIO_ACCOUNT_SID');
    const apiKeySid = this.configService.get<string>('TWILIO_API_KEY_SID');
    const apiKeySecret = this.configService.get<string>(
      'TWILIO_API_KEY_SECRET',
    );

    if (!accountSid || !apiKeySid || !apiKeySecret) {
      throw new Error('Missing Twilio credentials for access token generation');
    }

    const token = new AccessToken(accountSid, apiKeySid, apiKeySecret, {
      identity: VOICE_IDENTITY,
    });

    // outgoingApplicationSid (TwiML App SID) can be added here later
    // for browser-initiated outbound calls. Do not hardcode a placeholder SID.
    const twimlAppSid = this.configService.get<string>('TWILIO_TWIML_APP_SID');

    const voiceGrant = new VoiceGrant({
      incomingAllow: true,
      ...(twimlAppSid ? { outgoingApplicationSid: twimlAppSid } : {}),
    });

    token.addGrant(voiceGrant);

    return {
      token: token.toJwt(),
      identity: VOICE_IDENTITY,
    };
  }

  generateOutgoingCallTwiml(to?: string): string {
    if (!to) {
      throw new BadRequestException('Missing To phone number');
    }

    const response = new VoiceResponse();
    const dial = response.dial();
    dial.number(to);

    return response.toString();
  }
}
