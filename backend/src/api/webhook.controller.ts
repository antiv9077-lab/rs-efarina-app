import {
  Controller,
  Post,
  Body,
  Headers,
  UnauthorizedException,
  HttpCode,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

const FINGERSPOT_WEBHOOK_SECRET =
  process.env.FINGERSPOT_WEBHOOK_SECRET || 'secret_rs_efarina_123';

@Controller('webhook')
export class WebhookController {
  constructor(private readonly prisma: PrismaService) {}

  @Post('fingerspot')
  @HttpCode(201)
  async handleFingerspot(
    @Headers('authorization') authHeader: string,
    @Body() body: any,
  ) {
    if (authHeader !== `Bearer ${FINGERSPOT_WEBHOOK_SECRET}`) {
      throw new UnauthorizedException('Akses Ditolak. Token tidak valid.');
    }

    const { pin, scan_time, status } = body;

    if (!pin || !scan_time) {
      throw new Error('Data tidak lengkap');
    }

    const karyawan = await this.prisma.karyawan.findUnique({
      where: { employeeId: pin },
    });

    const employeeName = karyawan ? karyawan.name : `Karyawan ID: ${pin}`;

    const dateObj = new Date(scan_time);
    const dateStr = dateObj.toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
    const timeStr =
      dateObj.toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
      }) + ' WIB';

    const result = await this.prisma.presensi.create({
      data: {
        date: dateStr,
        name: employeeName,
        timeIn: status === 'Check-in' ? timeStr : '-',
        timeOut: status === 'Check-out' ? timeStr : '-',
        status: 'Hadir',
      },
    });

    return {
      success: true,
      message: 'Log Presensi SDK Fingerspot Berhasil Disimpan',
      data: result,
    };
  }
}
