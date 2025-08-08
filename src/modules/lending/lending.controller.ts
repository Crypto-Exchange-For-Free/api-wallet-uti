import {
  Body,
  Controller,
  Delete,
  Get,
  Logger,
  Param,
  Patch,
  Post,
  Res,
  UseFilters,
} from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Response } from 'express';
import { HttpExceptionFilter } from 'src/shared/http-exception.filter';
import { CreateDepositLendingDto } from './dto/create-lending.dto';
import { UpdateDepositLendingDto } from './dto/update-lending.dto';
import { LendingService } from './lending.service';

@ApiTags('Lending API')
@Controller('admin/wallet/lending')
@UseFilters(HttpExceptionFilter)
export class LendingController {
  constructor(
    private readonly lendingService: LendingService,
    private readonly logger: Logger = new Logger(LendingController.name)
  ) {}

  @Get('list/all')
  @ApiOperation({ summary: 'Deactivate a deposit' })
  @ApiResponse({ status: 200, description: 'Deposit deactivated successfully' })
  async getAll() {
    return await this.lendingService.getAllLendingList();
  }

  @Get('deposit/all')
  @ApiOperation({ summary: 'Deactivate a deposit' })
  @ApiResponse({ status: 200, description: 'Deposit deactivated successfully' })
  async getDepositAll() {
    return await this.lendingService.getAllLendingAccounts();
  }

  @Get('deposit/:id')
  @ApiOperation({ summary: 'Get deposit by ID' })
  @ApiResponse({ status: 200, description: 'Returns deposit details' })
  async getDepositById(@Param('id') id: string, @Res() res: Response) {
    return await this.lendingService.getLendingAccountById(id);
  }

  @Post('deposit')
  @ApiOperation({ summary: 'Create a new deposit' })
  @ApiResponse({ status: 201, description: 'Deposit created successfully' })
  async createDeposit(@Body() createDepositDto: CreateDepositLendingDto) {
    return await this.lendingService.setupLendingAccount({
      currencyId: createDepositDto.currency_id,
      lendingId: createDepositDto.lending_id,
      priority: createDepositDto.priority || 0,
      active: 1,
    });
  }

  @Patch('deposit/:id')
  @ApiOperation({ summary: 'Partially update a deposit' })
  @ApiResponse({ status: 200, description: 'Deposit updated successfully' })
  async updateDeposit(
    @Param('id') id: string,
    @Body() updateDepositDto: UpdateDepositLendingDto
  ) {
    return await this.lendingService.updateLendingAccount(id, updateDepositDto);
  }

  @Delete('deposit/:id')
  @ApiOperation({ summary: 'Deactivate a deposit' })
  @ApiResponse({ status: 200, description: 'Deposit deactivated successfully' })
  async deactivateDeposit(@Param('id') id: string) {
    return await this.lendingService.updateLendingAccount(id, {
      active: 0,
    });
  }
}
