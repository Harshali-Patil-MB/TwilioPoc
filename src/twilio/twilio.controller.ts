import { Body, Controller, Get, Header, HttpCode, Post } from '@nestjs/common';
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

  @Post('voice')
  @HttpCode(200)
  @Header('Content-Type', 'text/xml')
  handleVoiceWebhook(@Body('To') to: string) {
    return this.twilioService.generateOutgoingCallTwiml(to);
  }
}
