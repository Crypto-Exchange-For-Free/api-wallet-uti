import {
  Controller,
  Req,
  Logger,
  UseFilters,
  Res,
  Get,
  Post,
  Body,
  Delete,
  Put,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { ApiTags } from '@nestjs/swagger';
import NP from 'number-precision';
import { HttpExceptionFilter } from 'src/shared/http-exception.filter';
import { WalletService } from 'src/shared/services/wallet.service';
import { outputSuccessWrapper } from 'src/shared/http/outputSuccessWrapper';
import { PeatioService } from 'src/shared/services/peatio.service';
import { CreateChildCurrencyDto } from './dto/create-currency.dto';
import { DeleteChildCurrencyDto } from './dto/delete-currency.dto';
import { UpdateChildCurrencyDto } from './dto/update-currency.dto';

NP.enableBoundaryChecking(false);

@ApiTags('Admin Relationship Currency API')
@Controller('admin/wallet/relation-currency')
export class AdminRelationshipCurrencyController {
  constructor(
    private readonly walletService: WalletService,
    private readonly peaioService: PeatioService,
    private readonly logger: Logger = new Logger(
      AdminRelationshipCurrencyController.name
    )
  ) {}

  @Get('child-currencies')
  @UseFilters(HttpExceptionFilter)
  async getChildCurrencies(@Req() req: Request, @Res() res: Response) {
    const childs = await this.walletService.adminGetChildCurrencies();

    return res.status(200).json(
      childs.map(({ id, parentId, childId }) => ({
        id: id,
        parent_id: parentId,
        child_id: childId,
      }))
    );
  }

  @Post('force-update-cache')
  @UseFilters(HttpExceptionFilter)
  async updateCache() {
    return await this.walletService.getAndCacheChildCurrencies(true);
  }

  @Post('create-child')
  @UseFilters(HttpExceptionFilter)
  async createChildCurrency(
    @Req() req: Request,
    @Res() res: Response,
    @Body() createChildBody: CreateChildCurrencyDto
  ) {
    await this.walletService.adminCreateChildCurrencies(
      createChildBody.parent_id,
      createChildBody.childs
    );

    await this.walletService.getAndCacheChildCurrencies(true);
    return await this.getChildCurrencies(req, res);
  }

  @Delete('delete-child')
  @UseFilters(HttpExceptionFilter)
  async deleteChildCurrency(
    @Req() req: Request,
    @Res() res: Response,
    @Body() deleteChildBody: DeleteChildCurrencyDto
  ) {
    await this.walletService.adminDeleteChildCurrencies(
      deleteChildBody.parent_id
    );
    await this.walletService.getAndCacheChildCurrencies(true);
    return await this.getChildCurrencies(req, res);
  }

  @Put('update-child')
  @UseFilters(HttpExceptionFilter)
  async updateChildCurrency(
    @Req() req: Request,
    @Res() res: Response,
    @Body() updateChildBody: UpdateChildCurrencyDto
  ) {
    await this.walletService.adminDeleteChildCurrencies(
      updateChildBody.parent_id
    );
    await this.walletService.getAndCacheChildCurrencies(true);
    return await this.getChildCurrencies(req, res);
  }
}
