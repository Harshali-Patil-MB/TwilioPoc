import { Controller, Get } from '@nestjs/common';
import { TwilioService } from './twilio.service';

@Controller('twilio')
export class TwilioController {
  constructor(private readonly twilioService: TwilioService) {}

  @Get('config')
  getConfig() {
    return this.twilioService.getTwilioConfig();
  }

  @Get('token')
  getToken() {
    return this.twilioService.generateVoiceAccessToken();
  }
}