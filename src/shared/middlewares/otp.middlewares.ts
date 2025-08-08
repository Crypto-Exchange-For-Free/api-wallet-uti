import {
  BadRequestException,
  Injectable,
  NestMiddleware,
} from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';
import _get from 'lodash/get';
import { TotpService } from '../services/otp.service';
import { isOtpGoogleAuth } from '../utils/otp';
import { I18nService } from 'nestjs-i18n';
import { outputErrorWrapper } from '../http/outputSuccessWrapper';

@Injectable()
export class OtpMiddleware implements NestMiddleware {
  constructor(
    private readonly totpService: TotpService,
    private readonly i18n: I18nService
  ) {}

  async use(req: Request, _res: Response, next: NextFunction) {
    if (process.env.NODE_ENV !== 'development') {
      const otp = req.body.otp as string;
      const query = req.query;
      const lang = query.lang as string;

      if (!otp) {
        throw new BadRequestException(
          outputErrorWrapper(this.i18n.t('otp.missing-otp', { lang }))
        );
      }

      if (!isOtpGoogleAuth(otp)) {
        throw new BadRequestException(
          outputErrorWrapper(this.i18n.t('otp.invalid-otp', { lang }))
        );
      }

      const uid = _get(req, 'session.uid', false);

      if (!uid) {
        throw new BadRequestException(
          outputErrorWrapper(this.i18n.t('otp.missing-uid', { lang }))
        );
      }

      const totp = await this.totpService.getTotp(uid);

      if (!totp || totp?.data?.code !== otp) {
        throw new BadRequestException(
          outputErrorWrapper(this.i18n.t('otp.invalid-otp', { lang }))
        );
      }
    }
    next();
  }
}
